import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { resolve } from "node:path";
import { catalogItemKey, type CatalogItem } from "./data/catalog.js";

const CONFIG_DIR = resolve(homedir(), ".config", "nexuspow");
const RECENT_REPOS_FILE = resolve(CONFIG_DIR, "recent-repos.json");
const LOCK_DIR = resolve(CONFIG_DIR, "recent-repos.lock");
const MAX_RECENT_REPOS = 10;
const LOCK_RETRIES = 20;
const LOCK_RETRY_MS = 25;

interface RecentRepoEntry {
  key?: string;
  url: string;
  selectedAt: string;
}

interface RecentReposFile {
  repos: RecentRepoEntry[];
}

function isRecentRepoEntry(value: unknown): value is RecentRepoEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  return typeof entry.url === "string" && typeof entry.selectedAt === "string" && (entry.key === undefined || typeof entry.key === "string");
}

interface NormalizedRecentRepoEntry {
  key: string;
  url: string;
  timestamp: number;
}

function readRecentRepos(): NormalizedRecentRepoEntry[] {
  if (!existsSync(RECENT_REPOS_FILE)) return [];
  try {
    const raw = readFileSync(RECENT_REPOS_FILE, "utf-8").trim();
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<RecentReposFile>;
    if (!Array.isArray(parsed.repos)) return [];
    const deduped = new Set<string>();
    const recentRepos: NormalizedRecentRepoEntry[] = [];
    for (const repo of parsed.repos) {
      if (!isRecentRepoEntry(repo)) continue;
      const timestamp = Date.parse(repo.selectedAt);
      if (Number.isNaN(timestamp)) continue;
      const key = repo.key ?? repo.url;
      if (deduped.has(key)) continue;
      deduped.add(key);
      recentRepos.push({ key, url: repo.url, timestamp });
    }
    return recentRepos.sort((a, b) => b.timestamp - a.timestamp).slice(0, MAX_RECENT_REPOS);
  } catch {
    return [];
  }
}

function sleepSync(ms: number): void {
  const sab = new SharedArrayBuffer(4);
  Atomics.wait(new Int32Array(sab), 0, 0, ms);
}

function withRecentReposLock(fn: () => void): void {
  mkdirSync(CONFIG_DIR, { recursive: true });
  let locked = false;
  try {
    for (let attempt = 0; attempt < LOCK_RETRIES; attempt++) {
      try {
        mkdirSync(LOCK_DIR);
        locked = true;
        fn();
        return;
      } catch (err: any) {
        if (err?.code !== "EEXIST") throw err;
        sleepSync(LOCK_RETRY_MS);
      }
    }
    throw new Error(`Timed out waiting for recent repositories lock: ${LOCK_DIR}`);
  } finally {
    if (locked) rmSync(LOCK_DIR, { recursive: true, force: true });
  }
}

export function loadRecentRepos(): string[] {
  return readRecentRepos().map((repo) => repo.key);
}

export function saveRecentRepos(repos: CatalogItem[]): void {
  if (repos.length === 0) return;
  withRecentReposLock(() => {
    const incomingRepos = repos.map((repo) => ({ key: catalogItemKey(repo), url: repo.url }));
    const existingRepos = readRecentRepos().map((repo) => ({ key: repo.key, url: repo.url }));
    const dedupedRepos = Array.from(new Map([...incomingRepos, ...existingRepos].map((repo) => [repo.key, repo])).values()).slice(0, MAX_RECENT_REPOS);
    const baseTime = Date.now();
    const payload: RecentReposFile = {
      repos: dedupedRepos.map((repo, index) => ({ key: repo.key, url: repo.url, selectedAt: new Date(baseTime - index).toISOString() })),
    };
    const tmpFile = `${RECENT_REPOS_FILE}.${process.pid}.${Date.now()}.tmp`;
    try {
      writeFileSync(tmpFile, JSON.stringify(payload, null, 2), "utf-8");
      renameSync(tmpFile, RECENT_REPOS_FILE);
    } finally {
      rmSync(tmpFile, { force: true });
    }
  });
}
