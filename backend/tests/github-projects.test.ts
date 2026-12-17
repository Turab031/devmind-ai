// Needs MongoDB (database name must end with _test). GitHub is stubbed: no real network calls.
process.env.NODE_ENV = "test";
process.env.MONGO_URI = process.env.MONGO_URI_TEST ?? "mongodb://localhost:27017/devmind_test";
process.env.JWT_SECRET ??= "test-secret-test-secret-test-secret-123";
process.env.TOKEN_ENCRYPTION_KEY ??= "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
process.env.GITHUB_CLIENT_ID = "test-client-id";
process.env.GITHUB_CLIENT_SECRET = "test-client-secret";

import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";

const SECRET_TOKEN = "gho_super_secret_token_123";
type App = typeof import("../src/app").app;
let app: App;
const realFetch = globalThis.fetch;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

function stubGithub() {
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    if (url.includes("login/oauth/access_token")) return json({ access_token: SECRET_TOKEN });
    if (url.endsWith("/user")) return json({ id: 42, login: "octocat", avatar_url: "https://example.com/a.png" });
    if (url.includes("/repos/octo/hello/branches")) return json([{ name: "main", protected: true }, { name: "dev", protected: false }]);
    if (url.includes("/repos/octo/hello/contributors")) return json([{ login: "octocat", contributions: 12, avatar_url: "https://example.com/a.png" }]);
    if (url.endsWith("/repos/octo/hello")) {
      return json({ id: 777, name: "hello", full_name: "octo/hello", private: true, description: "demo", language: "TypeScript", default_branch: "main", html_url: "https://github.com/octo/hello", owner: { login: "octo" } });
    }
    return json({ message: "Not Found" }, 404);
  }) as typeof fetch;
}

async function register(name: string) {
  const email = `${name.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@test.dev`;
  const res = await request(app).post("/api/auth/register").send({ name, email, password: "password123" });
  assert.equal(res.status, 201);
  return { token: res.body.token as string, id: res.body.user.id as string, email };
}
const auth = (t: string) => ({ Authorization: `Bearer ${t}` });
async function createOrg(token: string, name: string): Promise<string> {
  return (await request(app).post("/api/orgs").set(auth(token)).send({ name })).body.organization.id;
}
async function connectGithub(user: { token: string; id: string }) {
  const state = jwt.sign({ sub: user.id, purpose: "github_oauth" }, process.env.JWT_SECRET!, { expiresIn: "10m" });
  return request(app).post("/api/github/callback").set(auth(user.token)).send({ code: "abc", state });
}
async function createProject(token: string, orgId: string, name = "Backend") {
  const res = await request(app).post(`/api/orgs/${orgId}/projects`).set(auth(token)).send({ name });
  assert.equal(res.status, 201);
  return res.body.project.id as string;
}

