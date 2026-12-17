import { Schema, model } from "mongoose";

export const ROLES = ["admin", "developer"] as const;
export type Role = (typeof ROLES)[number];

const memberSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, enum: ROLES, required: true, default: "developer" },
  },
  { timestamps: true }
);
// A user can belong to an organization only once.
memberSchema.index({ organizationId: 1, userId: 1 }, { unique: true });

export const OrganizationMember = model("OrganizationMember", memberSchema);