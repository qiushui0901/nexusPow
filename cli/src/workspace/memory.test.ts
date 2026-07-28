import { describe, expect, test } from "bun:test";
import { renderMemory } from "./memory.js";

const template = `# MEMORY.md

## Repositories

- None selected

## Documentation Repositories

- None selected

## NEXUS Knowledge Service

- Code project ID: {{NEXUS_PROJECT_ID}}
- Indexed commit (NEXUS side): UNKNOWN
- Local repo path(s): {{NEXUS_LOCAL_REPO_PATHS}}

## Other
`;

describe("memory", () => {
  test("renders repositories and documentation repositories", () => {
    const output = renderMemory(
      template,
      [{ name: "API", url: "https://github.com/example/api.git", type: "service" }],
      [{ name: "Docs", url: "https://github.com/example/docs.git", type: "docs" }],
    );
    expect(output).toContain("- API");
    expect(output).toContain("Repo URL: https://github.com/example/api.git");
    expect(output).toContain("Local directory: api");
    expect(output).toContain("- Local repo path(s): api");
    expect(output).not.toContain("{{NEXUS_LOCAL_REPO_PATHS}}");
    expect(output).toContain("- Docs");
    expect(output).not.toContain("PSM");
    expect(output).not.toContain("Goofy");
  });
});
