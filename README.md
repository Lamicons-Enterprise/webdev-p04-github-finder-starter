# Project 4: GitHub Profile Finder

LamiCons Full Stack Web Development - Project 4 (module 13: Asynchronous JavaScript and APIs). Graded automatically from your GitHub repo.

## Overview

You will build a **GitHub Profile Finder**. The user types a GitHub username, and after a short pause the page shows the user's profile card and their top 5 repositories by stars. It also shows a loading message, clear error messages (user not found, rate limit, no internet), and it never shows an old result after a newer search.

The work is split into two files: `src/api.js` talks to the GitHub API with `fetch` and turns failures into typed errors, and `src/app.js` handles the search box (debounce), the loading/error/empty states and the rendering. This uses everything from the Asynchronous JavaScript and APIs module: promises, `async`/`await`, `fetch`, `res.ok`, error handling and debounce.

## Setup and how to run

1. Download the starter ZIP from this page and unzip it. Open the folder in VS Code.
2. In the terminal, inside the folder, run:

```bash
bun install
bun test
```

3. At the start the sample tests fail with `Not implemented`. That is expected. Fill in `src/api.js` and `src/app.js` until they pass.
4. To use the app in the browser, run `bun run dev` and open the address it prints (usually `http://localhost:3000`). You can also use the VS Code Live Server extension. Do not open `index.html` by double-clicking: the browser blocks module scripts on `file://` pages. The real GitHub API allows about 60 requests per hour without login, so do not worry if you see the rate limit message while testing a lot.

**Files in the starter**

| File | What it is |
|---|---|
| `index.html` | The page. Do not rename or remove the ids `app`, `search`, `status`, `profile`, `repo-list`. |
| `styles.css` | Basic styling. Change it as you like. |
| `src/main.js` | Calls `initApp(document.getElementById("app"))`. No change needed. |
| `src/api.js` | Error classes (already written) + `fetchUser` and `fetchRepos` (**your work**). |
| `src/app.js` | `debounce`, `getTopRepos` and `initApp` (**your work**). |
| `tests/` | A few sample tests. The grader replaces this folder with the hidden tests. |

## Requirements

### 1. Error classes (`src/api.js`, already given)

Do not change these. Your code throws them.

| Class | `message` | `status` |
|---|---|---|
| `ApiError` (extends `Error`) | given in the constructor | given in the constructor |
| `NotFoundError` (extends `ApiError`) | `User not found` | `404` |
| `RateLimitError` (extends `ApiError`) | `GitHub rate limit reached. Try again in a few minutes.` | `403` or `429` (what you pass in) |
| `NetworkError` (extends `ApiError`) | `Network error. Check your internet connection.` | `0` |

### 2. `fetchUser(username)` and `fetchRepos(username)` (`src/api.js`)

Both are `async` and call `fetch` once with a plain string URL:

| Function | URL | Returns |
|---|---|---|
| `fetchUser("octocat")` | `https://api.github.com/users/octocat` | the user object |
| `fetchRepos("octocat")` | `https://api.github.com/users/octocat/repos?per_page=100` | the array of repos |

Handle the response like this (same rules for both functions):

| What happened | What to do |
|---|---|
| `fetch` itself rejects (no internet, DNS failure) | `throw new NetworkError()` |
| `res.status` is `404` | `throw new NotFoundError()` |
| `res.status` is `403` or `429` | `throw new RateLimitError(res.status)` |
| any other status where `res.ok` is `false` (for example `500`) | `throw new ApiError("Request failed with status 500", 500)` |
| `res.ok` is `true` | return `await res.json()` |

Remember that `fetch` does **not** reject for 404 or 500. It only rejects when the request could not be made at all. That is why you must check `res.ok` / `res.status` yourself. The tests give your code a fake `fetch` whose response has only `ok`, `status` and `json()`, so use only those.

**Example**

```js
const user = await fetchUser("octocat");
console.log(user.login, user.followers);
```

```text
octocat 1200
```

```js
try {
  await fetchUser("nobody-xyz-123");
} catch (error) {
  console.log(error instanceof NotFoundError, error.message, error.status);
}
```

```text
true User not found 404
```

### 3. Helpers (`src/app.js`)

