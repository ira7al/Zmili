import test from "node:test";
import assert from "node:assert/strict";
import { canAccessRepository } from "../repo-access.js";

const env = { GITHUB_REPO_OWNER_ID: "360656783" };

test("the configured repository owner can access the Zmili repository", () => {
  assert.equal(canAccessRepository({ uid: "github:360656783" }, env, "ira7al/Zmili"), true);
});

test("a different authenticated GitHub account cannot use the installation token", () => {
  assert.equal(canAccessRepository({ uid: "github:123456" }, env, "ira7al/Zmili"), false);
});

test("missing or malformed owner configuration fails closed", () => {
  assert.equal(canAccessRepository({ uid: "github:360656783" }, {}, "ira7al/Zmili"), false);
  assert.equal(canAccessRepository({ uid: "github:360656783" }, { GITHUB_REPO_OWNER_ID: "owner" }, "ira7al/Zmili"), false);
});

test("repository access is limited to the configured Zmili repository", () => {
  assert.equal(canAccessRepository({ uid: "github:360656783" }, env, "another/repo"), false);
});

test("anonymous sessions cannot access repository operations", () => {
  assert.equal(canAccessRepository(null, env, "ira7al/Zmili"), false);
});
