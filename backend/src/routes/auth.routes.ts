import { Router } from "express";
import rateLimit from "express-rate-limit";
import { login, me, register } from "../controllers/auth.controller";
import { env } from "../config/env";
import { requireAuth } from "../middleware/auth";

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, skip: () => env.NODE_ENV === "test",
  message: { message: "Too many attempts. Try again in a few minutes." } });

export const authRouter = Router();
authRouter.post("/register", limiter, register);
authRouter.post("/login", limiter, login);
authRouter.get("/me", requireAuth, me);