**`debounce(fn, delay)`** returns a new function. When the new function is called many times quickly, `fn` runs only **once**, `delay` ms after the **last** call, with the arguments of that last call. Every call cancels the previous timer (`clearTimeout`) and starts a new one.

```js
const log = debounce((text) => console.log("search", text), 300);
log("o"); log("oc"); log("oct"); // within 300 ms
// ~300 ms after the last call:
```

```text
search oct
```

**`getTopRepos(repos, count = 5)`** returns a **new** array with the `count` repos that have the most stars (`stargazers_count`), most stars first. If two repos have the same stars, sort them by `name` A to Z (`a.name.localeCompare(b.name)`). If there are fewer repos than `count`, return all of them, sorted. Do not change the input array (use `toSorted` or copy first).

```js
getTopRepos([
  { name: "zeta", stargazers_count: 10 },
  { name: "beta", stargazers_count: 10 },
  { name: "alpha", stargazers_count: 3 },
]).map((r) => r.name); // ["beta", "zeta", "alpha"]
```

### 4. `initApp(root, options = {})` - the page (`src/app.js`)

`root` is the `#app` element. Find elements with `root.querySelector("#...")`. `options.delay` is the debounce delay in ms; when it is not given, use **300**. The tests call `initApp(root, { delay: 20 })` so that they run fast, and one test checks the 300 ms default.

Elements in `index.html` (already there):

| id | Element | Use |
|---|---|---|
| `search` | `<input>` | The username box. Listen for its `input` event. |
| `status` | `<p>` | Prompt, loading and error messages. |
| `profile` | `<section hidden>` | The profile card. |
| `repo-list` | `<ul>` | The top repos. |

**4.1 Start.** `#status` shows `Type a username to search.` and `#profile` stays hidden (`hidden` is `true`).

**4.2 Debounced search.** On every `input` event, call a debounced search with the box's value. Nothing is fetched until the user stops typing for `delay` ms. If the user types `o`, `octo`, `octocat` quickly, there is only one search, for `octocat` (one `fetchUser` call and one `fetchRepos` call).

**4.3 When the search runs:**

1. `trim()` the value. Clear the old results: hide `#profile`, empty it, and empty `#repo-list`.
2. If the value is empty: set `#status` to `Type a username to search.` and stop. Do not call `fetch`.
3. Otherwise set `#status` to `Loading...` and get the user and the repos. `Promise.all([fetchUser(name), fetchRepos(name)])` runs both at the same time.
4. On success: set `#status` to an empty string, fill `#profile` (4.4), set `hidden` to `false`, and fill `#repo-list` (4.5).
5. On error: set `#status` to `error.message` (for example `User not found`). `#profile` stays hidden and `#repo-list` stays empty.

**4.4 Profile card.** Fill `#profile` with these elements (build them with `createElement` and `textContent`, never `innerHTML`, because the data comes from outside):

| Element | Content |
|---|---|
| `<img class="avatar">` | `src` = `avatar_url`, `alt` = `<login> avatar` (for example `octocat avatar`) |
| `<h2 class="name">` | `name`; if `name` is `null`, use `login` |
| `<p class="login">` | `@octocat` |
| `<p class="bio">` | `bio`; if `bio` is `null`, `No bio` |
| `<p class="followers">` | `Followers: 1200` |
| `<p class="public-repos">` | `Public repos: 8` |
| `<a class="profile-link">` | text `View on GitHub`, `href` = `html_url`, `target="_blank"`, `rel="noopener"` |

**4.5 Repo list.** One `<li>` per repo from `getTopRepos(repos)` (so at most 5):

```html
<li>
  <a href="https://github.com/octocat/spoon-knife" target="_blank" rel="noopener">spoon-knife</a>
  <span class="stars">12000 stars</span>
</li>
```

If the user has no repos, `#repo-list` has exactly one item: `<li class="empty">No public repos yet.</li>`.

