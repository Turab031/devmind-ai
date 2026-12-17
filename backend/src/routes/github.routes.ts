import { Router } from "express";
import { callback, connectUrl, disconnect, getConnection, listRepos } from "../controllers/github.controller";
import { requireAuth } from "../middleware/auth";

export const githubRouter = Router();
githubRouter.use(requireAuth);
githubRouter.get("/connect", connectUrl);
githubRouter.post("/callback", callback);
githubRouter.get("/connection", getConnection);
githubRouter.delete("/connection", disconnect);
githubRouter.get("/repos", listRepos);