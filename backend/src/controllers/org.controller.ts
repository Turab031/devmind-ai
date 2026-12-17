import type { RequestHandler } from "express";
import { Types } from "mongoose";
import { randomBytes } from "crypto";
import { z } from "zod";
import { Organization } from "../models/Organization";
import { OrganizationMember, ROLES } from "../models/OrganizationMember";
import { User } from "../models/User";
import { HttpError } from "../utils/errors";

const nameSchema = z.object({ name: z.string().trim().min(2, "Organization name needs at least 2 characters.").max(80) });
const addSchema = z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email address."), role: z.enum(ROLES).default("developer") });
const roleSchema = z.object({ role: z.enum(ROLES) });

const slugify = (name: string) =>
  `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "org"}-${randomBytes(3).toString("hex")}`;

function memberId(value: string): string {
  if (!Types.ObjectId.isValid(value)) throw new HttpError(404, "Member not found.");
  return value;
}

/** Refuse any change that would leave an organization with no admin. */
async function assertNotLastAdmin(organizationId: string, userId: string) {
  const target = await OrganizationMember.findOne({ organizationId, userId });
  if (!target) throw new HttpError(404, "Member not found.");
  if (target.role === "admin" && (await OrganizationMember.countDocuments({ organizationId, role: "admin" })) <= 1) {
    throw new HttpError(400, "An organization needs at least one admin.");
  }
}

export const createOrg: RequestHandler = async (req, res, next) => {
  try {
    const { name } = nameSchema.parse(req.body);
    const org = await Organization.create({ name, slug: slugify(name), createdBy: req.userId });
    try {
      await OrganizationMember.create({ organizationId: org._id, userId: req.userId, role: "admin" });
    } catch (err) {
      await Organization.deleteOne({ _id: org._id }); // don't leave an org with no admin
      throw err;
    }
    res.status(201).json({ organization: { id: String(org._id), name: org.name, slug: org.slug, role: "admin" } });
  } catch (e) { next(e); }
};

export const listMyOrgs: RequestHandler = async (req, res, next) => {
  try {
    const memberships = await OrganizationMember.find({ userId: req.userId });
    const orgs = await Organization.find({ _id: { $in: memberships.map((m) => m.organizationId) } }).sort({ createdAt: 1 });
    const roleByOrg = new Map(memberships.map((m) => [String(m.organizationId), m.role]));
    res.json({ organizations: orgs.map((o) => ({ id: String(o._id), name: o.name, slug: o.slug, role: roleByOrg.get(String(o._id)) })) });
  } catch (e) { next(e); }
};

export const listMembers: RequestHandler = async (req, res, next) => {
  try {
    const members = await OrganizationMember.find({ organizationId: req.membership!.organizationId }).sort({ createdAt: 1 });
    const users = await User.find({ _id: { $in: members.map((m) => m.userId) } });
    const byId = new Map(users.map((u) => [String(u._id), u]));
    res.json({
      members: members.map((m) => ({
        userId: String(m.userId), name: byId.get(String(m.userId))?.name ?? "Unknown", email: byId.get(String(m.userId))?.email ?? "",
        role: m.role, joinedAt: m.createdAt,
      })),
    });
  } catch (e) { next(e); }
};

export const addMember: RequestHandler = async (req, res, next) => {
  try {
    const { email, role } = addSchema.parse(req.body);
    const organizationId = req.membership!.organizationId;
    const user = await User.findOne({ email });
    if (!user) throw new HttpError(404, "No account uses that email yet. Ask them to register first, then add them.");
    if (await OrganizationMember.exists({ organizationId, userId: user._id })) throw new HttpError(409, "That person is already a member.");
    await OrganizationMember.create({ organizationId, userId: user._id, role });
    res.status(201).json({ member: { userId: String(user._id), name: user.name, email: user.email, role } });
  } catch (e) { next(e); }
};

export const updateMemberRole: RequestHandler = async (req, res, next) => {
  try {
    const { role } = roleSchema.parse(req.body);
    const organizationId = req.membership!.organizationId;
    const userId = memberId(req.params.userId);
    if (role !== "admin") await assertNotLastAdmin(organizationId, userId);
    const updated = await OrganizationMember.findOneAndUpdate({ organizationId, userId }, { role }, { new: true });
    if (!updated) throw new HttpError(404, "Member not found.");
    res.json({ member: { userId, role: updated.role } });
  } catch (e) { next(e); }
};

export const removeMember: RequestHandler = async (req, res, next) => {
  try {
    const organizationId = req.membership!.organizationId;
    const userId = memberId(req.params.userId);
    await assertNotLastAdmin(organizationId, userId);
    await OrganizationMember.deleteOne({ organizationId, userId });
    res.status(204).end();
  } catch (e) { next(e); }
};