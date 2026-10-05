import { createContext, useCallback, useContext, useEffect, useState } from "react";

const QuoteContext = createContext(null);
const KEY = "orac-quote-list";

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function QuoteProvider({ children }) {
  const [items, setItems] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable: list simply won't persist */
    }
  }, [items]);

  const has = useCallback((id) => items.some((i) => i.id === id), [items]);
  const add = useCallback(
    (item) => setItems((prev) => (prev.some((i) => i.id === item.id) ? prev : [...prev, { id: item.id, title: item.title }])),
    []
  );
  const remove = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  return <QuoteContext.Provider value={{ items, has, add, remove, clear }}>{children}</QuoteContext.Provider>;
}

export function useQuote() {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error("useQuote must be used inside <QuoteProvider>");
  return ctx;
}
