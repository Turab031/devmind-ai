import { api } from "./api";
import type { OrgStats, Project, RepoDetails, Repository } from "../types";

const base = (orgId: string) => `/orgs/${orgId}`;

export const projectService = {
  list: (orgId: string) => api.get<{ projects: Project[] }>(`${base(orgId)}/projects`).then((r) => r.data.projects),
  create: (orgId: string, name: string, description: string) =>
    api.post<{ project: Project }>(`${base(orgId)}/projects`, { name, description }).then((r) => r.data.project),
  get: (orgId: string, id: string) =>
    api.get<{ project: Project; repositories: Repository[] }>(`${base(orgId)}/projects/${id}`).then((r) => r.data),
  remove: (orgId: string, id: string) => api.delete(`${base(orgId)}/projects/${id}`).then(() => undefined),
  connectRepo: (orgId: string, id: string, fullName: string) =>
    api.post<{ repository: Repository }>(`${base(orgId)}/projects/${id}/repositories`, { fullName }).then((r) => r.data.repository),
  removeRepo: (orgId: string, id: string, repoId: string) => api.delete(`${base(orgId)}/projects/${id}/repositories/${repoId}`).then(() => undefined),
  repoDetails: (orgId: string, id: string, repoId: string) =>
    api.get<RepoDetails>(`${base(orgId)}/projects/${id}/repositories/${repoId}/details`).then((r) => r.data),
  stats: (orgId: string) => api.get<OrgStats>(`${base(orgId)}/stats`).then((r) => r.data),
};