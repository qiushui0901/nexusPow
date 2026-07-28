import { catalogItemDir, type CatalogItem } from "../data/catalog.js";
import { nexusMcpUrl } from "./nexus.js";

export function renderCatalogItems(items: CatalogItem[], label: "Repository" | "Documentation"): string {
  if (items.length === 0) return "- None selected";
  return items.map((item) => [
    `- ${item.name}`,
    `  - Type: ${item.type ?? (label === "Documentation" ? "docs" : "repo")}`,
    `  - Repo URL: ${item.url}`,
    `  - Local directory: ${label === "Documentation" ? `documentation/${catalogItemDir(item.url)}` : catalogItemDir(item.url)}`,
    `  - Purpose:`,
  ].join("\n")).join("\n");
}

export function renderMemory(template: string, repos: CatalogItem[], wikis: CatalogItem[]): string {
  const projectId = process.env.NEXUS_PROJECT_ID?.trim() || "TODO";
  const version = process.env.NEXUS_VERSION?.trim() || "TODO";
  const mcpUrl = nexusMcpUrl();
  const enabled = process.env.NEXUS_API_KEY?.trim() ? "YES" : "UNKNOWN";
  const localRepoPaths = repos.length > 0
    ? repos.map((repo) => catalogItemDir(repo.url)).join(", ")
    : "TODO";

  return template
    .replaceAll("{{NEXUS_ENABLED}}", enabled)
    .replaceAll("{{NEXUS_MCP_URL}}", mcpUrl)
    .replaceAll("{{NEXUS_PROJECT_ID}}", projectId)
    .replaceAll("{{NEXUS_VERSION}}", version)
    .replaceAll("{{NEXUS_LOCAL_REPO_PATHS}}", localRepoPaths)
    .replace(
      /^## Repositories\n[\s\S]*?(?=\n## |\n*$)/m,
      `## Repositories\n\n${renderCatalogItems(repos, "Repository")}\n`,
    )
    .replace(
      /^## Documentation Repositories\n[\s\S]*?(?=\n## |\n*$)/m,
      `## Documentation Repositories\n\n${renderCatalogItems(wikis, "Documentation")}\n`,
    );
}
