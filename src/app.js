// GitHub Profile Finder
// Read README.md first. Do not rename these exports: the hidden tests import them by name.
import { fetchUser, fetchRepos } from "./api.js";

export const DEFAULT_DELAY = 300;

// ---------- Helpers ----------

// Returns a new function. When that function is called many times quickly,
// fn runs only ONCE, `delay` ms after the LAST call, with the last call's arguments.
export function debounce(fn, delay) {
  // TODO: keep a timer id in a closure; clearTimeout on every call, then setTimeout again.
  throw new Error("Not implemented");
}

// Returns a NEW array with the `count` repos that have the most stars (stargazers_count),
// most stars first. Same stars -> sort by name A to Z. Do not change the input array.
export function getTopRepos(repos, count = 5) {
  // TODO: toSorted (or a copy + sort), then slice.
  throw new Error("Not implemented");
}

// ---------- UI ----------

// root is the #app element. options.delay is the debounce delay in ms (default 300).
// The tests call initApp(root, { delay: 20 }) so they run fast.
export function initApp(root, options = {}) {
  const delay = options.delay ?? DEFAULT_DELAY;

  // TODO 1: select #search, #status, #profile and #repo-list inside root.
  // TODO 2: set #status to "Type a username to search." and keep #profile hidden.
  // TODO 3: write an async search(value) function:
  //   - trim the value; clear the old profile and repo list
  //   - empty -> status "Type a username to search.", no fetch
  //   - otherwise status "Loading...", then get the user and the repos
  //     (Promise.all([fetchUser(name), fetchRepos(name)]))
  //   - success -> status "", fill and show #profile, fill #repo-list with getTopRepos(repos)
  //   - error   -> status error.message
  //   - IGNORE the answer if a newer search has started meanwhile (keep a counter).
  // TODO 4: on every "input" event of #search, call a debounced version of search.
  //   Use textContent / createElement for data from the API, never innerHTML.
  throw new Error("Not implemented");
}
