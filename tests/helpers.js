// Shared helpers for the GitHub Profile Finder tests.
import { readFileSync } from "node:fs";
import { mock } from "bun:test";
import { initApp } from "../src/app.js";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

// Delay used by the UI tests so they run fast: initApp(root, { delay: TEST_DELAY }).
export const TEST_DELAY = 20;

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Waits until the debounce delay is over and the mocked requests have finished.
export const afterSearch = () => wait(TEST_DELAY + 30);

// Puts the body of YOUR index.html into the test document and returns #app.
export function loadPage() {
  // Only the <body> part is used, so the stylesheet and script in <head> are not loaded.
  const match = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  document.body.innerHTML = match ? match[1] : "";
  return document.getElementById("app");
}

export function startApp(options = { delay: TEST_DELAY }) {
  const root = loadPage();
  initApp(root, options);
  return root;
}

export const $ = (root, selector) => root.querySelector(selector);

// Types into the search box like a user (sets the value and fires "input").
export function type(root, value) {
  const input = $(root, "#search");
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

// A fake fetch Response with only ok, status and json().
export function respond(status, body) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

export function installFetch(impl) {
  const fn = mock(impl);
  globalThis.fetch = fn;
  return fn;
}

export const calledUrls = (fetchMock) => fetchMock.mock.calls.map((call) => String(call[0]));

export function makeUser(login, extra = {}) {
  return {
    login,
    name: "The Octocat",
    avatar_url: `https://avatars.githubusercontent.com/u/583231`,
    html_url: `https://github.com/${login}`,
    bio: "I love open source",
    followers: 1200,
    following: 9,
    public_repos: 8,
    ...extra,
  };
}

export function makeRepo(name, stars) {
  return { name, stargazers_count: stars, html_url: `https://github.com/octocat/${name}` };
}

// Fake GitHub: users is { login: { user, repos } }. Unknown users get 404.
export function fakeGitHub(users) {
  return installFetch(async (url) => {
    const match = String(url).match(/^https:\/\/api\.github\.com\/users\/([^/?]+)(\/repos)?/);
    const entry = match && users[match[1]];
    if (!entry) return respond(404, { message: "Not Found" });
    return match[2] ? respond(200, entry.repos) : respond(200, entry.user);
  });
}

export function resetDom() {
  document.body.innerHTML = "";
  localStorage.clear();
  globalThis.fetch = mock(async () => {
    throw new Error("fetch was called but this test did not expect it");
  });
}
