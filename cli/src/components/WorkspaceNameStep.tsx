import React, { useState } from "react";
import { useKeyboard } from "@opentui/react";
import { homedir } from "node:os";
import { join } from "node:path";

export type WorkspaceNameValidation = { ok: true; value: string } | { ok: false; message: string };

type OpenTuiInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  focused?: boolean;
  width?: number | string;
  textColor?: string;
  cursorColor?: string;
  placeholderColor?: string;
};

const OpenTuiInput = "input" as unknown as (props: OpenTuiInputProps) => React.ReactElement | null;

interface WorkspaceNameStepProps {
  /** Pre-filled default name (e.g. from CWD detection) */
  defaultName?: string;
  /** If true, workspace path is already determined — show confirmation instead of input */
  autoDetected?: boolean;
  /** The full resolved path (shown as info when autoDetected, or as baseDir prefix) */
  resolvedPath?: string;
  /** Called when user confirms the workspace name */
  onConfirm: (name: string) => void;
  /** Called when user wants to go back / quit */
  onCancel: () => void;
}

function tildify(p: string): string {
  const home = homedir();
  return p.startsWith(home) ? "~" + p.slice(home.length) : p;
}

export function validateWorkspaceName(value: string): WorkspaceNameValidation {
  const name = value.trim();
  if (!name) return { ok: false, message: "Workspace name cannot be empty." };
  if (name === "." || name === "..") return { ok: false, message: "Workspace name must be a folder name, not . or ..." };
  if (name.includes("/") || name.includes("\\")) return { ok: false, message: "Workspace name cannot contain path separators." };
  if (/^[A-Za-z]:/.test(name) || name.startsWith("//")) return { ok: false, message: "Workspace name cannot be an absolute path." };
  return { ok: true, value: name };
}

export function WorkspaceNameStep({
  defaultName = "",
  autoDetected = false,
  resolvedPath,
  onConfirm,
  onCancel,
}: WorkspaceNameStepProps) {
  const [name, setName] = useState(defaultName);
  const [error, setError] = useState<string | null>(null);

  const confirmName = () => {
    const result = validateWorkspaceName(name);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    onConfirm(result.value);
  };

  useKeyboard((key) => {
    if (key.name === "escape") {
      onCancel();
      return;
    }
    if (key.name === "enter" || key.name === "return") {
      if (autoDetected) onConfirm(defaultName);
      else confirmName();
    }
  });

  if (autoDetected) {
    return (
      <box flexDirection="column" gap={1}>
        <text color="#4ADE80">  Workspace detected from current directory:</text>
        <text>{"  "}</text>
        <text color="#FFFFFF">    {resolvedPath}</text>
        <text>{"  "}</text>
        <text color="#666666">  Press Enter to continue, Esc to quit</text>
      </box>
    );
  }

  const baseDirDisplay = resolvedPath ? tildify(resolvedPath) : "~";
  const previewName = name.trim();
  const fullPath = resolvedPath && previewName ? join(resolvedPath, previewName) : null;

  return (
    <box flexDirection="column" gap={1}>
      <text color="#2F6FED">  Enter workspace folder name:</text>
      <text>{"  "}</text>
      <box flexDirection="row" paddingLeft={2}>
        <text color="#666666">  {baseDirDisplay}/</text>
        <OpenTuiInput
          value={name}
          onChange={(val) => {
            setName(val);
            if (error) setError(null);
          }}
          placeholder="my-project"
          focused
          width={30}
          textColor="#FFFFFF"
          cursorColor="#2F6FED"
          placeholderColor="#555555"
        />
      </box>
      {fullPath && (
        <>
          <text>{"  "}</text>
          <text color="#666666">    Full path: {fullPath}</text>
        </>
      )}
      {error && <text color="#EF4444">  {error}</text>}
      <text>{"  "}</text>
      <text color="#666666">  Press Enter to continue, Esc to quit</text>
    </box>
  );
}
