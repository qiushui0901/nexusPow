import React from "react";

interface HeaderProps {
  currentStep: number;
  totalSteps: number;
  version?: string;
}

const BANNER = `
 ███╗   ███╗██╗   ██╗██╗  ████████╗██╗██████╗  ██████╗ ██╗    ██╗
 ████╗ ████║██║   ██║██║  ╚══██╔══╝██║██╔══██╗██╔═══██╗██║    ██║
 ██╔████╔██║██║   ██║██║     ██║   ██║██████╔╝██║   ██║██║ █╗ ██║
 ██║╚██╔╝██║██║   ██║██║     ██║   ██║██╔═══╝ ██║   ██║██║███╗██║
 ██║ ╚═╝ ██║╚██████╔╝███████╗██║   ██║██║     ╚██████╔╝╚███╔███╔╝
 ╚═╝     ╚═╝ ╚═════╝ ╚══════╝╚═╝   ╚═╝╚═╝      ╚═════╝  ╚══╝╚══╝`.trimStart();

const STEP_LABELS = ["Workspace", "Repositories", "Docs", "Confirm", "Execute"];

export function Header({ currentStep, version }: HeaderProps) {
  return (
    <box flexDirection="column">
      <text color="#2F6FED">{BANNER}</text>
      <box flexDirection="row">
        <text color="#666666">  Nexuspow Workspace Initializer</text>
        {version && <text color="#444444">{"  "}v{version}</text>}
      </box>
      <text>{""}</text>
      <box flexDirection="row">
        {STEP_LABELS.map((label, i) => {
          const num = i + 1;
          const isActive = num === currentStep;
          const isDone = num < currentStep;
          let prefix: string;
          let color: string;
          if (isDone) { prefix = `  [${num}]`; color = "#4ADE80"; }
          else if (isActive) { prefix = ` (${num})`; color = "#2F6FED"; }
          else { prefix = `  ${num} `; color = "#555555"; }
          return <text key={num} color={color}>{prefix} {label}{"  "}</text>;
        })}
      </box>
      <text color="#333333">{"─".repeat(56)}</text>
    </box>
  );
}
