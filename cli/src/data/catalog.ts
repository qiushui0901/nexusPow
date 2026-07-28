export type CatalogItemType = "service" | "frontend" | "library" | "docs" | "other";

export interface CatalogItem {
  id?: string;
  name: string;
  url: string;
  type?: CatalogItemType;
  description?: string;
  tags?: string[];
}

export interface NexuspowCatalog {
  repos: CatalogItem[];
  wikis?: CatalogItem[];
}

const VALID_TYPES = new Set<CatalogItemType>(["service", "frontend", "library", "docs", "other"]);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeType(value: unknown, fallback: CatalogItemType): CatalogItemType {
  if (typeof value !== "string") return fallback;
  const normalized = value.toLowerCase();
  if (normalized === "frontend") return "frontend";
  if (normalized === "sdk" || normalized === "library") return "library";
  if (normalized === "docs" || normalized === "wiki") return "docs";
  if (normalized === "rpc" || normalized === "http" || normalized === "service") return "service";
  if (VALID_TYPES.has(normalized as CatalogItemType)) return normalized as CatalogItemType;
  return "other";
}

function stringProp(value: Record<string, unknown>, key: string): string | undefined {
  const prop = value[key];
  return typeof prop === "string" && prop.trim() ? prop.trim() : undefined;
}

function normalizeLegacyRepo(value: unknown, group?: Record<string, unknown>): CatalogItem | null {
  if (!isObject(value)) return null;
  const name = stringProp(value, "name");
  const url = stringProp(value, "gitlabUrl") ?? stringProp(value, "url");
  if (!name || !url) return null;

  const tags = [
    stringProp(group ?? {}, "category"),
    stringProp(group ?? {}, "section"),
    stringProp(value, "psm"),
    stringProp(value, "scm"),
    stringProp(value, "type"),
  ].filter((tag): tag is string => Boolean(tag) && tag !== "-");
  const descriptionParts = [
    stringProp(group ?? {}, "category"),
    stringProp(group ?? {}, "section"),
    stringProp(value, "psm") ? `PSM: ${stringProp(value, "psm")}` : undefined,
    stringProp(value, "scm") ? `SCM: ${stringProp(value, "scm")}` : undefined,
  ].filter(Boolean);

  return {
    ...(stringProp(value, "id") ? { id: stringProp(value, "id") } : {}),
    name,
    url,
    type: normalizeType(value.type, "service"),
    ...(descriptionParts.length ? { description: descriptionParts.join(" · ") } : {}),
    ...(tags.length ? { tags: Array.from(new Set(tags)) } : {}),
  };
}

function normalizeLegacyWiki(value: unknown): CatalogItem | null {
  if (!isObject(value)) return null;
  const name = stringProp(value, "name");
  const url = stringProp(value, "gitlabUrl") ?? stringProp(value, "url");
  if (!name || !url) return null;
  return {
    ...(stringProp(value, "id") ? { id: stringProp(value, "id") } : {}),
    name,
    url,
    type: "docs",
    tags: ["docs"],
  };
}

export function normalizeCatalog(data: unknown): NexuspowCatalog | null {
  if (validateCatalog(data)) return data;
  if (!Array.isArray(data)) return null;

  if (data.some((item) => isObject(item) && Array.isArray(item.repos))) {
    const repos = data.flatMap((group) => {
      if (!isObject(group) || !Array.isArray(group.repos)) return [];
      return group.repos.map((repo) => normalizeLegacyRepo(repo, group)).filter((repo): repo is CatalogItem => Boolean(repo));
    });
    return repos.length ? { repos } : null;
  }

  const wikis = data.map(normalizeLegacyWiki).filter((wiki): wiki is CatalogItem => Boolean(wiki));
  return wikis.length ? { repos: [], wikis } : null;
}

export function validateCatalogItem(value: unknown): value is CatalogItem {
  if (!isObject(value)) return false;
  if (value.id !== undefined && (typeof value.id !== "string" || value.id.trim() === "")) return false;
  if (typeof value.name !== "string" || value.name.trim() === "") return false;
  if (typeof value.url !== "string" || value.url.trim() === "") return false;
  if (value.type !== undefined && (typeof value.type !== "string" || !VALID_TYPES.has(value.type as CatalogItemType))) return false;
  if (value.description !== undefined && typeof value.description !== "string") return false;
  if (value.tags !== undefined) {
    if (!Array.isArray(value.tags)) return false;
    if (!value.tags.every((tag) => typeof tag === "string")) return false;
  }
  return true;
}

function duplicateExplicitId(items: CatalogItem[]): string | null {
  const seen = new Set<string>();
  for (const item of items) {
    if (!item.id) continue;
    if (seen.has(item.id)) return item.id;
    seen.add(item.id);
  }
  return null;
}

export function validateCatalog(data: unknown): data is NexuspowCatalog {
  if (!isObject(data)) return false;
  if (!Array.isArray(data.repos)) return false;
  if (!data.repos.every(validateCatalogItem)) return false;
  if (duplicateExplicitId(data.repos)) return false;
  if (data.wikis !== undefined) {
    if (!Array.isArray(data.wikis)) return false;
    if (!data.wikis.every(validateCatalogItem)) return false;
    if (duplicateExplicitId(data.wikis)) return false;
  }
  return true;
}

export function catalogItemKey(item: CatalogItem): string {
  return item.id ?? item.url;
}

export function catalogItemDir(url: string): string {
  const withoutTrailingSlash = url.replace(/\/+$/, "");
  const last = withoutTrailingSlash.split("/").pop() || "repo";
  return last.replace(/\.git$/i, "") || "repo";
}

export function catalogItemSearchText(item: CatalogItem): string {
  return [item.name, item.url, item.type, item.description, ...(item.tags ?? [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function validationMessage(data: unknown): string {
  const normalized = normalizeCatalog(data);
  if (normalized && !validateCatalog(normalized)) return validationMessage(normalized);
  if (!isObject(data)) return Array.isArray(data) ? "legacy catalog could not be converted" : "catalog must be an object";
  if (!Array.isArray(data.repos)) return "catalog.repos must be an array";
  const invalidRepoIndex = data.repos.findIndex((item) => !validateCatalogItem(item));
  if (invalidRepoIndex >= 0) return `catalog.repos[${invalidRepoIndex}] must include non-empty name and url`;
  const duplicateRepoId = duplicateExplicitId(data.repos as CatalogItem[]);
  if (duplicateRepoId) return `catalog.repos contains duplicate id: ${duplicateRepoId}`;
  if (data.wikis !== undefined) {
    if (!Array.isArray(data.wikis)) return "catalog.wikis must be an array when provided";
    const invalidWikiIndex = data.wikis.findIndex((item) => !validateCatalogItem(item));
    if (invalidWikiIndex >= 0) return `catalog.wikis[${invalidWikiIndex}] must include non-empty name and url`;
    const duplicateWikiId = duplicateExplicitId(data.wikis as CatalogItem[]);
    if (duplicateWikiId) return `catalog.wikis contains duplicate id: ${duplicateWikiId}`;
  }
  return "catalog is invalid";
}
