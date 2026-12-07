import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
const K = { history: '@pf_history', later: '@pf_later', searches: '@pf_searches' };
const Ctx = createContext(null);
export const useLib = () => useContext(Ctx);
const slim = (i) => ({ id: i.id, type: i.type, title: i.title, poster: i.poster, date: i.date, rating: i.rating });
const same = (a, b) => a.id === b.id && a.type === b.type;

export function LibProvider({ children }) {
  const [s, setS] = useState({ history: [], later: [], searches: [] });
  useEffect(() => {
    (async () => {
      try {
        const v = await AsyncStorage.multiGet(Object.values(K));
        const n = {};
        Object.keys(K).forEach((k, i) => { try { n[k] = JSON.parse(v[i][1]) || []; } catch { n[k] = []; } });
        setS(n);
      } catch {}
    })();
  }, []);
  const update = useCallback((key, fn) => setS((p) => {
    const l = fn(p[key]);
    AsyncStorage.setItem(K[key], JSON.stringify(l)).catch(() => {});
    return { ...p, [key]: l };
  }), []);
  const api = useMemo(() => ({
    ...s,
    addHistory: (i) => update('history', (l) => [{ ...slim(i), at: Date.now() }, ...l.filter((x) => !same(x, i))].slice(0, 300)),
    removeHistory: (i) => update('history', (l) => l.filter((x) => !same(x, i))),
    clearHistory: () => update('history', () => []),
    isLater: (i) => s.later.some((x) => same(x, i)),
    toggleLater: (i) => update('later', (l) => (l.some((x) => same(x, i)) ? l.filter((x) => !same(x, i)) : [{ ...slim(i), at: Date.now() }, ...l])),
    addSearch: (q) => { const t = q.trim(); if (t.length > 1) update('searches', (l) => [t, ...l.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 20)); },
    removeSearch: (q) => update('searches', (l) => l.filter((x) => x !== q)),
    clearSearches: () => update('searches', () => []),
  }), [s, update]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
