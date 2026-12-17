import { Router } from "express";
import { addMember, createOrg, listMembers, listMyOrgs, removeMember, updateMemberRole } from "../controllers/org.controller";
import {
  connectRepository, createProject, deleteProject, getProject, listProjects, orgStats, removeRepository, repositoryDetails,
} from "../controllers/project.controller";
import { requireAuth } from "../middleware/auth";
import { orgScope, requireRole } from "../middleware/orgScope";

export const orgRouter = Router();
orgRouter.use(requireAuth);

orgRouter.post("/", createOrg);
orgRouter.get("/", listMyOrgs);

// Every route below is organization-scoped: orgScope runs first, always.
orgRouter.get("/:orgId/members", orgScope, listMembers);
orgRouter.post("/:orgId/members", orgScope, requireRole("admin"), addMember);
orgRouter.patch("/:orgId/members/:userId", orgScope, requireRole("admin"), updateMemberRole);
orgRouter.delete("/:orgId/members/:userId", orgScope, requireRole("admin"), removeMember);

// Projects and repositories
orgRouter.get("/:orgId/stats", orgScope, orgStats);
orgRouter.get("/:orgId/projects", orgScope, listProjects);
orgRouter.post("/:orgId/projects", orgScope, requireRole("admin"), createProject);
orgRouter.get("/:orgId/projects/:projectId", orgScope, getProject);
orgRouter.delete("/:orgId/projects/:projectId", orgScope, requireRole("admin"), deleteProject);
orgRouter.post("/:orgId/projects/:projectId/repositories", orgScope, requireRole("admin"), connectRepository);
orgRouter.delete("/:orgId/projects/:projectId/repositories/:repoId", orgScope, requireRole("admin"), removeRepository);
orgRouter.get("/:orgId/projects/:projectId/repositories/:repoId/details", orgScope, repositoryDetails);