import { Schema, model } from "mongoose";

const schema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    githubId: { type: Number, required: true },
    fullName: { type: String, required: true },
    name: { type: String, required: true },
    owner: { type: String, required: true },
    description: { type: String, default: "" },
    language: { type: String, default: "" },
    defaultBranch: { type: String, default: "main" },
    isPrivate: { type: Boolean, default: false },
    htmlUrl: { type: String, default: "" },
    // Whose GitHub token is used to read this repository.
    connectedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);
schema.index({ projectId: 1, githubId: 1 }, { unique: true });

export const Repository = model("Repository", schema);