**4.6 Ignore old answers.** Network answers can come back in any order. Suppose the user searches `slowuser`, then `fastuser`. If the answer for `fastuser` comes first and the old `slowuser` answer comes later, the page must keep showing `fastuser`. The same applies when the old search fails late: its error must not replace the newer result. A simple way: keep a counter, increase it at the start of every search, and after `await` check that your search is still the latest before touching the page. (`AbortController` is fine as an extra, but the tests' fake `fetch` ignores abort signals, so you still need this check.)

## Examples

**Successful search.** The user types `octocat` and stops. After 300 ms `#status` shows `Loading...`. GitHub returns the user and 6 repos:

```json
[
  { "name": "hello-world", "stargazers_count": 2500 },
  { "name": "spoon-knife", "stargazers_count": 12000 },
  { "name": "linguist", "stargazers_count": 40 },
  { "name": "octocat.github.io", "stargazers_count": 800 },
  { "name": "git-consortium", "stargazers_count": 15 },
  { "name": "test-repo1", "stargazers_count": 3 }
]
```

The page then shows (`#status` is empty):

```text
[avatar]  The Octocat
          @octocat
          I love open source
          Followers: 1200
          Public repos: 8
          View on GitHub

Top repositories
spoon-knife          12000 stars
hello-world          2500 stars
octocat.github.io    800 stars
linguist             40 stars
git-consortium       15 stars
```

`test-repo1` is not shown because only the top 5 are listed.

**Errors.**

| Situation | `#status` text |
|---|---|
| `fetch` returns status 404 | `User not found` |
| `fetch` returns status 403 | `GitHub rate limit reached. Try again in a few minutes.` |
| `fetch` rejects with `TypeError: Failed to fetch` | `Network error. Check your internet connection.` |
| The box is cleared (or has only spaces) | `Type a username to search.` (no request is made) |

## Grading

The grader runs **42 hidden tests** with `bun test`. The tests replace `fetch` with a fake one (no real network), put the `<body>` of your `index.html` into a happy-dom page, call `initApp(document.getElementById("app"), { delay: 20 })`, type into `#search` by setting its value and firing an `input` event, and then wait a little.

| Group | Tests |
|---|---|
| `fetchUser`: URL, JSON, 404, 403, 429, 500, network error, error class chain | 8 |
| `fetchRepos`: URL, JSON, 404, 403, network error | 5 |
| `getTopRepos`: top 5, fewer than 5, ties by name, no mutation, custom count | 5 |
| `debounce`: runs once with last arguments, not early, timer restarts, two bursts | 4 |
| Page ids and start state | 2 |
| Debounced search: waits, only last value, trims, 300 ms default, empty box | 5 |
| Loading state | 1 |
| Profile card (all fields, null name/bio, visible, no HTML injection) | 4 |
| Repo list (order, link and stars, no repos) | 3 |
| Error messages in the page (404, 403, network) | 3 |
| Old (stale) responses ignored (late success, late error) | 2 |

Your score is the percentage of tests passed. You need **60%** to pass. Each test name says what it checks, so read the failing names in the report.

**Common problems**

- `clone_failed`: the grader could not clone your repo. It is private or the URL is wrong. Make the repo public and check the URL.
- `merge_failed`: your repo could not be combined with the test files. Keep the starter's folder layout and do not add a file named `tests`, `test` or `__tests__`.
- `install_failed`: `bun install` failed. This is rare, because the grader replaces your `package.json` with its own copy. Submit again; if it repeats, contact support.
- `run_failed`: no test report was produced. Usually `src/api.js` or `src/app.js` has a syntax error, one of them or `index.html` was renamed or moved, or your code imports a package that is not in the starter `package.json`. The grader installs only those packages, so adding one to your `package.json` does not help. Run `bun test` locally before you push.
- `timeout` / `memory_limit_exceeded`: your code got stuck (for example an infinite loop, or a debounce that keeps calling itself) or used too much memory.
- All UI tests fail: an id in `index.html` was renamed, `initApp` ignores `options.delay`, or the code uses `window.addEventListener("load", ...)` inside `initApp` (the tests call `initApp` directly).
- API tests fail with a wrong URL: call `fetch` with exactly the URL from the table above (a string, not a `Request` object).

## How to submit

1. Create a **public** GitHub repository and push your project (keep the same folder structure and file names).
2. Do not add `node_modules` (the `.gitignore` already skips it). Do not add npm packages, and do not rename the exported functions or the error classes.
3. Submit the repository URL on LamiCons. You can push fixes and submit again.

**Quick command list**

```bash
bun install          # install happy-dom (used only by the tests)
bun test             # run the sample tests in tests/
bun run dev          # open the app at http://localhost:3000
```
