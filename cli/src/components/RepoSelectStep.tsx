import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { useKeyboard } from "@opentui/react";
import { catalogItemKey, catalogItemSearchText, catalogItemDir, type CatalogItem } from "../data/catalog.js";
import { loadRecentRepos } from "../recentRepos.js";

interface RepoSelectStepProps {
  repos: CatalogItem[];
  onConfirm: (repos: CatalogItem[]) => void;
  onBack: () => void;
}

type ListItem =
  | { kind: "header"; section: string; count: number; selectedCount: number }
  | { kind: "repo"; repo: CatalogItem; section: string };

export function RepoSelectStep({ repos, onConfirm, onBack }: RepoSelectStepProps) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [cursorIndex, setCursorIndex] = useState(0);
  const scrollboxRef = useRef<any>(null);
  const recentKeys = useMemo(() => loadRecentRepos(), []);
  const repoByKey = useMemo(() => new Map(repos.map((repo) => [catalogItemKey(repo), repo])), [repos]);
  const reposByUrl = useMemo(() => {
    const byUrl = new Map<string, CatalogItem[]>();
    for (const repo of repos) {
      const items = byUrl.get(repo.url) ?? [];
      items.push(repo);
      byUrl.set(repo.url, items);
    }
    return byUrl;
  }, [repos]);

  const matchesSearch = useCallback((repo: CatalogItem, query: string) => {
    if (!query) return true;
    return catalogItemSearchText(repo).includes(query);
  }, []);

  const flatList = useMemo(() => {
    const query = search.toLowerCase().trim();
    const items: ListItem[] = [];
    const seenRecentKeys = new Set<string>();
    const recentRepos = recentKeys
      .flatMap((key) => repoByKey.get(key) ? [repoByKey.get(key)!] : (reposByUrl.get(key) ?? []))
      .filter((repo) => {
        const key = catalogItemKey(repo);
        if (seenRecentKeys.has(key)) return false;
        seenRecentKeys.add(key);
        return true;
      })
      .filter((repo) => matchesSearch(repo, query));
    const recentKeysSet = new Set(recentRepos.map(catalogItemKey));

    if (recentRepos.length > 0) {
      items.push({
        kind: "header",
        section: "Recently selected",
        count: recentRepos.length,
        selectedCount: recentRepos.filter((repo) => selected.has(catalogItemKey(repo))).length,
      });
      for (const repo of recentRepos) items.push({ kind: "repo", repo, section: "Recently selected" });
    }

    const matchingRepos = repos.filter((repo) => !recentKeysSet.has(catalogItemKey(repo)) && matchesSearch(repo, query));
    if (matchingRepos.length > 0) {
      items.push({
        kind: "header",
        section: "Repositories",
        count: matchingRepos.length,
        selectedCount: matchingRepos.filter((repo) => selected.has(catalogItemKey(repo))).length,
      });
      for (const repo of matchingRepos) items.push({ kind: "repo", repo, section: "Repositories" });
    }

    return items;
  }, [matchesSearch, recentKeys, repoByKey, repos, reposByUrl, search, selected]);

  const repoItems = useMemo(
    () => flatList.filter((item): item is Extract<ListItem, { kind: "repo" }> => item.kind === "repo"),
    [flatList],
  );
  const clampedCursor = Math.min(cursorIndex, Math.max(0, repoItems.length - 1));

  useEffect(() => {
    const item = repoItems[clampedCursor];
    if (item && scrollboxRef.current) {
      try { scrollboxRef.current.scrollChildIntoView(`repo-item-${catalogItemKey(item.repo)}`); } catch {}
    }
  }, [clampedCursor, repoItems]);

  const toggleRepo = useCallback((key: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  useKeyboard((key) => {
    if (key.name === "escape") {
      if (search) {
        setSearch("");
        setCursorIndex(0);
      } else onBack();
      return;
    }
    if (key.name === "up") { setCursorIndex((i) => Math.max(0, i - 1)); return; }
    if (key.name === "down") { setCursorIndex((i) => Math.min(repoItems.length - 1, i + 1)); return; }
    if (key.name === "space") {
      const item = repoItems[clampedCursor];
      if (item) toggleRepo(catalogItemKey(item.repo));
      return;
    }
    if (key.name === "enter" || key.name === "return") {
      onConfirm(repos.filter((repo) => selected.has(catalogItemKey(repo))));
      return;
    }
    if (key.name === "tab") {
      onConfirm(selected.size > 0 ? repos.filter((repo) => selected.has(catalogItemKey(repo))) : []);
      return;
    }
    if (key.name === "backspace") { setSearch((s) => s.slice(0, -1)); setCursorIndex(0); return; }
    if (key.sequence && key.sequence.length === 1 && !key.ctrl && !key.meta) {
      setSearch((s) => s + key.sequence);
      setCursorIndex(0);
    }
  });

  const listHeight = Math.min(flatList.length + 1, 20);
  let repoIdx = -1;

  return (
    <box flexDirection="column">
      <box flexDirection="row" paddingLeft={2} gap={1}>
        <text color="#666666">  Search:</text>
        {search.length > 0 ? <text color="#FFFFFF">{search}█</text> : <text color="#555555">type to filter by name / url / type / tags...█</text>}
      </box>
      <text>{""}</text>
      <scrollbox ref={scrollboxRef} height={listHeight} paddingLeft={2}>
        {flatList.map((item) => {
          if (item.kind === "header") {
            return <box key={`h-${item.section}`} flexDirection="row"><text color="#D97706">{"  "}{item.section} ({item.selectedCount}/{item.count})</text></box>;
          }
          repoIdx++;
          const key = catalogItemKey(item.repo);
          const isAtCursor = repoIdx === clampedCursor;
          const isSelected = selected.has(key);
          const checkbox = isSelected ? "[x]" : "[ ]";
          const cursorChar = isAtCursor ? ">" : " ";
          const nameColor = isAtCursor ? "#FFFFFF" : "#CCCCCC";
          const bgColor = isAtCursor ? "#1a2a4a" : undefined;
          const typeLabel = item.repo.type ?? "repo";
          const tags = item.repo.tags?.length ? ` #${item.repo.tags.join(" #")}` : "";
          return (
            <box
              key={`${item.section}-${key}`}
              id={`repo-item-${key}`}
              flexDirection="row"
              backgroundColor={bgColor}
              onMouseDown={() => {
                const targetIdx = repoItems.findIndex((repoItem) => catalogItemKey(repoItem.repo) === key);
                if (targetIdx >= 0) { setCursorIndex(targetIdx); toggleRepo(key); }
              }}
            >
              <text color={isSelected ? "#4ADE80" : "#555555"}>{"  "}{cursorChar} {checkbox} </text>
              <text color={nameColor}>{item.repo.name}</text>
              <text color="#3a5a8a"> {catalogItemDir(item.repo.url)}</text>
              <text color="#888888"> · {typeLabel}</text>
              {item.repo.description && <text color="#666666"> · {item.repo.description}</text>}
              {tags && <text color="#2F6FED"> {tags}</text>}
            </box>
          );
        })}
      </scrollbox>
      <text>{""}</text>
      <box flexDirection="row" paddingLeft={2} gap={2}>
        <text color="#4ADE80">  {selected.size} selected</text>
        <text color="#666666">|</text>
        <text color="#555555">↑↓: move  Space: select  Enter: confirm  Tab: skip  Esc: back/clear</text>
      </box>
    </box>
  );
}
