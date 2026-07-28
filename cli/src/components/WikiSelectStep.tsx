import React, { useState, useMemo, useCallback } from "react";
import { useKeyboard } from "@opentui/react";
import { catalogItemDir, catalogItemKey, catalogItemSearchText, type CatalogItem } from "../data/catalog.js";

interface WikiSelectStepProps {
  wikis: CatalogItem[];
  onConfirm: (wikis: CatalogItem[]) => void;
  onBack: () => void;
}

export function WikiSelectStep({ wikis, onConfirm, onBack }: WikiSelectStepProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [cursorIndex, setCursorIndex] = useState(0);
  const [search, setSearch] = useState("");
  const filteredWikis = useMemo(() => {
    const query = search.toLowerCase().trim();
    if (!query) return wikis;
    return wikis.filter((wiki) => catalogItemSearchText(wiki).includes(query));
  }, [search, wikis]);
  const clampedCursor = Math.min(cursorIndex, Math.max(0, filteredWikis.length - 1));

  const toggleWiki = useCallback((key: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  useKeyboard((key) => {
    if (key.name === "escape") {
      if (search) { setSearch(""); setCursorIndex(0); }
      else onBack();
      return;
    }
    if (key.name === "up") { setCursorIndex((i) => Math.max(0, i - 1)); return; }
    if (key.name === "down") { setCursorIndex((i) => Math.min(filteredWikis.length - 1, i + 1)); return; }
    if (key.name === "space") {
      const wiki = filteredWikis[clampedCursor];
      if (wiki) toggleWiki(catalogItemKey(wiki));
      return;
    }
    if (key.name === "enter" || key.name === "return") {
      onConfirm(wikis.filter((w) => selected.has(catalogItemKey(w))));
      return;
    }
    if (key.name === "tab") {
      onConfirm(selected.size > 0 ? wikis.filter((w) => selected.has(catalogItemKey(w))) : []);
      return;
    }
    if (key.name === "backspace") { setSearch((s) => s.slice(0, -1)); setCursorIndex(0); return; }
    if (key.sequence && key.sequence.length === 1 && !key.ctrl && !key.meta) {
      setSearch((s) => s + key.sequence);
      setCursorIndex(0);
    }
  });

  return (
    <box flexDirection="column">
      <box paddingLeft={2}><text color="#2F6FED">{"  "}Select documentation repositories (optional):</text></box>
      <box flexDirection="row" paddingLeft={2} gap={1}>
        <text color="#666666">  Search:</text>
        {search ? <text color="#FFFFFF">{search}█</text> : <text color="#555555">type to filter, Enter to confirm, Tab to skip█</text>}
      </box>
      <text>{""}</text>
      <box flexDirection="column" paddingLeft={2}>
        {filteredWikis.map((wiki, idx) => {
          const key = catalogItemKey(wiki);
          const isAtCursor = idx === clampedCursor;
          const isSelected = selected.has(key);
          const checkbox = isSelected ? "[x]" : "[ ]";
          const cursorChar = isAtCursor ? ">" : " ";
          const nameColor = isAtCursor ? "#FFFFFF" : "#CCCCCC";
          const bgColor = isAtCursor ? "#1a2a4a" : undefined;
          const tags = wiki.tags?.length ? ` #${wiki.tags.join(" #")}` : "";
          return (
            <box key={key} flexDirection="row" backgroundColor={bgColor}>
              <text color={isSelected ? "#4ADE80" : "#555555"}>{"  "}{cursorChar} {checkbox} </text>
              <text color={nameColor}>{wiki.name}</text>
              <text color="#3a5a8a"> {catalogItemDir(wiki.url)}</text>
              <text color="#888888"> · {wiki.type ?? "docs"}</text>
              {wiki.description && <text color="#666666"> · {wiki.description}</text>}
              {tags && <text color="#2F6FED"> {tags}</text>}
            </box>
          );
        })}
      </box>
      <text>{""}</text>
      <box flexDirection="row" paddingLeft={2} gap={2}>
        <text color="#4ADE80">  {selected.size} selected</text>
        <text color="#666666">|</text>
        <text color="#555555">↑↓: move  Space: select  Enter: confirm  Tab: skip  Esc: back/clear</text>
      </box>
    </box>
  );
}
