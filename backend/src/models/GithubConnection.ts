import { Schema, model } from "mongoose";

// One GitHub connection per DevMind user. The token is stored encrypted and never selected by default.
const schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    githubId: { type: Number, required: true },
    login: { type: String, required: true },
    avatarUrl: { type: String, default: "" },
    encryptedToken: { type: String, required: true, select: false },
  },
  { timestamps: true }
);

export const GithubConnection = model("GithubConnection", schema);