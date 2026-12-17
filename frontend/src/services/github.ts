import { api } from "./api";
import type { GithubRepoOption, GithubStatus } from "../types";

export const githubService = {
  status: () => api.get<GithubStatus>("/github/connection").then((r) => r.data),
  connectUrl: () => api.get<{ url: string }>("/github/connect").then((r) => r.data.url),
  finish: (code: string, state: string) => api.post<GithubStatus>("/github/callback", { code, state }).then((r) => r.data),
  disconnect: () => api.delete("/github/connection").then(() => undefined),
  repos: () => api.get<{ repositories: GithubRepoOption[] }>("/github/repos").then((r) => r.data.repositories),
};