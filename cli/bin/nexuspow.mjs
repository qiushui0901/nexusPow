#!/usr/bin/env node

import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const entryPoint = resolve(__dirname, "..", "src", "index.tsx");

function getBunPath() {
  const candidates = [];
  if (process.env.HOME) {
    candidates.push(resolve(process.env.HOME, ".bun", "bin", "bun"));
  }

  for (const candidate of candidates) {
    try {
      execFileSync(candidate, ["--version"], { stdio: "ignore" });
      return candidate;
    } catch {}
  }

  try {
    return execFileSync("which", ["bun"], { encoding: "utf-8" }).trim();
  } catch {
    return null;
  }
}

function printMissingBun() {
  console.error("nexuspow requires Bun to run.");
  console.error("Install Bun from https://bun.sh and retry.");
}

async function main() {
  const bunPath = getBunPath();
  if (!bunPath) {
    printMissingBun();
    process.exit(1);
  }

  const isHeadlessInit = process.argv[2] === "init";
  const child = spawn(bunPath, ["run", entryPoint, ...process.argv.slice(2)], {
    stdio: "inherit",
    env: isHeadlessInit ? process.env : { ...process.env },
  });

  child.on("close", (code) => {
    process.exit(code ?? 0);
  });

  child.on("error", (err) => {
    console.error("Failed to start nexuspow:", err.message);
    process.exit(1);
  });
}

main();
