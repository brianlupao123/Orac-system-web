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
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable */
    }
  }, [items]);

  const has = useCallback((id) => items.some((i) => i.id === id), [items]);
  
  const add = useCallback(
    (item) => {
      setItems((prev) => (prev.some((i) => i.id === item.id) ? prev : [...prev, { id: item.id, title: item.title }]));
      setIsDrawerOpen(true); // Open drawer on addition so user sees feedback immediately
    },
    []
  );
  
  // Something the visitor needs that is not on the site.
  const addTyped = useCallback((title) => {
    setItems((prev) => [...prev, { id: `typed-${Date.now()}-${prev.length}`, title }]);
  }, []);

  // How many, and in what unit.
  const update = useCallback((id, change) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...change } : i))), []);

  const remove = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), []);

  return (
    <QuoteContext.Provider
      value={{
        items,
        has,
        add,
        addTyped,
        update,
        remove,
        clear,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        toggleDrawer,
      }}
    >
      {children}
    </QuoteContext.Provider>
  );
}

export function useQuote() {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error("useQuote must be used inside <QuoteProvider>");
  return ctx;
}
