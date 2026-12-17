import { api } from "./api";
import type { AuthResponse, User } from "../types";

export const authService = {
  register: (body: { name: string; email: string; password: string }) =>
    api.post<AuthResponse>("/auth/register", body).then((r) => r.data),
  login: (body: { email: string; password: string }) =>
    api.post<AuthResponse>("/auth/login", body).then((r) => r.data),
  me: () => api.get<{ user: User }>("/auth/me").then((r) => r.data.user),
};
