import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeCatalog, validateCatalog, validationMessage, type NexuspowCatalog } from "./catalog.js";

export type CatalogSource = "project" | "user" | "example";

export interface LoadedCatalog {
  catalog: NexuspowCatalog;
  source: CatalogSource;
  path: string;
  warning?: string;
}

export class CatalogLoadError extends Error {
  constructor(
    message: string,
    public readonly path: string,
    public readonly source: CatalogSource,
  ) {
    super(message);
    this.name = "CatalogLoadError";
  }
}

export interface LoadCatalogOptions {
  cwd?: string;
  homeDir?: string;
  allowUserFallback?: boolean;
}

function packageRoot(): string {
  return resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
}

export function projectCatalogPath(cwd = process.cwd()): string {
  return resolve(cwd, "nexuspow.config.json");
}

export function userCatalogPath(homeDir = homedir()): string {
  return resolve(homeDir, ".config", "nexuspow", "catalog.json");
}

export function exampleCatalogPath(): string {
  return resolve(packageRoot(), "assets", "examples", "catalog.json");
}

function readJson(path: string, source: CatalogSource): unknown {
  try {
    return JSON.parse(readFileSync(path, "utf-8"));
  } catch (err: any) {
    throw new CatalogLoadError(`Failed to read ${path}: ${err?.message || String(err)}`, path, source);
  }
}

function parseCatalog(path: string, source: CatalogSource): NexuspowCatalog {
  const data = readJson(path, source);
  const catalog = normalizeCatalog(data);
  if (!catalog || !validateCatalog(catalog)) {
    throw new CatalogLoadError(`Invalid catalog at ${path}: ${validationMessage(data)}`, path, source);
  }
  return catalog;
}

export function loadCatalog(options: LoadCatalogOptions = {}): LoadedCatalog {
  const cwd = options.cwd ?? process.cwd();
  const home = options.homeDir ?? homedir();
  const projectPath = projectCatalogPath(cwd);
  if (existsSync(projectPath)) {
    return { catalog: parseCatalog(projectPath, "project"), source: "project", path: projectPath };
  }

  const userPath = userCatalogPath(home);
  if (existsSync(userPath)) {
    try {
      return { catalog: parseCatalog(userPath, "user"), source: "user", path: userPath };
    } catch (err) {
      if (options.allowUserFallback === false) throw err;
      const examplePath = exampleCatalogPath();
      return {
        catalog: parseCatalog(examplePath, "example"),
        source: "example",
        path: examplePath,
        warning: err instanceof Error ? err.message : String(err),
      };
    }
  }

  const examplePath = exampleCatalogPath();
  return { catalog: parseCatalog(examplePath, "example"), source: "example", path: examplePath };
}
