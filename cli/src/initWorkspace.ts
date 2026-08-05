import { appendFileSync, existsSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { catalogItemDir, type CatalogItem } from "./data/catalog.js";
import { assetPath, copyDirNoOverwrite, copyFileNoOverwrite, ensureDir, ensureFileMissing, ensureGitkeep, validateRuntimeAssets } from "./workspace/assets.js";
import { renderMemory } from "./workspace/memory.js";
import { assertNoCloneDestinationConflicts, buildCloneTargets, cloneDestinationExists, cloneRepository, cloneTaskName } from "./workspace/clone.js";
import { escapeJsonString, escapeTomlBasicString, nexusMcpUrl } from "./workspace/nexus.js";

export interface TaskStatus {
  name: string;
  status: "pending" | "running" | "done" | "error";
  message?: string;
  progress?: number;
}

export interface InitWorkspaceOptions {
  workspacePath: string;
  selectedRepos: CatalogItem[];
  selectedWikis: CatalogItem[];
}

export interface InitWorkspaceResult {
  tasks: TaskStatus[];
  errorCount: number;
}

type TaskUpdateHandler = (index: number, task: TaskStatus) => void;

function renderNexusTemplate(templateName: string): string {
  const rawUrl = nexusMcpUrl();
  const renderedUrl = templateName.endsWith(".json")
    ? escapeJsonString(rawUrl)
    : escapeTomlBasicString(rawUrl);
  return readFileSync(assetPath("templates", templateName), "utf-8")
    .replaceAll("NEXUS_MCP_URL_PLACEHOLDER", renderedUrl);
}

function writeCursorMcpConfig(workspacePath: string): string | undefined {
  const dest = resolve(workspacePath, ".cursor", "mcp.json");
  if (existsSync(dest)) return "already exists; merge NEXUS manually if needed";
  writeFileSync(dest, renderNexusTemplate("cursor-mcp.json"), "utf-8");
}

function writeCodexMcpConfig(workspacePath: string): string | undefined {
  const dest = resolve(workspacePath, ".codex", "config.toml");
  const nexusConfig = renderNexusTemplate("codex-mcp.toml").trimEnd();
  if (!existsSync(dest)) {
    writeFileSync(dest, `${nexusConfig}\n`, "utf-8");
    return;
  }

  const existing = readFileSync(dest, "utf-8");
  if (/^\[mcp_servers\.nexus\]\s*$/m.test(existing)) return "already configured";
  const separator = existing.length === 0 || existing.endsWith("\n\n")
    ? ""
    : existing.endsWith("\n") ? "\n" : "\n\n";
  appendFileSync(dest, `${separator}${nexusConfig}\n`, "utf-8");
  return "appended without overwriting existing config";
}

function writeOpenCodeMcpConfig(workspacePath: string): string | undefined {
  const dest = resolve(workspacePath, ".opencode", "opencode.json");
  const nexusConfig = renderNexusTemplate("opencode.json");
  if (!existsSync(dest)) {
    writeFileSync(dest, `${nexusConfig}\n`, "utf-8");
    return;
  }
  return mergeNexusSection(dest, "mcp", nexusConfig);
}

function writeClaudeMcpConfig(workspacePath: string): string | undefined {
  const dest = resolve(workspacePath, ".mcp.json");
  const nexusConfig = renderNexusTemplate("claude-mcp.json");
  if (!existsSync(dest)) {
    writeFileSync(dest, `${nexusConfig}\n`, "utf-8");
    return;
  }
  return mergeNexusSection(dest, "mcpServers", nexusConfig);
}

function mergeNexusSection(dest: string, topKey: string, rendered: string): string {
  let existing: unknown;
  try {
    existing = JSON.parse(readFileSync(dest, "utf-8"));
  } catch {
    return "already exists; merge NEXUS manually (existing config is not valid JSON)";
  }
  if (existing === null || typeof existing !== "object" || Array.isArray(existing)) {
    return "already exists; merge NEXUS manually";
  }
  const root = existing as Record<string, unknown>;
  const top = root[topKey];
  if (top !== null && typeof top === "object" && !Array.isArray(top)
      && (top as Record<string, unknown>).nexus !== undefined) {
    return "already configured";
  }
  mergeDeep(root, JSON.parse(rendered) as Record<string, unknown>);
  writeFileSync(dest, `${JSON.stringify(root, null, 2)}\n`, "utf-8");
  return "merged without overwriting existing config";
}

function mergeDeep(target: Record<string, unknown>, source: Record<string, unknown>): void {
  for (const [key, value] of Object.entries(source)) {
    const current = target[key];
    if (value !== null && typeof value === "object" && !Array.isArray(value)
        && current !== null && typeof current === "object" && !Array.isArray(current)) {
      mergeDeep(current as Record<string, unknown>, value as Record<string, unknown>);
    } else {
      target[key] = value;
    }
  }
}

export function buildWorkspaceTasks(selectedRepos: CatalogItem[], selectedWikis: CatalogItem[]): TaskStatus[] {
  const tasks: TaskStatus[] = [
    { name: "Validate runtime assets", status: "pending" },
    { name: "Create workspace directory", status: "pending" },
    { name: "Copy AGENTS.md", status: "pending" },
    { name: "Copy MEMORY.md", status: "pending" },
    { name: "Create docs/.gitkeep", status: "pending" },
    { name: "Copy bundled workflow skills", status: "pending" },
    { name: "Copy Claude workflow skills", status: "pending" },
    { name: "Ensure .cursor directory", status: "pending" },
    { name: "Copy Cursor MCP config", status: "pending" },
    { name: "Ensure .codex directory", status: "pending" },
    { name: "Write Codex MCP config", status: "pending" },
    { name: "Ensure .opencode directory", status: "pending" },
    { name: "Write OpenCode MCP config", status: "pending" },
    { name: "Write Claude Code MCP config", status: "pending" },
    { name: "Create CLAUDE.md symlink", status: "pending" },
  ];
  for (const target of buildCloneTargets(selectedRepos)) tasks.push({ name: cloneTaskName(target), status: "pending" });
  for (const target of buildCloneTargets(selectedWikis, "documentation")) tasks.push({ name: cloneTaskName(target, "Clone docs"), status: "pending" });
  return tasks;
}

function failRemaining(tasks: TaskStatus[], start: number, reason: string, onTaskUpdate?: TaskUpdateHandler): void {
  for (let i = start; i < tasks.length; i++) {
    if (tasks[i].status === "pending") {
      tasks[i] = { ...tasks[i], status: "error", message: reason };
      onTaskUpdate?.(i, tasks[i]);
    }
  }
}

export async function initializeWorkspace(options: InitWorkspaceOptions, onTaskUpdate?: TaskUpdateHandler): Promise<InitWorkspaceResult> {
  const { workspacePath, selectedRepos, selectedWikis } = options;
  const repoTargets = buildCloneTargets(selectedRepos);
  const wikiTargets = buildCloneTargets(selectedWikis, "documentation");
  const tasks = buildWorkspaceTasks(selectedRepos, selectedWikis);
  assertNoCloneDestinationConflicts(workspacePath, repoTargets);
  assertNoCloneDestinationConflicts(workspacePath, wikiTargets);

  const updateTask = (index: number, update: Partial<TaskStatus>) => {
    tasks[index] = { ...tasks[index], ...update };
    onTaskUpdate?.(index, tasks[index]);
  };

  let taskIdx = 0;
  const runTask = (fn: () => string | undefined | void) => {
    const idx = taskIdx;
    updateTask(idx, { status: "running" });
    try {
      const message = fn();
      updateTask(idx, { status: "done", ...(message ? { message } : {}) });
    } catch (err: any) {
      updateTask(idx, { status: "error", message: err?.message || String(err) });
      failRemaining(tasks, idx + 1, "skipped after previous error", onTaskUpdate);
      throw err;
    } finally {
      taskIdx++;
    }
  };

  try {
    runTask(() => validateRuntimeAssets());
    runTask(() => ensureDir(workspacePath));
    runTask(() => copyFileNoOverwrite(assetPath("templates", "AGENTS.md"), resolve(workspacePath, "AGENTS.md")));
    runTask(() => {
      const dest = resolve(workspacePath, "MEMORY.md");
      ensureFileMissing(dest);
      const template = readFileSync(assetPath("templates", "MEMORY.md"), "utf-8");
      writeFileSync(dest, renderMemory(template, selectedRepos, selectedWikis), "utf-8");
    });
    runTask(() => ensureGitkeep(resolve(workspacePath, "docs")));
    runTask(() => copyDirNoOverwrite(assetPath("skills"), resolve(workspacePath, ".agents", "skills")));
    runTask(() => copyDirNoOverwrite(assetPath("skills"), resolve(workspacePath, ".claude", "skills")));
    runTask(() => ensureDir(resolve(workspacePath, ".cursor")));
    runTask(() => writeCursorMcpConfig(workspacePath));
    runTask(() => ensureDir(resolve(workspacePath, ".codex")));
    runTask(() => writeCodexMcpConfig(workspacePath));
    runTask(() => ensureDir(resolve(workspacePath, ".opencode")));
    runTask(() => writeOpenCodeMcpConfig(workspacePath));
    runTask(() => writeClaudeMcpConfig(workspacePath));
    runTask(() => {
      const dest = resolve(workspacePath, "CLAUDE.md");
      if (existsSync(dest)) throw new Error(`${dest} already exists; refusing to overwrite`);
      symlinkSync("AGENTS.md", dest);
    });
  } catch {
    return { tasks, errorCount: tasks.filter((task) => task.status === "error").length };
  }

  const runCloneTargets = async (targets: typeof repoTargets) => {
    const cloneTasks = targets.map((target, offset) => {
      const idx = taskIdx + offset;
      return (async () => {
        updateTask(idx, { status: "running" });
        try {
          if (cloneDestinationExists(workspacePath, target)) {
            updateTask(idx, { status: "done", message: "already exists" });
            return;
          }
          const cloneDir = target.baseDir ? resolve(workspacePath, target.baseDir) : workspacePath;
          ensureDir(cloneDir);
          await cloneRepository(target.url, cloneDir, (pct, label) => updateTask(idx, { progress: pct, message: label }));
          updateTask(idx, { status: "done", progress: 100, message: target.baseDir ? `${target.baseDir}/${catalogItemDir(target.url)}` : catalogItemDir(target.url) });
        } catch (err: any) {
          updateTask(idx, { status: "error", message: (err?.message || String(err)).slice(0, 120) });
        }
      })();
    });
    await Promise.allSettled(cloneTasks);
    taskIdx += targets.length;
  };

  await runCloneTargets(repoTargets);
  await runCloneTargets(wikiTargets);

  return { tasks, errorCount: tasks.filter((task) => task.status === "error").length };
}
