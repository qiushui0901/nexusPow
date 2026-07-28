import { describe, expect, test } from "bun:test";
import { validateWorkspaceName } from "./WorkspaceNameStep.js";

describe("validateWorkspaceName", () => {
  test("accepts a single folder name", () => {
    expect(validateWorkspaceName(" my-project ")).toEqual({ ok: true, value: "my-project" });
  });

  test("rejects empty and parent/current directory names", () => {
    expect(validateWorkspaceName("   ").ok).toBe(false);
    expect(validateWorkspaceName(".").ok).toBe(false);
    expect(validateWorkspaceName("..").ok).toBe(false);
  });

  test("rejects path-like names", () => {
    expect(validateWorkspaceName("../outside").ok).toBe(false);
    expect(validateWorkspaceName("a/b").ok).toBe(false);
    expect(validateWorkspaceName("a\\b").ok).toBe(false);
    expect(validateWorkspaceName("C:\\tmp").ok).toBe(false);
  });
});
