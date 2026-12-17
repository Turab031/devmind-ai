import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env";
import { User } from "../models/User";
import { HttpError } from "../utils/errors";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters.").max(128),
});
const loginSchema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });

const sign = (id: string) => jwt.sign({ sub: id }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions);
const publicUser = (u: { _id: unknown; name: string; email: string; createdAt?: Date }) => ({
  id: String(u._id), name: u.name, email: u.email, createdAt: u.createdAt,
});

export const register: RequestHandler = async (req, res, next) => {
  try {
    const body = registerSchema.parse(req.body);
    if (await User.exists({ email: body.email })) throw new HttpError(409, "An account with this email already exists.");
    const user = await User.create({ name: body.name, email: body.email, passwordHash: await bcrypt.hash(body.password, 12) });
    res.status(201).json({ token: sign(String(user._id)), user: publicUser(user) });
  } catch (e) { next(e); }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);
    const user = await User.findOne({ email: body.email }).select("+passwordHash");
    // Same message for unknown email and wrong password: don't reveal which accounts exist.
    if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) throw new HttpError(401, "Email or password is incorrect.");
    res.json({ token: sign(String(user._id)), user: publicUser(user) });
  } catch (e) { next(e); }
};

export const me: RequestHandler = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) throw new HttpError(401, "Your session expired. Sign in again.");
    res.json({ user: publicUser(user) });
  } catch (e) { next(e); }
};
