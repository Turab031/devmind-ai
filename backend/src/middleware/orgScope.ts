import type { RequestHandler } from "express";
import { Types } from "mongoose";
import { OrganizationMember, type Role } from "../models/OrganizationMember";
import { HttpError } from "../utils/errors";

declare module "express-serve-static-core" {
  interface Request { membership?: { organizationId: string; role: Role } }
}

/**
 * The ONE place that decides whether the signed-in user may touch an organization.
 * Non-members get 404 (not 403) so the existence of other organizations isn't revealed.
 */
export const orgScope: RequestHandler = async (req, _res, next) => {
  try {
    const { orgId } = req.params;
    if (!Types.ObjectId.isValid(orgId)) throw new HttpError(404, "Organization not found.");
    const member = await OrganizationMember.findOne({ organizationId: orgId, userId: req.userId });
    if (!member) throw new HttpError(404, "Organization not found.");
    req.membership = { organizationId: String(member.organizationId), role: member.role };
    next();
  } catch (e) { next(e); }
};

export const requireRole = (...roles: Role[]): RequestHandler => (req, _res, next) =>
  req.membership && roles.includes(req.membership.role)
    ? next()
    : next(new HttpError(403, "Only organization admins can do this."));