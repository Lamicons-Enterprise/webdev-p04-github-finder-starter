// GitHub API calls
// Read README.md first. Do not rename these exports: the hidden tests import them by name.

export const API_BASE = "https://api.github.com";

// ---------- Error classes (already done for you, do not change) ----------
// Throw these from your code, for example: throw new NotFoundError();

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export class NotFoundError extends ApiError {
  constructor() {
    super("User not found", 404);
    this.name = "NotFoundError";
  }
}

export class RateLimitError extends ApiError {
  constructor(status = 403) {
    super("GitHub rate limit reached. Try again in a few minutes.", status);
    this.name = "RateLimitError";
  }
}

export class NetworkError extends ApiError {
  constructor() {
    super("Network error. Check your internet connection.", 0);
    this.name = "NetworkError";
  }
}

// ---------- Requests ----------
// Call fetch with a plain string URL. Use only res.ok, res.status and res.json().
//
// What to throw:
//   fetch() itself rejects (no internet)  -> throw new NetworkError()
//   res.status === 404                    -> throw new NotFoundError()
//   res.status === 403 or 429             -> throw new RateLimitError(res.status)
//   any other status where res.ok is false -> throw new ApiError(`Request failed with status ${res.status}`, res.status)
//   otherwise                             -> return the parsed JSON (await res.json())
//
// Tip: write one private helper, e.g. async function getJson(url) { ... },
// and use it in both functions below.

// GET https://api.github.com/users/<username>  -> user object
export async function fetchUser(username) {
  // TODO
  throw new Error("Not implemented");
}

// GET https://api.github.com/users/<username>/repos?per_page=100  -> array of repos
export async function fetchRepos(username) {
  // TODO
  throw new Error("Not implemented");
}
