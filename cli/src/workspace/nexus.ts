export const DEFAULT_NEXUS_MCP_URL = "https://nexus.internal/mcp";

export function nexusMcpUrl(): string {
  const value = process.env.NEXUS_MCP_URL?.trim() || DEFAULT_NEXUS_MCP_URL;
  const parsed = new URL(value);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`NEXUS_MCP_URL must use http or https: ${parsed.protocol}`);
  }
  return value;
}

export function escapeJsonString(value: string): string {
  return JSON.stringify(value).slice(1, -1);
}

export function escapeTomlBasicString(value: string): string {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll("\"", "\\\"")
    .replaceAll("\r", "\\r")
    .replaceAll("\n", "\\n");
}
