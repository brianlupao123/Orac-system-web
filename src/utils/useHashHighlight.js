import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// When a shared link points at one card (/projects#some-id), scroll to it and outline it briefly.
// `resolveId` can translate ids used by older links.
export function useHashHighlight(resolveId = (id) => id) {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return undefined;
    let id;
    try {
      id = resolveId(decodeURIComponent(hash.slice(1)));
    } catch {
      return undefined;
    }
    const el = id && document.getElementById(id);
    if (!el) return undefined;

    const show = setTimeout(() => {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("is-highlighted");
    }, 350);
    const hide = setTimeout(() => el.classList.remove("is-highlighted"), 2700);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
      el.classList.remove("is-highlighted");
    };
    // The card list is fixed, so only a new link needs another scroll.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash]);
}
