import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { CatalogLoadError, loadCatalog } from "./loadCatalog.js";

const dirs: string[] = [];
function tempDir() {
  const dir = mkdtempSync(`${tmpdir()}/nexuspow-catalog-test-`);
  dirs.push(dir);
  return dir;
}
function writeJson(path: string, data: unknown) {
  writeFileSync(path, JSON.stringify(data), "utf-8");
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("loadCatalog", () => {
  test("project config wins over user config", () => {
    const cwd = tempDir();
    const home = tempDir();
    mkdirSync(resolve(home, ".config", "nexuspow"), { recursive: true });
    writeJson(resolve(cwd, "nexuspow.config.json"), { repos: [{ name: "Project", url: "https://example.com/project.git" }] });
    writeJson(resolve(home, ".config", "nexuspow", "catalog.json"), { repos: [{ name: "User", url: "https://example.com/user.git" }] });
    const loaded = loadCatalog({ cwd, homeDir: home });
    expect(loaded.source).toBe("project");
    expect(loaded.catalog.repos[0].name).toBe("Project");
  });

  test("invalid project config fails", () => {
    const cwd = tempDir();
    const home = tempDir();
    writeJson(resolve(cwd, "nexuspow.config.json"), { repos: [{ name: "Broken" }] });
    expect(() => loadCatalog({ cwd, homeDir: home })).toThrow(CatalogLoadError);
  });

  test("legacy project repos are converted", () => {
    const cwd = tempDir();
    const home = tempDir();
    writeJson(resolve(cwd, "nexuspow.config.json"), [
      {
        category: "Platform",
        section: "Core",
        repos: [{ name: "API", type: "RPC", gitlabUrl: "https://code.example.com/org/api", psm: "x.y" }],
      },
    ]);
    const loaded = loadCatalog({ cwd, homeDir: home });
    expect(loaded.catalog.repos[0]).toMatchObject({ name: "API", url: "https://code.example.com/org/api", type: "service" });
  });

  test("invalid user config falls back to example", () => {
    const cwd = tempDir();
    const home = tempDir();
    mkdirSync(resolve(home, ".config", "nexuspow"), { recursive: true });
    writeJson(resolve(home, ".config", "nexuspow", "catalog.json"), { repos: [{ name: "Broken" }] });
    const loaded = loadCatalog({ cwd, homeDir: home });
    expect(loaded.source).toBe("example");
    expect(loaded.warning).toBeTruthy();
  });

  test("no config uses example", () => {
    const loaded = loadCatalog({ cwd: tempDir(), homeDir: tempDir() });
    expect(loaded.source).toBe("example");
    expect(loaded.catalog.repos.length).toBeGreaterThan(0);
  });
});
