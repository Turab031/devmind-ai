import { api } from "./api";
import type { Member, Organization, Role } from "../types";

export const orgService = {
  list: () => api.get<{ organizations: Organization[] }>("/orgs").then((r) => r.data.organizations),
  create: (name: string) => api.post<{ organization: Organization }>("/orgs", { name }).then((r) => r.data.organization),
  members: (orgId: string) => api.get<{ members: Member[] }>(`/orgs/${orgId}/members`).then((r) => r.data.members),
  addMember: (orgId: string, email: string, role: Role) => api.post(`/orgs/${orgId}/members`, { email, role }).then((r) => r.data),
  setRole: (orgId: string, userId: string, role: Role) => api.patch(`/orgs/${orgId}/members/${userId}`, { role }).then((r) => r.data),
  removeMember: (orgId: string, userId: string) => api.delete(`/orgs/${orgId}/members/${userId}`).then(() => undefined),
};