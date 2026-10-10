import { Link, useLocation } from "react-router-dom";

export default function Breadcrumbs({ current, parent }) {
  const { pathname } = useLocation();
  
  if (pathname === "/") return null;

  return (
    <nav style={{ padding: "16px 24px", background: "var(--color-bg)", borderBottom: "1px solid var(--color-border)", fontSize: 13, color: "var(--color-text-muted)" }}>
      <div className="container" style={{ display: "flex", alignItems: "center", gap: 8, padding: 0 }}>
        <Link to="/" style={{ color: "var(--color-primary)", textDecoration: "none", fontWeight: 600 }}>Home</Link>
        <span style={{ opacity: 0.5 }}>/</span>
        
        {parent && (
          <>
            <Link to={parent.link} style={{ color: "var(--color-primary)", textDecoration: "none", fontWeight: 600 }}>{parent.name}</Link>
            <span style={{ opacity: 0.5 }}>/</span>
          </>
        )}
        
        <span style={{ color: "var(--color-text)", fontWeight: 500 }}>{current}</span>
      </div>
    </nav>
  );
}
