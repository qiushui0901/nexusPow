import { describe, expect, test } from "bun:test";
import { assertNoCloneDestinationConflicts, buildCloneTargets, cloneDestination } from "./clone.js";

describe("clone target planning", () => {
  test("deduplicates repeated urls", () => {
    const targets = buildCloneTargets([
      { name: "A", url: "https://example.com/shared.git" },
      { name: "B", url: "https://example.com/shared.git" },
      { name: "C", url: "https://example.com/c.git" },
    ]);
    expect(targets).toHaveLength(2);
    expect(targets.find((target) => target.url.endsWith("shared.git"))?.items).toHaveLength(2);
  });

  test("detects different urls with the same destination", () => {
    const targets = buildCloneTargets([
      { name: "A", url: "https://example.com/org-a/api.git" },
      { name: "B", url: "https://example.com/org-b/api.git" },
    ]);
    expect(() => assertNoCloneDestinationConflicts("/tmp/workspace", targets)).toThrow("Clone destination conflict");
  });

  test("allows same repo name under different base directories", () => {
    const repoTargets = buildCloneTargets([{ name: "A", url: "https://example.com/org-a/docs.git" }]);
    const wikiTargets = buildCloneTargets([{ name: "Docs", url: "https://example.com/org-b/docs.git" }], "documentation");
    expect(() => assertNoCloneDestinationConflicts("/tmp/workspace", repoTargets)).not.toThrow();
    expect(() => assertNoCloneDestinationConflicts("/tmp/workspace", wikiTargets)).not.toThrow();
  });

  test("rejects clone destinations that escape the workspace", () => {
    expect(() => cloneDestination("/tmp/workspace", { url: "https://example.com/api.git", items: [], baseDir: ".." })).toThrow("escapes workspace");
  });
});
