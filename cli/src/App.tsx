import React, { useState } from "react";
import { useRenderer } from "@opentui/react";
import { join } from "node:path";
import { Header } from "./components/Header.js";
import { WorkspaceNameStep } from "./components/WorkspaceNameStep.js";
import { RepoSelectStep } from "./components/RepoSelectStep.js";
import { WikiSelectStep } from "./components/WikiSelectStep.js";
import { ConfirmStep } from "./components/ConfirmStep.js";
import { ExecuteStep } from "./components/ExecuteStep.js";
import type { CatalogItem, NexuspowCatalog } from "./data/catalog.js";
import type { CatalogSource } from "./data/loadCatalog.js";
import { saveRecentRepos } from "./recentRepos.js";

export type WizardStep = "workspace" | "repos" | "wikis" | "confirm" | "execute";

const STEP_NUMBER: Record<WizardStep, number> = {
  workspace: 1,
  repos: 2,
  wikis: 3,
  confirm: 4,
  execute: 5,
};

export interface AppProps {
  workspace: {
    autoDetected: boolean;
    defaultName: string;
    baseDir: string;
    resolvedPath?: string;
  };
  version?: string;
  catalog: NexuspowCatalog;
  catalogSource: CatalogSource;
  catalogPath: string;
  catalogWarning?: string;
}

export function App({ workspace, version, catalog, catalogSource, catalogPath, catalogWarning }: AppProps) {
  const renderer = useRenderer();
  const [step, setStep] = useState<WizardStep>("workspace");
  const [workspaceName, setWorkspaceName] = useState(workspace.defaultName);
  const [selectedRepos, setSelectedRepos] = useState<CatalogItem[]>([]);
  const [selectedWikis, setSelectedWikis] = useState<CatalogItem[]>([]);

  const workspacePath = workspace.autoDetected
    ? workspace.resolvedPath!
    : join(workspace.baseDir, workspaceName);

  const handleCancel = () => {
    renderer.destroy();
  };

  const handleExecute = () => {
    try {
      saveRecentRepos(selectedRepos);
    } catch {}
    setStep("execute");
  };

  return (
    <box flexDirection="column" backgroundColor="#0d1117" width="100%" height="100%">
      <Header currentStep={STEP_NUMBER[step]} totalSteps={5} version={version} />

      {catalogWarning && (
        <box flexDirection="column" paddingLeft={2}>
          <text color="#D97706">  Catalog warning: {catalogWarning}</text>
          <text color="#666666">  Using {catalogSource} catalog: {catalogPath}</text>
        </box>
      )}

      {step === "workspace" && (
        <WorkspaceNameStep
          defaultName={workspace.defaultName}
          autoDetected={workspace.autoDetected}
          resolvedPath={workspace.autoDetected ? workspace.resolvedPath : workspace.baseDir}
          onConfirm={(name) => {
            setWorkspaceName(name);
            setStep("repos");
          }}
          onCancel={handleCancel}
        />
      )}

      {step === "repos" && (
        <RepoSelectStep
          repos={catalog.repos}
          onConfirm={(repos) => {
            setSelectedRepos(repos);
            setStep("wikis");
          }}
          onBack={() => setStep("workspace")}
        />
      )}

      {step === "wikis" && (
        <WikiSelectStep
          wikis={catalog.wikis ?? []}
          onConfirm={(wikis) => {
            setSelectedWikis(wikis);
            setStep("confirm");
          }}
          onBack={() => setStep("repos")}
        />
      )}

      {step === "confirm" && (
        <ConfirmStep
          workspacePath={workspacePath}
          selectedRepos={selectedRepos}
          selectedWikis={selectedWikis}
          onConfirm={handleExecute}
          onBack={() => setStep("wikis")}
        />
      )}

      {step === "execute" && (
        <ExecuteStep
          workspacePath={workspacePath}
          selectedRepos={selectedRepos}
          selectedWikis={selectedWikis}
          onDone={handleCancel}
        />
      )}
    </box>
  );
}
