import { describe, expect, test } from "bun:test";
import { catalogItemDir, normalizeCatalog, validateCatalog } from "./catalog.js";

describe("catalog", () => {
  test("validates generic catalog", () => {
    expect(validateCatalog({ repos: [{ name: "API", url: "https://example.com/api.git", type: "service", tags: ["api"] }] })).toBe(true);
    expect(validateCatalog({ repos: [{ name: "Missing URL" }] })).toBe(false);
    expect(validateCatalog({ repos: [{ name: "Bad type", url: "x", type: "bad" }] })).toBe(false);
  });

  test("rejects duplicate explicit ids within a section", () => {
    expect(validateCatalog({
      repos: [
        { id: "same", name: "A", url: "https://example.com/a.git" },
        { id: "same", name: "B", url: "https://example.com/b.git" },
      ],
    })).toBe(false);
    expect(validateCatalog({
      repos: [{ id: "same", name: "A", url: "https://example.com/a.git" }],
      wikis: [{ id: "same", name: "Docs", url: "https://example.com/docs.git" }],
    })).toBe(true);
  });

  test("normalizes legacy repo groups", () => {
    const catalog = normalizeCatalog([
      {
        category: "Platform",
        section: "Core",
        repos: [
          { name: "API", psm: "x.y", type: "HTTP", gitlabUrl: "https://code.example.com/org/api", scm: "org/api" },
          { name: "SDK", type: "SDK", gitlabUrl: "https://code.example.com/org/sdk" },
        ],
      },
    ]);
    expect(catalog?.repos).toHaveLength(2);
    expect(catalog?.repos[0]).toMatchObject({ name: "API", url: "https://code.example.com/org/api", type: "service" });
    expect(catalog?.repos[0].tags).toContain("Platform");
    expect(catalog?.repos[0].tags).toContain("x.y");
    expect(catalog?.repos[1].type).toBe("library");
  });

  test("normalizes legacy wiki arrays", () => {
    const catalog = normalizeCatalog([{ name: "Docs", gitlabUrl: "https://code.example.com/org/wiki" }]);
    expect(catalog?.repos).toEqual([]);
    expect(catalog?.wikis?.[0]).toMatchObject({ name: "Docs", url: "https://code.example.com/org/wiki", type: "docs" });
  });

  test("derives local directory", () => {
    expect(catalogItemDir("https://github.com/example/api.git")).toBe("api");
    expect(catalogItemDir("git@example.com:org/web-app.git")).toBe("web-app");
    expect(catalogItemDir("https://github.com/example/docs/")).toBe("docs");
  });
});
