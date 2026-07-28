import React from "react";
import { useKeyboard } from "@opentui/react";
import { catalogItemKey, catalogItemDir, type CatalogItem } from "../data/catalog.js";
import { buildWorkspaceTasks } from "../initWorkspace.js";

interface ConfirmStepProps {
  workspacePath: string;
  selectedRepos: CatalogItem[];
  selectedWikis: CatalogItem[];
  onConfirm: () => void;
  onBack: () => void;
}

export function ConfirmStep({ workspacePath, selectedRepos, selectedWikis, onConfirm, onBack }: ConfirmStepProps) {
  const tasks = buildWorkspaceTasks(selectedRepos, selectedWikis);

  useKeyboard((key) => {
    if (key.name === "enter" || key.name === "return") onConfirm();
    if (key.name === "escape") onBack();
  });

  return (
    <box flexDirection="column" gap={1}>
      <text color="#2F6FED">  Review your workspace setup:</text>
      <text>{""}</text>
      <box flexDirection="row" paddingLeft={2}>
        <text color="#4ADE80">  Workspace: </text>
        <text color="#FFFFFF">{workspacePath}</text>
      </box>
      <text>{""}</text>
      {selectedRepos.length > 0 ? (
        <>
          <text color="#4ADE80">  Repositories ({selectedRepos.length}):</text>
          <text>{""}</text>
          <scrollbox height={Math.min(selectedRepos.length + 1, 10)} paddingLeft={4}>
            {selectedRepos.map((repo, i) => (
              <box key={catalogItemKey(repo)} flexDirection="row">
                <text color="#888888">{String(i + 1).padStart(2, " ")}. </text>
                <text color="#FFFFFF">{repo.name}</text>
                <text color="#555555"> ({repo.type ?? "repo"})</text>
                <text color="#3a5a8a"> · {catalogItemDir(repo.url)}</text>
              </box>
            ))}
          </scrollbox>
        </>
      ) : <text color="#D97706">  No repositories selected — templates only</text>}
      <text>{""}</text>
      {selectedWikis.length > 0 ? (
        <>
          <text color="#4ADE80">  Documentation repositories ({selectedWikis.length}):</text>
          <text>{""}</text>
          <box flexDirection="column" paddingLeft={4}>
            {selectedWikis.map((wiki, i) => (
              <box key={catalogItemKey(wiki)} flexDirection="row">
                <text color="#888888">{String(i + 1).padStart(2, " ")}. </text>
                <text color="#FFFFFF">{wiki.name}</text>
                <text color="#555555"> ({wiki.type ?? "docs"})</text>
              </box>
            ))}
          </box>
        </>
      ) : <text color="#D97706">  No documentation repositories selected</text>}
      <text>{""}</text>
      <text color="#2F6FED">  Actions that will be performed:</text>
      <box flexDirection="column" paddingLeft={4}>
        {tasks.map((task, index) => (
          <text key={`${index}-${task.name}`} color="#FFFFFF">  {index + 1}. {task.name}</text>
        ))}
      </box>
      <text>{""}</text>
      <text color="#666666">  Press Enter to execute, Esc to go back</text>
    </box>
  );
}
