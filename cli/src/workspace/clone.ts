import { existsSync } from "node:fs";
import { isAbsolute, relative, resolve } from "node:path";
import { catalogItemDir, type CatalogItem } from "../data/catalog.js";

export interface CloneTarget {
  url: string;
  items: CatalogItem[];
  baseDir?: string;
}

export function buildCloneTargets(items: CatalogItem[], baseDir?: string): CloneTarget[] {
  const byUrl = new Map<string, CloneTarget>();
  for (const item of items) {
    const target = byUrl.get(item.url);
    if (target) target.items.push(item);
    else byUrl.set(item.url, { url: item.url, items: [item], baseDir });
  }
  return Array.from(byUrl.values());
}

export function assertNoCloneDestinationConflicts(workspacePath: string, targets: CloneTarget[]): void {
  const byDestination = new Map<string, CloneTarget>();
  for (const target of targets) {
    const destination = cloneDestination(workspacePath, target);
    const existing = byDestination.get(destination);
    if (existing && existing.url !== target.url) {
      throw new Error(`Clone destination conflict: ${existing.url} and ${target.url} both resolve to ${destination}`);
    }
    byDestination.set(destination, target);
  }
}

export function cloneTaskName(target: CloneTarget, prefix = "Clone"): string {
  if (target.items.length === 1) return `${prefix} ${target.items[0].name}`;
  return `${prefix} ${catalogItemDir(target.url)} (${target.items.length} selected entries)`;
}

export async function cloneRepository(
  url: string,
  targetDir: string,
  onProgress: (pct: number, label: string) => void,
): Promise<void> {
  const proc = Bun.spawn(["git", "clone", "--progress", url], {
    cwd: targetDir,
    stdout: "ignore",
    stderr: "pipe",
  });
  const reader = proc.stderr.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let stderrAll = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    stderrAll += chunk;
    buf += chunk;
    const parts = buf.split(/[\r\n]/);
    buf = parts.pop() ?? "";
    for (const line of parts) {
      const m = line.match(/(\w[\w\s]*):\s+(\d+)%\s+\((\d+)\/(\d+)\)/);
      if (m) onProgress(parseInt(m[2], 10), `${m[1].trim()} ${m[2]}%`);
    }
  }
  const exitCode = await proc.exited;
  if (exitCode !== 0) {
    const errorLine = stderrAll
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("Cloning into") && !line.match(/^\w[\w\s]*:\s+\d+%/))
      .pop() ?? `exit code ${exitCode}`;
    throw new Error(errorLine);
  }
}

function assertInsideWorkspace(workspacePath: string, destination: string): void {
  const normalizedWorkspace = resolve(workspacePath);
  const rel = relative(normalizedWorkspace, destination);
  if (rel === "" || (!rel.startsWith("..") && !isAbsolute(rel))) return;
  throw new Error(`Clone destination escapes workspace: ${destination}`);
}

export function cloneDestination(workspacePath: string, target: CloneTarget): string {
  const destination = resolve(workspacePath, target.baseDir ?? "", catalogItemDir(target.url));
  assertInsideWorkspace(workspacePath, destination);
  return destination;
}

export function cloneDestinationExists(workspacePath: string, target: CloneTarget): boolean {
  return existsSync(cloneDestination(workspacePath, target));
}
