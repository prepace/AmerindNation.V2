"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { areas } from "@/lib/sovereignty/areas";

const ProposalContext = createContext(null);
const storageKey = "amerind-sovereignty-areas-v1";
const valid = new Set(areas.map((area) => area.slug));

export function ProposalProvider({ children }) {
  const [selected, setSelected] = useState(["energy"]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      if (Array.isArray(saved)) setSelected([...new Set(saved.filter((slug) => valid.has(slug)))]);
    } catch { /* Selections still work when browser storage is unavailable. */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem(storageKey, JSON.stringify(selected)); } catch { /* Optional persistence. */ }
  }, [selected, ready]);
  function update(next) { setSelected(next); }
  function toggle(slug) { update((previous) => previous.includes(slug) ? previous.filter((item) => item !== slug) : [...previous, slug]); }
  function add(slug) { update((previous) => previous.includes(slug) ? previous : [...previous, slug]); }
  return <ProposalContext.Provider value={{ selected, toggle, add, ready }}>{children}</ProposalContext.Provider>;
}

export function useProposal() { return useContext(ProposalContext); }
