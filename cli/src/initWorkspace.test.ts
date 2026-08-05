import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { initializeWorkspace } from "./initWorkspace.js";

const dirs: string[] = [];
function tempDir(prefix = "nexuspow-init-test-") {
  const dir = `${tmpdir()}/${prefix}${crypto.randomUUID()}`;
  mkdirSync(dir, { recursive: true });
  dirs.push(dir);
  return dir;
}

async function run(cmd: string[], cwd: string) {
  const proc = Bun.spawn(cmd, { cwd, stdout: "ignore", stderr: "pipe" });
  const code = await proc.exited;
  if (code !== 0) throw new Error(await new Response(proc.stderr).text());
}

async function makeRepoIn(parent: string, name: string): Promise<string> {
  const repo = resolve(parent, name);
  mkdirSync(repo, { recursive: true });
  await run(["git", "init"], repo);
  writeFileSync(resolve(repo, "README.md"), `# ${name}\n`, "utf-8");
  await run(["git", "add", "README.md"], repo);
  await run(["git", "-c", "user.email=test@example.com", "-c", "user.name=Test", "commit", "-m", "init"], repo);
  return repo;
}

async function makeRepo(): Promise<string> {
  const repo = tempDir("nexuspow-repo-");
  await run(["git", "init"], repo);
  writeFileSync(resolve(repo, "README.md"), "# mock\n", "utf-8");
  await run(["git", "add", "README.md"], repo);
  await run(["git", "-c", "user.email=test@example.com", "-c", "user.name=Test", "commit", "-m", "init"], repo);
  return repo;
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("initializeWorkspace", () => {
  test("creates base workspace", async () => {
    const root = tempDir();
    const workspace = resolve(root, "workspace");
    const result = await initializeWorkspace({ workspacePath: workspace, selectedRepos: [], selectedWikis: [] });
    expect(result.errorCount).toBe(0);
    expect(existsSync(resolve(workspace, "AGENTS.md"))).toBe(true);
    expect(existsSync(resolve(workspace, "MEMORY.md"))).toBe(true);
    expect(existsSync(resolve(workspace, "docs", ".gitkeep"))).toBe(true);
    expect(existsSync(resolve(workspace, ".agents", "skills", "nexuspow-brainstorm", "SKILL.md"))).toBe(true);
    expect(existsSync(resolve(workspace, ".claude", "skills", "nexuspow-brainstorm", "SKILL.md"))).toBe(true);
    expect(existsSync(resolve(workspace, "CLAUDE.md"))).toBe(true);
    expect(existsSync(resolve(workspace, ".cursor", "mcp.json"))).toBe(true);
    expect(existsSync(resolve(workspace, ".codex", "config.toml"))).toBe(true);
    expect(existsSync(resolve(workspace, ".opencode", "opencode.json"))).toBe(true);
    expect(existsSync(resolve(workspace, ".mcp.json"))).toBe(true);
    expect(readFileSync(resolve(workspace, "AGENTS.md"), "utf-8")).toContain("## NEXUS Evidence Gate");
    expect(readFileSync(resolve(workspace, "MEMORY.md"), "utf-8")).toContain("## NEXUS Knowledge Service");
    expect(existsSync(resolve(workspace, ".agents", "skills", "nexuspow-deploy", "SKILL.md"))).toBe(false);
  });

  test("renders NEXUS environment values without persisting the API key", async () => {
    const root = tempDir();
    const workspace = resolve(root, "workspace");
    const previous = {
      apiKey: process.env.NEXUS_API_KEY,
      mcpUrl: process.env.NEXUS_MCP_URL,
      projectId: process.env.NEXUS_PROJECT_ID,
      version: process.env.NEXUS_VERSION,
    };
    process.env.NEXUS_API_KEY = "super-secret-key";
    process.env.NEXUS_MCP_URL = "http://127.0.0.1:8080/mcp";
    process.env.NEXUS_PROJECT_ID = "example-service";
    process.env.NEXUS_VERSION = "2026.07";

    try {
      const result = await initializeWorkspace({ workspacePath: workspace, selectedRepos: [], selectedWikis: [] });
      expect(result.errorCount).toBe(0);
      const cursorConfig = readFileSync(resolve(workspace, ".cursor", "mcp.json"), "utf-8");
      const codexConfig = readFileSync(resolve(workspace, ".codex", "config.toml"), "utf-8");
      const opencodeConfig = readFileSync(resolve(workspace, ".opencode", "opencode.json"), "utf-8");
      const claudeMcpConfig = readFileSync(resolve(workspace, ".mcp.json"), "utf-8");
      const memory = readFileSync(resolve(workspace, "MEMORY.md"), "utf-8");
      expect(cursorConfig).toContain("http://127.0.0.1:8080/mcp");
      expect(cursorConfig).toContain("${env:NEXUS_API_KEY}");
      expect(codexConfig).toContain("http://127.0.0.1:8080/mcp");
      expect(opencodeConfig).toContain("http://127.0.0.1:8080/mcp");
      expect(opencodeConfig).toContain('"type": "remote"');
      expect(opencodeConfig).toContain("{env:NEXUS_API_KEY}");
      expect(claudeMcpConfig).toContain("http://127.0.0.1:8080/mcp");
      expect(claudeMcpConfig).toContain('"type": "http"');
      expect(claudeMcpConfig).toContain("${NEXUS_API_KEY}");
      expect(memory).toContain("- Enabled: YES");
      expect(memory).toContain("- Project ID: example-service");
      expect(memory).toContain("- Business version: 2026.07");
      expect(memory).toContain("- Code project ID: example-service");
      expect(memory).toContain("- Indexed commit (NEXUS side): UNKNOWN");
      expect(memory).toContain("- Local repo path(s): TODO");
      expect(`${cursorConfig}${codexConfig}${opencodeConfig}${claudeMcpConfig}${memory}`).not.toContain("super-secret-key");
    } finally {
      if (previous.apiKey === undefined) delete process.env.NEXUS_API_KEY;
      else process.env.NEXUS_API_KEY = previous.apiKey;
      if (previous.mcpUrl === undefined) delete process.env.NEXUS_MCP_URL;
      else process.env.NEXUS_MCP_URL = previous.mcpUrl;
      if (previous.projectId === undefined) delete process.env.NEXUS_PROJECT_ID;
      else process.env.NEXUS_PROJECT_ID = previous.projectId;
      if (previous.version === undefined) delete process.env.NEXUS_VERSION;
      else process.env.NEXUS_VERSION = previous.version;
    }
  });

  test("preserves existing MCP config and appends only the missing Codex section", async () => {
    const root = tempDir();
    const workspace = resolve(root, "workspace");
    mkdirSync(resolve(workspace, ".cursor"), { recursive: true });
    mkdirSync(resolve(workspace, ".codex"), { recursive: true });
    writeFileSync(resolve(workspace, ".cursor", "mcp.json"), "cursor-sentinel", "utf-8");
    writeFileSync(resolve(workspace, ".codex", "config.toml"), "model = \"existing\"\n", "utf-8");
    mkdirSync(resolve(workspace, ".opencode"), { recursive: true });
    writeFileSync(resolve(workspace, ".opencode", "opencode.json"), JSON.stringify({ model: "anthropic/claude-sonnet-4-6" }), "utf-8");
    writeFileSync(resolve(workspace, ".mcp.json"), JSON.stringify({ mcpServers: { other: { type: "stdio", command: "npx" } } }), "utf-8");

    const first = await initializeWorkspace({ workspacePath: workspace, selectedRepos: [], selectedWikis: [] });
    expect(first.errorCount).toBe(0);
    expect(readFileSync(resolve(workspace, ".cursor", "mcp.json"), "utf-8")).toBe("cursor-sentinel");
    const codexAfterFirstInit = readFileSync(resolve(workspace, ".codex", "config.toml"), "utf-8");
    expect(codexAfterFirstInit).toContain("model = \"existing\"");
    expect(codexAfterFirstInit.match(/\[mcp_servers\.nexus\]/g)?.length).toBe(1);

    const opencodeAfterFirstInit = JSON.parse(readFileSync(resolve(workspace, ".opencode", "opencode.json"), "utf-8"));
    expect(opencodeAfterFirstInit.model).toBe("anthropic/claude-sonnet-4-6");
    expect(opencodeAfterFirstInit.mcp.nexus.url).toBe("https://nexus.internal/mcp");
    const claudeAfterFirstInit = JSON.parse(readFileSync(resolve(workspace, ".mcp.json"), "utf-8"));
    expect(claudeAfterFirstInit.mcpServers.other.command).toBe("npx");
    expect(claudeAfterFirstInit.mcpServers.nexus.url).toBe("https://nexus.internal/mcp");

    await initializeWorkspace({ workspacePath: workspace, selectedRepos: [], selectedWikis: [] });
    expect(readFileSync(resolve(workspace, ".cursor", "mcp.json"), "utf-8")).toBe("cursor-sentinel");
    expect(readFileSync(resolve(workspace, ".codex", "config.toml"), "utf-8")).toBe(codexAfterFirstInit);
    expect(readFileSync(resolve(workspace, ".opencode", "opencode.json"), "utf-8")).toBe(JSON.stringify(opencodeAfterFirstInit, null, 2) + "\n");
    expect(readFileSync(resolve(workspace, ".mcp.json"), "utf-8")).toBe(JSON.stringify(claudeAfterFirstInit, null, 2) + "\n");
  });

  test("does not overwrite existing core files", async () => {
    const root = tempDir();
    const workspace = resolve(root, "workspace");
    mkdirSync(workspace, { recursive: true });
    writeFileSync(resolve(workspace, "AGENTS.md"), "sentinel", "utf-8");
    const result = await initializeWorkspace({ workspacePath: workspace, selectedRepos: [], selectedWikis: [] });
    expect(result.errorCount).toBeGreaterThan(0);
    expect(readFileSync(resolve(workspace, "AGENTS.md"), "utf-8")).toBe("sentinel");
  });

  test("clone failure does not roll back workspace or successful clones", async () => {
    const root = tempDir();
    const workspace = resolve(root, "workspace");
    const repo = await makeRepo();
    const result = await initializeWorkspace({
      workspacePath: workspace,
      selectedRepos: [
        { name: "Good", url: repo },
        { name: "Bad", url: resolve(root, "missing-repo") },
      ],
      selectedWikis: [],
    });
    expect(existsSync(resolve(workspace, "AGENTS.md"))).toBe(true);
    expect(existsSync(resolve(workspace, repo.split("/").pop()!))).toBe(true);
    expect(readFileSync(resolve(workspace, "MEMORY.md"), "utf-8")).toContain(`- Local repo path(s): ${repo.split("/").pop()!}, missing-repo`);
    expect(result.errorCount).toBe(1);
  });

  test("documentation repositories clone under documentation directory to avoid docs collision", async () => {
    const root = tempDir();
    const workspace = resolve(root, "workspace");
    const docsRepo = await makeRepoIn(root, "docs");
    const result = await initializeWorkspace({
      workspacePath: workspace,
      selectedRepos: [],
      selectedWikis: [{ name: "Docs", url: docsRepo, type: "docs" }],
    });
    expect(result.errorCount).toBe(0);
    expect(existsSync(resolve(workspace, "docs", ".gitkeep"))).toBe(true);
    expect(existsSync(resolve(workspace, "documentation", "docs", "README.md"))).toBe(true);
    expect(readFileSync(resolve(workspace, "MEMORY.md"), "utf-8")).toContain("Local directory: documentation/docs");
  });
});
