import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { errorHandler, notFound } from "./middleware/error";
import { authRouter } from "./routes/auth.routes";
import { githubRouter } from "./routes/github.routes";
import { orgRouter } from "./routes/org.routes";

export const app = express();
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN.split(","), credentials: true }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRouter);
app.use("/api/orgs", orgRouter);
app.use("/api/github", githubRouter);
app.use(notFound);
app.use(errorHandler);