#!/usr/bin/env bun

import { createCliRenderer } from "@opentui/core";
import { createRoot } from "@opentui/react";
import React from "react";
import { App, type AppProps } from "./App.js";
import { initializeWorkspace } from "./initWorkspace.js";
import { basename, dirname, resolve } from "node:path";
import { homedir } from "node:os";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { loadCatalog } from "./data/loadCatalog.js";

function detectWorkspace(): AppProps["workspace"] {
  const cwd = process.cwd();
  const home = homedir();
  const workspacesRoot = resolve(home, "workspaces");
  const normalizedCwd = resolve(cwd);
  const normalizedRoot = resolve(workspacesRoot);

  if (normalizedCwd === normalizedRoot) {
    return { autoDetected: false, defaultName: "", baseDir: normalizedRoot };
  }

  const parent = resolve(cwd, "..");
  if (resolve(parent) === normalizedRoot) {
    const dirName = basename(normalizedCwd) || "workspace";
    return {
      autoDetected: true,
      defaultName: dirName,
      baseDir: normalizedRoot,
      resolvedPath: normalizedCwd,
    };
  }

  return { autoDetected: false, defaultName: "", baseDir: normalizedCwd };
}

function getVersion(): string {
  try {
    const pkgPath = resolve(dirname(fileURLToPath(import.meta.url)), "..", "package.json");
    const pkg = JSON.parse(readFileSync(pkgPath, "utf-8"));
    return pkg.version ?? "";
  } catch {
    return "";
  }
}

function printInitUsage(): void {
  console.log("Usage: nexuspow init <workspace_path>");
}

async function runHeadlessInit(args: string[]): Promise<void> {
  const workspaceArg = args[1];
  if (!workspaceArg || workspaceArg === "-h" || workspaceArg === "--help") {
    printInitUsage();
    process.exit(workspaceArg ? 0 : 1);
  }

  const workspacePath = resolve(workspaceArg);
  console.log(`Initializing workspace at: ${workspacePath}`);
  const result = await initializeWorkspace(
    {
      workspacePath,
      selectedRepos: [],
      selectedWikis: [],
    },
    (_index, task) => {
      if (task.status !== "done" && task.status !== "error") return;
      const icon = task.status === "done" ? "OK" : "ERROR";
      const suffix = task.message ? ` - ${task.message}` : "";
      console.log(`[${icon}] ${task.name}${suffix}`);
    },
  );

  if (result.errorCount > 0) {
    console.error(`Workspace initialized with ${result.errorCount} error(s).`);
    process.exit(1);
  }

  console.log(`Workspace initialized at: ${workspacePath}`);
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === "init") {
    await runHeadlessInit(args);
    return;
  }

  const workspace = detectWorkspace();
  const version = getVersion();
  const loadedCatalog = loadCatalog();
  if (loadedCatalog.warning) {
    console.error(`Catalog warning: ${loadedCatalog.warning}`);
    console.error(`Using example catalog: ${loadedCatalog.path}`);
  }

  const renderer = await createCliRenderer({ exitOnCtrlC: true });
  createRoot(renderer).render(
    <App
      workspace={workspace}
      version={version}
      catalog={loadedCatalog.catalog}
      catalogSource={loadedCatalog.source}
      catalogPath={loadedCatalog.path}
      catalogWarning={loadedCatalog.warning}
    />,
  );
}

main().catch((err) => {
  console.error("nexuspow failed:", err?.message || err);
  process.exit(1);
});
