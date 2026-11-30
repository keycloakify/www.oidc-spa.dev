import { useEffect, useState } from "react";
import { GITHUB_REPO_URL } from "#constants";

const NPM_API_DOWNLOADS_URL = "https://api.npmjs.org/downloads/point/last-month/oidc-spa";
const GITHUB_API_REPO_URL = GITHUB_REPO_URL.replace(
  "https://github.com/",
  "https://api.github.com/repos/",
);

/**
 * Fetches a number once per page load, however many components ask for it.
 * The counts are a nice-to-have: on failure they stay undefined and the UI
 * shows its links without them.
 */
function createCount(url: string, read: (data: unknown) => unknown) {
  let promise: Promise<number | undefined> | undefined;

  return () => {
    promise ??= fetch(url)
      .then((response) => (response.ok ? response.json() : undefined))
      .then((data) => {
        const value = read(data);
        return typeof value === "number" ? value : undefined;
      })
      .catch(() => undefined);
    return promise;
  };
}

const getNpmDownloads = createCount(
  NPM_API_DOWNLOADS_URL,
  (data) => (data as { downloads?: unknown } | undefined)?.downloads,
);

const getGithubStars = createCount(
  GITHUB_API_REPO_URL,
  (data) => (data as { stargazers_count?: unknown } | undefined)?.stargazers_count,
);

function useCount(get: () => Promise<number | undefined>) {
  const [count, setCount] = useState<number | undefined>(undefined);

  useEffect(() => {
    let isCurrent = true;
    void get().then((value) => {
      if (isCurrent) {
        setCount(value);
      }
    });
    return () => {
      isCurrent = false;
    };
  }, [get]);

  return count;
}

/** npm downloads over the last 30 days. */
export const useNpmDownloads = () => useCount(getNpmDownloads);

/** Stars on the GitHub repository. */
export const useGithubStars = () => useCount(getGithubStars);
