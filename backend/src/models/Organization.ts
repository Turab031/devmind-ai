import { Schema, model, type Types } from "mongoose";

const organizationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export interface OrganizationDoc {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  createdAt: Date;
}
export const Organization = model("Organization", organizationSchema);