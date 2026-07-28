import React, { useState, useEffect, useRef } from "react";
import { useKeyboard } from "@opentui/react";
import type { CatalogItem } from "../data/catalog.js";
import { buildWorkspaceTasks, initializeWorkspace, type TaskStatus } from "../initWorkspace.js";

interface ExecuteStepProps {
  workspacePath: string;
  selectedRepos: CatalogItem[];
  selectedWikis: CatalogItem[];
  onDone: () => void;
}

export function ExecuteStep({ workspacePath, selectedRepos, selectedWikis, onDone }: ExecuteStepProps) {
  const [tasks, setTasks] = useState<TaskStatus[]>(() => buildWorkspaceTasks(selectedRepos, selectedWikis));
  const [allDone, setAllDone] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    initializeWorkspace({ workspacePath, selectedRepos, selectedWikis }, (index, task) => {
      setTasks((prev) => {
        const next = [...prev];
        next[index] = task;
        return next;
      });
    })
      .catch((err: any) => {
        setTasks((prev) => [...prev, { name: "Initialize workspace", status: "error", message: err?.message || String(err) }]);
      })
      .finally(() => setAllDone(true));
  }, []);

  useKeyboard((key) => {
    if (allDone && (key.name === "enter" || key.name === "return" || key.name === "escape")) onDone();
  });

  const doneCount = tasks.filter((task) => task.status === "done").length;
  const errorCount = tasks.filter((task) => task.status === "error").length;

  return (
    <box flexDirection="column">
      <text color="#2F6FED">{"  "}Initializing workspace... ({doneCount}/{tasks.length})</text>
      <text>{""}</text>
      <scrollbox height={Math.min(tasks.length + 1, 18)} paddingLeft={2}>
        {tasks.map((task, i) => {
          let icon: string;
          let color: string;
          switch (task.status) {
            case "pending": icon = "  "; color = "#555555"; break;
            case "running": icon = ".."; color = "#D97706"; break;
            case "done": icon = "OK"; color = "#4ADE80"; break;
            case "error": icon = "!!"; color = "#EF4444"; break;
          }
          const barWidth = 20;
          const showBar = task.status === "running" && task.progress != null;
          const filled = showBar ? Math.round((task.progress! / 100) * barWidth) : 0;
          const bar = showBar ? "█".repeat(filled) + "░".repeat(barWidth - filled) : null;
          return (
            <box key={i} flexDirection="row">
              <text color={color}>  [{icon}] {task.name}</text>
              {bar != null && <><text color="#444444"> [</text><text color="#2F6FED">{bar}</text><text color="#444444">]</text><text color="#888888"> {task.message}</text></>}
              {bar == null && task.message && <text color="#666666"> - {task.message}</text>}
            </box>
          );
        })}
      </scrollbox>
      <text>{""}</text>
      {allDone && (
        <box flexDirection="column" paddingLeft={2}>
          {errorCount > 0 ? <text color="#D97706">{"  "}Completed with {errorCount} error(s). Check the messages above.</text> : <text color="#4ADE80">{"  "}Workspace initialized successfully!</text>}
          <text>{""}</text>
          <text color="#FFFFFF">  Path: {workspacePath}</text>
          <text>{""}</text>
          <text color="#888888">  To enter the workspace, run:</text>
          <text color="#60A5FA">{"  "}  cd {workspacePath}</text>
          <text>{""}</text>
          <text color="#666666">  Press Enter or Esc to exit</text>
        </box>
      )}
    </box>
  );
}
