export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}
export interface AuthResponse {
  token: string;
  user: User;
}


export type Role = "admin" | "developer";
export interface Organization {
  id: string;
  name: string;
  slug: string;
  role: Role;
}
export interface Member {
  userId: string;
  name: string;
  email: string;
  role: Role;
  joinedAt: string;
}


export interface GithubStatus {
  connected: boolean;
  login?: string;
  avatarUrl?: string;
}
export interface GithubRepoOption {
  githubId: number;
  fullName: string;
  isPrivate: boolean;
  description: string;
  language: string;
  defaultBranch: string;
}
export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  repositoryCount?: number;
}
export interface Repository {
  id: string;
  githubId: number;
  fullName: string;
  name: string;
  owner: string;
  description: string;
  language: string;
  defaultBranch: string;
  isPrivate: boolean;
  htmlUrl: string;
}
export interface RepoDetails {
  defaultBranch: string;
  branches: { name: string; protected: boolean }[];
  contributors: { login: string; contributions: number; avatarUrl: string }[];
}
export interface OrgStats {
  projects: number;
  repositories: number;
}