describe("GitHub connection and projects", () => {
  before(async () => {
    assert.ok(process.env.MONGO_URI!.split("/").pop()!.split("?")[0].endsWith("_test"), "Refusing to run: test database name must end with _test");
    await mongoose.connect(process.env.MONGO_URI!);
    await mongoose.connection.dropDatabase();
    app = (await import("../src/app")).app;
    stubGithub();
  });
  after(async () => { globalThis.fetch = realFetch; await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });

  it("stores the GitHub token encrypted and never returns it", async () => {
    const u = await register("Ada");
    const res = await connectGithub(u);
    assert.equal(res.status, 200);
    assert.equal(res.body.login, "octocat");
    assert.ok(!JSON.stringify(res.body).includes(SECRET_TOKEN));

    const { GithubConnection } = await import("../src/models/GithubConnection");
    const stored = await GithubConnection.findOne({ userId: u.id }).select("+encryptedToken");
    assert.ok(stored && !stored.encryptedToken.includes(SECRET_TOKEN), "token must not be stored in plaintext");

    const status = await request(app).get("/api/github/connection").set(auth(u.token));
    assert.deepEqual(Object.keys(status.body).sort(), ["avatarUrl", "connected", "login"]);
  });

  it("rejects a GitHub callback whose state was issued for another user", async () => {
    const victim = await register("Vic"); const attacker = await register("Mal");
    const state = jwt.sign({ sub: attacker.id, purpose: "github_oauth" }, process.env.JWT_SECRET!, { expiresIn: "10m" });
    const res = await request(app).post("/api/github/callback").set(auth(victim.token)).send({ code: "abc", state });
    assert.equal(res.status, 400);
  });

  it("rejects a forged state", async () => {
    const u = await register("Bea");
    const res = await request(app).post("/api/github/callback").set(auth(u.token)).send({ code: "abc", state: "not-a-token" });
    assert.equal(res.status, 400);
  });

  it("lets admins create projects; developers can list but not create", async () => {
    const admin = await register("Cy"); const dev = await register("Di");
    const org = await createOrg(admin.token, "Cy Co");
    await request(app).post(`/api/orgs/${org}/members`).set(auth(admin.token)).send({ email: dev.email });
    await createProject(admin.token, org);
    assert.equal((await request(app).post(`/api/orgs/${org}/projects`).set(auth(dev.token)).send({ name: "Nope" })).status, 403);
    assert.equal((await request(app).get(`/api/orgs/${org}/projects`).set(auth(dev.token))).body.projects.length, 1);
  });

  it("does not let another organization see or use a project", async () => {
    const a = await register("Eli"); const b = await register("Fox");
    const orgA = await createOrg(a.token, "Eli Co"); const orgB = await createOrg(b.token, "Fox Co");
    const projectA = await createProject(a.token, orgA);

    // Outsider hitting org A's URL
    assert.equal((await request(app).get(`/api/orgs/${orgA}/projects`).set(auth(b.token))).status, 404);
    // Org B member using org A's project id under their own org
    assert.equal((await request(app).get(`/api/orgs/${orgB}/projects/${projectA}`).set(auth(b.token))).status, 404);
    assert.equal((await request(app).delete(`/api/orgs/${orgB}/projects/${projectA}`).set(auth(b.token))).status, 404);
    const connect = await request(app).post(`/api/orgs/${orgB}/projects/${projectA}/repositories`).set(auth(b.token)).send({ fullName: "octo/hello" });
    assert.equal(connect.status, 404);
  });

  it("connects a repository and shows branches and contributors", async () => {
    const admin = await register("Gil");
    await connectGithub(admin);
    const org = await createOrg(admin.token, "Gil Co");
    const project = await createProject(admin.token, org);

    const add = await request(app).post(`/api/orgs/${org}/projects/${project}/repositories`).set(auth(admin.token)).send({ fullName: "octo/hello" });
    assert.equal(add.status, 201);
    assert.equal(add.body.repository.fullName, "octo/hello");
    const repoId = add.body.repository.id;

    const dup = await request(app).post(`/api/orgs/${org}/projects/${project}/repositories`).set(auth(admin.token)).send({ fullName: "octo/hello" });
    assert.equal(dup.status, 409);

    const details = await request(app).get(`/api/orgs/${org}/projects/${project}/repositories/${repoId}/details`).set(auth(admin.token));
    assert.equal(details.status, 200);
    assert.deepEqual(details.body.branches.map((b: { name: string }) => b.name), ["main", "dev"]);
    assert.equal(details.body.contributors[0].login, "octocat");
    assert.ok(!JSON.stringify(details.body).includes(SECRET_TOKEN));
  });

  it("blocks repository details across organizations", async () => {
    const a = await register("Hex"); const b = await register("Ivo");
    await connectGithub(a);
    const orgA = await createOrg(a.token, "Hex Co"); const orgB = await createOrg(b.token, "Ivo Co");
    const project = await createProject(a.token, orgA);
    const repo = (await request(app).post(`/api/orgs/${orgA}/projects/${project}/repositories`).set(auth(a.token)).send({ fullName: "octo/hello" })).body.repository.id;
    const viaOwnOrg = await request(app).get(`/api/orgs/${orgB}/projects/${project}/repositories/${repo}/details`).set(auth(b.token));
    const viaOtherOrg = await request(app).get(`/api/orgs/${orgA}/projects/${project}/repositories/${repo}/details`).set(auth(b.token));
    assert.deepEqual([viaOwnOrg.status, viaOtherOrg.status], [404, 404]);
  });

  it("requires a GitHub connection and a valid repository name", async () => {
    const u = await register("Jax");
    const org = await createOrg(u.token, "Jax Co");
    const project = await createProject(u.token, org);
    const url = `/api/orgs/${org}/projects/${project}/repositories`;
    assert.equal((await request(app).post(url).set(auth(u.token)).send({ fullName: "octo/hello" })).status, 409);
    await connectGithub(u);
    assert.equal((await request(app).post(url).set(auth(u.token)).send({ fullName: "../../user" })).status, 400);
  });

  it("reports real counts in organization stats", async () => {
    const u = await register("Kai");
    await connectGithub(u);
    const org = await createOrg(u.token, "Kai Co");
    const project = await createProject(u.token, org);
    await request(app).post(`/api/orgs/${org}/projects/${project}/repositories`).set(auth(u.token)).send({ fullName: "octo/hello" });
    const stats = await request(app).get(`/api/orgs/${org}/stats`).set(auth(u.token));
    assert.deepEqual(stats.body, { projects: 1, repositories: 1 });
  });
});