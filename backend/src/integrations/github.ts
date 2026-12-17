import { env } from "../config/env";
import { HttpError } from "../utils/errors";

const API = "https://api.github.com";
const HEADERS = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "DevMind-AI" };

export interface GhUser { id: number; login: string; avatar_url: string }
export interface GhRepo {
  id: number; name: string; full_name: string; private: boolean; description: string | null; language: string | null;
  default_branch: string; html_url: string; owner: { login: string }; updated_at?: string;
}
export interface GhBranch { name: string; protected: boolean }
export interface GhContributor { login: string; contributions: number; avatar_url: string }

export function isConfigured(): boolean {
  return Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET);
}

export function authorizeUrl(state: string): string {
  const q = new URLSearchParams({ client_id: env.GITHUB_CLIENT_ID, redirect_uri: env.GITHUB_CALLBACK_URL, scope: "repo read:user", state });
  return `https://github.com/login/oauth/authorize?${q}`;
}

async function request(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new HttpError(502, "Couldn't reach GitHub. Try again in a moment.");
  }
}

async function gh<T>(path: string, token: string): Promise<T> {
  const res = await request(`${API}${path}`, { headers: { ...HEADERS, Authorization: `Bearer ${token}` } });
  if (res.status === 401) throw new HttpError(409, "Your GitHub connection expired. Reconnect GitHub and try again.");
  if (res.status === 404) throw new HttpError(404, "GitHub couldn't find that repository, or your account can't access it.");
  if (res.status === 403 || res.status === 429) throw new HttpError(429, "GitHub is rate limiting requests. Try again in a few minutes.");
  if (!res.ok) throw new HttpError(502, `GitHub returned an error (${res.status}).`);
  return (await res.json()) as T;
}

export async function exchangeCode(code: string): Promise<string> {
  const res = await request("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { ...HEADERS, "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: env.GITHUB_CALLBACK_URL }),
  });
  const data = (await res.json().catch(() => ({}))) as { access_token?: string; error?: string };
  if (!data.access_token) throw new HttpError(400, "GitHub rejected the sign-in code. Start the connection again.");
  return data.access_token;
}

export const getUser = (token: string) => gh<GhUser>("/user", token);
export const getRepo = (token: string, fullName: string) => gh<GhRepo>(`/repos/${fullName}`, token);
export const listUserRepos = (token: string) =>
  gh<GhRepo[]>("/user/repos?per_page=100&sort=updated&affiliation=owner,collaborator,organization_member", token);
export const listBranches = (token: string, fullName: string) => gh<GhBranch[]>(`/repos/${fullName}/branches?per_page=100`, token);
export const listContributors = (token: string, fullName: string) => gh<GhContributor[]>(`/repos/${fullName}/contributors?per_page=30`, token);