import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env";
import { GithubConnection } from "../models/GithubConnection";
import * as github from "../integrations/github";
import { decrypt, encrypt } from "../utils/crypto";
import { HttpError } from "../utils/errors";

function assertConfigured() {
  if (!github.isConfigured()) throw new HttpError(503, "GitHub integration isn't configured on the server. Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET.");
}

/** Decrypts the stored GitHub token for a user. Used by every GitHub call; never sent to the browser. */
export async function tokenFor(userId: string): Promise<string> {
  const conn = await GithubConnection.findOne({ userId }).select("+encryptedToken");
  if (!conn) throw new HttpError(409, "Connect your GitHub account first.");
  try {
    return decrypt(conn.encryptedToken);
  } catch {
    throw new HttpError(409, "Your saved GitHub connection is unreadable. Disconnect and reconnect GitHub.");
  }
}

export const connectUrl: RequestHandler = (req, res, next) => {
  try {
    assertConfigured();
    // Signed, short-lived and bound to this user: stops someone feeding a victim an attacker's code.
    const state = jwt.sign({ sub: req.userId, purpose: "github_oauth" }, env.JWT_SECRET, { expiresIn: "10m" });
    res.json({ url: github.authorizeUrl(state) });
  } catch (e) { next(e); }
};

export const callback: RequestHandler = async (req, res, next) => {
  try {
    assertConfigured();
    const { code, state } = z.object({ code: z.string().min(1), state: z.string().min(1) }).parse(req.body);
    let payload: { sub?: string; purpose?: string };
    try { payload = jwt.verify(state, env.JWT_SECRET) as typeof payload; }
    catch { throw new HttpError(400, "That GitHub sign-in expired or is invalid. Start the connection again."); }
    if (payload.purpose !== "github_oauth" || payload.sub !== req.userId) throw new HttpError(400, "That GitHub sign-in expired or is invalid. Start the connection again.");

    const token = await github.exchangeCode(code);
    const ghUser = await github.getUser(token);
    await GithubConnection.findOneAndUpdate(
      { userId: req.userId },
      { githubId: ghUser.id, login: ghUser.login, avatarUrl: ghUser.avatar_url, encryptedToken: encrypt(token) },
      { upsert: true, new: true }
    );
    res.json({ connected: true, login: ghUser.login, avatarUrl: ghUser.avatar_url });
  } catch (e) { next(e); }
};

export const getConnection: RequestHandler = async (req, res, next) => {
  try {
    const conn = await GithubConnection.findOne({ userId: req.userId });
    res.json(conn ? { connected: true, login: conn.login, avatarUrl: conn.avatarUrl } : { connected: false });
  } catch (e) { next(e); }
};

export const disconnect: RequestHandler = async (req, res, next) => {
  try {
    await GithubConnection.deleteOne({ userId: req.userId });
    res.status(204).end();
  } catch (e) { next(e); }
};

export const listRepos: RequestHandler = async (req, res, next) => {
  try {
    const repos = await github.listUserRepos(await tokenFor(req.userId!));
    res.json({
      repositories: repos.map((r) => ({
        githubId: r.id, fullName: r.full_name, isPrivate: r.private, description: r.description ?? "", language: r.language ?? "", defaultBranch: r.default_branch,
      })),
    });
  } catch (e) { next(e); }
};