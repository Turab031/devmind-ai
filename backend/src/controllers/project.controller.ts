import type { RequestHandler } from "express";
import { Types } from "mongoose";
import { z } from "zod";
import { Project } from "../models/Project";
import { Repository } from "../models/Repository";
import * as github from "../integrations/github";
import { tokenFor } from "./github.controller";
import { HttpError } from "../utils/errors";

const projectSchema = z.object({
  name: z.string().trim().min(2, "Project name needs at least 2 characters.").max(80),
  description: z.string().trim().max(300).optional().default(""),
});
// Only owner/name characters GitHub allows, so user input can't alter the API path.
const repoSchema = z.object({ fullName: z.string().trim().regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/, "Use the format owner/repository.") });

function oid(value: string, what: string): string {
  if (!Types.ObjectId.isValid(value)) throw new HttpError(404, `${what} not found.`);
  return value;
}

/** Every lookup is filtered by the caller's organization, so IDs from another tenant simply don't exist. */
async function findProject(orgId: string, projectId: string) {
  const project = await Project.findOne({ _id: oid(projectId, "Project"), organizationId: orgId });
  if (!project) throw new HttpError(404, "Project not found.");
  return project;
}
async function findRepo(orgId: string, projectId: string, repoId: string) {
  const repo = await Repository.findOne({ _id: oid(repoId, "Repository"), projectId: oid(projectId, "Project"), organizationId: orgId });
  if (!repo) throw new HttpError(404, "Repository not found.");
  return repo;
}

const projectOut = (p: { _id: unknown; name: string; description?: string | null; createdAt?: Date }, repositoryCount?: number) => ({
  id: String(p._id), name: p.name, description: p.description ?? "", createdAt: p.createdAt, ...(repositoryCount === undefined ? {} : { repositoryCount }),
});
const repoOut = (r: InstanceType<typeof Repository>) => ({
  id: String(r._id), githubId: r.githubId, fullName: r.fullName, name: r.name, owner: r.owner, description: r.description ?? "",
  language: r.language ?? "", defaultBranch: r.defaultBranch ?? "main", isPrivate: Boolean(r.isPrivate), htmlUrl: r.htmlUrl ?? "",
});

export const listProjects: RequestHandler = async (req, res, next) => {
  try {
    const orgId = req.membership!.organizationId;
    const projects = await Project.find({ organizationId: orgId }).sort({ createdAt: -1 });
    const counts = await Repository.aggregate<{ _id: Types.ObjectId; n: number }>([
      { $match: { organizationId: new Types.ObjectId(orgId) } },
      { $group: { _id: "$projectId", n: { $sum: 1 } } },
    ]);
    const byProject = new Map(counts.map((c) => [String(c._id), c.n]));
    res.json({ projects: projects.map((p) => projectOut(p, byProject.get(String(p._id)) ?? 0)) });
  } catch (e) { next(e); }
};

export const createProject: RequestHandler = async (req, res, next) => {
  try {
    const body = projectSchema.parse(req.body);
    try {
      const project = await Project.create({ ...body, organizationId: req.membership!.organizationId, createdBy: req.userId });
      res.status(201).json({ project: projectOut(project, 0) });
    } catch (err) {
      if ((err as { code?: number }).code === 11000) throw new HttpError(409, "A project with that name already exists in this organization.");
      throw err;
    }
  } catch (e) { next(e); }
};

export const getProject: RequestHandler = async (req, res, next) => {
  try {
    const orgId = req.membership!.organizationId;
    const project = await findProject(orgId, req.params.projectId);
    const repos = await Repository.find({ projectId: project._id, organizationId: orgId }).sort({ createdAt: 1 });
    res.json({ project: projectOut(project, repos.length), repositories: repos.map(repoOut) });
  } catch (e) { next(e); }
};

export const deleteProject: RequestHandler = async (req, res, next) => {
  try {
    const orgId = req.membership!.organizationId;
    const project = await findProject(orgId, req.params.projectId);
    await Repository.deleteMany({ projectId: project._id, organizationId: orgId });
    await Project.deleteOne({ _id: project._id, organizationId: orgId });
    res.status(204).end();
  } catch (e) { next(e); }
};

export const connectRepository: RequestHandler = async (req, res, next) => {
  try {
    const orgId = req.membership!.organizationId;
    const project = await findProject(orgId, req.params.projectId);
    const { fullName } = repoSchema.parse(req.body);
    // Ask GitHub with the caller's own token: proves they can actually access this repository.
    const repo = await github.getRepo(await tokenFor(req.userId!), fullName);
    if (await Repository.exists({ projectId: project._id, githubId: repo.id })) throw new HttpError(409, "That repository is already connected to this project.");
    const saved = await Repository.create({
      organizationId: orgId, projectId: project._id, githubId: repo.id, fullName: repo.full_name, name: repo.name, owner: repo.owner.login,
      description: repo.description ?? "", language: repo.language ?? "", defaultBranch: repo.default_branch, isPrivate: repo.private,
      htmlUrl: repo.html_url, connectedBy: req.userId,
    });
    res.status(201).json({ repository: repoOut(saved) });
  } catch (e) { next(e); }
};

export const removeRepository: RequestHandler = async (req, res, next) => {
  try {
    const repo = await findRepo(req.membership!.organizationId, req.params.projectId, req.params.repoId);
    await Repository.deleteOne({ _id: repo._id });
    res.status(204).end();
  } catch (e) { next(e); }
};

export const repositoryDetails: RequestHandler = async (req, res, next) => {
  try {
    const repo = await findRepo(req.membership!.organizationId, req.params.projectId, req.params.repoId);
    const token = await tokenFor(String(repo.connectedBy));
    const [branches, contributors] = await Promise.all([github.listBranches(token, repo.fullName), github.listContributors(token, repo.fullName)]);
    res.json({
      defaultBranch: repo.defaultBranch,
      branches: branches.map((b) => ({ name: b.name, protected: b.protected })),
      contributors: contributors.map((c) => ({ login: c.login, contributions: c.contributions, avatarUrl: c.avatar_url })),
    });
  } catch (e) { next(e); }
};

/** Only counts that really exist. Other dashboard numbers stay zero until those features are built. */
export const orgStats: RequestHandler = async (req, res, next) => {
  try {
    const organizationId = req.membership!.organizationId;
    const [projects, repositories] = await Promise.all([Project.countDocuments({ organizationId }), Repository.countDocuments({ organizationId })]);
    res.json({ projects, repositories });
  } catch (e) { next(e); }
};