// A few sample tests so you can check your work locally with `bun test`.
// The grader uses a bigger hidden set (42 tests) that covers every requirement in README.md.
import { describe, test, expect, beforeEach } from "bun:test";
import { fetchUser, NotFoundError } from "../src/api.js";
import { getTopRepos } from "../src/app.js";
import {
  resetDom,
  startApp,
  type,
  afterSearch,
  installFetch,
  fakeGitHub,
  respond,
  calledUrls,
  makeUser,
  makeRepo,
  $,
} from "./helpers.js";

beforeEach(resetDom);

describe("Sample: api", () => {
  test("fetchUser calls fetch with https://api.github.com/users/<username>", async () => {
    const fetchMock = installFetch(async () => respond(200, makeUser("octocat")));
    await fetchUser("octocat");
    expect(calledUrls(fetchMock)).toEqual(["https://api.github.com/users/octocat"]);
  });

  test("fetchUser throws NotFoundError for status 404", async () => {
    installFetch(async () => respond(404, { message: "Not Found" }));
    let error = null;
    try {
      await fetchUser("nobody-xyz");
    } catch (e) {
      error = e;
    }
    expect(error instanceof NotFoundError).toBe(true);
  });
});

describe("Sample: helpers", () => {
  test("getTopRepos returns repos sorted by stars, most stars first", () => {
    const repos = [makeRepo("a", 1), makeRepo("b", 9), makeRepo("c", 4)];
    expect(getTopRepos(repos).map((r) => r.name)).toEqual(["b", "c", "a"]);
  });
});

describe("Sample: app", () => {
  test("searching shows the profile name", async () => {
    fakeGitHub({ octocat: { user: makeUser("octocat"), repos: [makeRepo("hello-world", 5)] } });
    const root = startApp();
    type(root, "octocat");
    await afterSearch();
    expect($(root, "#profile .name").textContent).toBe("The Octocat");
    expect($(root, "#profile").hidden).toBe(false);
  });

  test('unknown user shows "User not found"', async () => {
    fakeGitHub({});
    const root = startApp();
    type(root, "nobody-xyz-123");
    await afterSearch();
    expect($(root, "#status").textContent).toBe("User not found");
  });
});
