import { existsSync, mkdirSync, readdirSync, statSync, copyFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function packageRoot(): string {
  return resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
}

export function assetsRoot(): string {
  return resolve(packageRoot(), "assets");
}

export function assetPath(...segments: string[]): string {
  return resolve(assetsRoot(), ...segments);
}

export function ensureDir(path: string): void {
  mkdirSync(path, { recursive: true });
}

export function ensureFileMissing(path: string): void {
  if (existsSync(path)) {
    throw new Error(`${path} already exists; refusing to overwrite`);
  }
}

export function copyFileNoOverwrite(src: string, dest: string): void {
  if (!existsSync(src)) throw new Error(`Missing asset: ${src}`);
  ensureFileMissing(dest);
  ensureDir(dirname(dest));
  copyFileSync(src, dest);
}

export function copyDirNoOverwrite(src: string, dest: string): void {
  if (!existsSync(src)) throw new Error(`Missing asset directory: ${src}`);
  const stat = statSync(src);
  if (!stat.isDirectory()) throw new Error(`Asset is not a directory: ${src}`);
  ensureDir(dest);
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const srcPath = resolve(src, entry.name);
    const destPath = resolve(dest, entry.name);
    if (entry.isDirectory()) copyDirNoOverwrite(srcPath, destPath);
    else if (entry.isFile()) copyFileNoOverwrite(srcPath, destPath);
  }
}

export function ensureGitkeep(dir: string): void {
  ensureDir(dir);
  const gitkeep = resolve(dir, ".gitkeep");
  if (!existsSync(gitkeep)) writeFileSync(gitkeep, "", "utf-8");
}

export function validateRuntimeAssets(): void {
  const required = [
    assetPath("templates", "AGENTS.md"),
    assetPath("templates", "MEMORY.md"),
    assetPath("templates", "cursor-mcp.json"),
    assetPath("templates", "codex-mcp.toml"),
    assetPath("templates", "opencode.json"),
    assetPath("templates", "claude-mcp.json"),
    assetPath("skills"),
    assetPath("examples", "catalog.json"),
  ];
  for (const item of required) {
    if (!existsSync(item)) throw new Error(`Missing runtime asset: ${item}`);
  }
  const skillDirs = readdirSync(assetPath("skills"), { withFileTypes: true }).filter((entry) => entry.isDirectory());
  if (skillDirs.length === 0) throw new Error(`No runtime skills found in ${assetPath("skills")}`);
  for (const skill of skillDirs) {
    const skillFile = assetPath("skills", skill.name, "SKILL.md");
    if (!existsSync(skillFile)) throw new Error(`Missing runtime skill: ${skillFile}`);
  }
}
