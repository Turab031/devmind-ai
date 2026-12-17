// Run with: npm test   (needs MongoDB; uses a separate database ending in _test)
process.env.NODE_ENV = "test";
process.env.MONGO_URI = process.env.MONGO_URI_TEST ?? "mongodb://localhost:27017/devmind_test";
process.env.JWT_SECRET ??= "test-secret-test-secret-test-secret-123";
process.env.TOKEN_ENCRYPTION_KEY ??= "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import mongoose from "mongoose";
import request from "supertest";

type App = typeof import("../src/app").app;
let app: App;

async function register(name: string) {
  const email = `${name.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@test.dev`;
  const res = await request(app).post("/api/auth/register").send({ name, email, password: "password123" });
  assert.equal(res.status, 201);
  return { token: res.body.token as string, id: res.body.user.id as string, email };
}
const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
async function createOrg(token: string, name: string): Promise<string> {
  const res = await request(app).post("/api/orgs").set(auth(token)).send({ name });
  assert.equal(res.status, 201);
  return res.body.organization.id;
}

describe("organizations and tenant isolation", () => {
  before(async () => {
    assert.ok(process.env.MONGO_URI!.split("/").pop()!.split("?")[0].endsWith("_test"), "Refusing to run: test database name must end with _test");
    await mongoose.connect(process.env.MONGO_URI!);
    await mongoose.connection.dropDatabase();
    app = (await import("../src/app")).app;
  });
  after(async () => { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });

  it("rejects unauthenticated requests", async () => {
    assert.equal((await request(app).get("/api/orgs")).status, 401);
  });

  it("makes the creator an admin", async () => {
    const a = await register("Alice");
    const res = await request(app).post("/api/orgs").set(auth(a.token)).send({ name: "Acme" });
    assert.equal(res.body.organization.role, "admin");
  });

  it("only lists organizations the user belongs to", async () => {
    const a = await register("Ann"); const b = await register("Bob");
    const orgA = await createOrg(a.token, "Ann Co"); await createOrg(b.token, "Bob Co");
    const res = await request(app).get("/api/orgs").set(auth(a.token));
    assert.deepEqual(res.body.organizations.map((o: { id: string }) => o.id), [orgA]);
  });

  it("hides another organization's members (404, not 403)", async () => {
    const a = await register("Cat"); const b = await register("Dan");
    const orgB = await createOrg(b.token, "Dan Co");
    assert.equal((await request(app).get(`/api/orgs/${orgB}/members`).set(auth(a.token))).status, 404);
  });

  it("blocks adding, changing or removing members in another organization", async () => {
    const a = await register("Eve"); const b = await register("Fay");
    const orgB = await createOrg(b.token, "Fay Co");
    const add = await request(app).post(`/api/orgs/${orgB}/members`).set(auth(a.token)).send({ email: a.email, role: "admin" });
    const patch = await request(app).patch(`/api/orgs/${orgB}/members/${b.id}`).set(auth(a.token)).send({ role: "developer" });
    const del = await request(app).delete(`/api/orgs/${orgB}/members/${b.id}`).set(auth(a.token));
    assert.deepEqual([add.status, patch.status, del.status], [404, 404, 404]);
  });

  it("lets admins add developers, and developers see the team but cannot manage it", async () => {
    const admin = await register("Gus"); const dev = await register("Hal"); const other = await register("Ivy");
    const org = await createOrg(admin.token, "Gus Co");
    const add = await request(app).post(`/api/orgs/${org}/members`).set(auth(admin.token)).send({ email: dev.email });
    assert.equal(add.status, 201);
    assert.equal(add.body.member.role, "developer");

    assert.equal((await request(app).get(`/api/orgs/${org}/members`).set(auth(dev.token))).body.members.length, 2);
    const blocked = await request(app).post(`/api/orgs/${org}/members`).set(auth(dev.token)).send({ email: other.email });
    assert.equal(blocked.status, 403);
  });

  it("rejects duplicate members and unknown emails", async () => {
    const admin = await register("Jon"); const dev = await register("Kim");
    const org = await createOrg(admin.token, "Jon Co");
    await request(app).post(`/api/orgs/${org}/members`).set(auth(admin.token)).send({ email: dev.email });
    assert.equal((await request(app).post(`/api/orgs/${org}/members`).set(auth(admin.token)).send({ email: dev.email })).status, 409);
    assert.equal((await request(app).post(`/api/orgs/${org}/members`).set(auth(admin.token)).send({ email: "nobody@test.dev" })).status, 404);
  });

  it("never leaves an organization without an admin", async () => {
    const admin = await register("Lee");
    const org = await createOrg(admin.token, "Lee Co");
    const demote = await request(app).patch(`/api/orgs/${org}/members/${admin.id}`).set(auth(admin.token)).send({ role: "developer" });
    const remove = await request(app).delete(`/api/orgs/${org}/members/${admin.id}`).set(auth(admin.token));
    assert.deepEqual([demote.status, remove.status], [400, 400]);
  });

  it("allows demoting an admin once another admin exists", async () => {
    const a1 = await register("Max"); const a2 = await register("Nia");
    const org = await createOrg(a1.token, "Max Co");
    await request(app).post(`/api/orgs/${org}/members`).set(auth(a1.token)).send({ email: a2.email, role: "admin" });
    const res = await request(app).patch(`/api/orgs/${org}/members/${a1.id}`).set(auth(a2.token)).send({ role: "developer" });
    assert.equal(res.status, 200);
  });
});