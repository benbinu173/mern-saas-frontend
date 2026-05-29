import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import API from "../api/axios";
 
// ─── Design tokens ───────────────────────────────────────────────
const C = {
  bgDark:       "#2C1A0E",
  bgLight:      "#F0EBE3",
  bgCard:       "#FDFAF6",
  text:         "#2C1A0E",
  textMid:      "#7A5F46",
  textMuted:    "#8A7060",
  textLight:    "#B8A090",
  accent:       "#8A6F52",
  accentDark:   "#6B4F32",
  accentLight:  "#C4A787",
  border:       "rgba(168,137,104,0.18)",
  borderDark:   "rgba(255,255,255,0.07)",
  navText:      "rgba(255,255,255,0.45)",
  navActive:    "#E8D5BE",
  danger:       "#C8503C",
  dangerBg:     "rgba(200,80,60,0.09)",
  dangerBorder: "rgba(200,80,60,0.18)",
};
 
const font  = "'DM Sans', sans-serif";
const serif = "'Fraunces', serif";
 
// ─── Relative time helper ─────────────────────────────────────────
function relativeTime(dateStr) {
  const diff  = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 2)   return "Just now";
  if (mins  < 60)  return `${mins}m ago`;
  if (hours < 24)  return `${hours}h ago`;
  if (days  === 1) return "Yesterday";
  if (days  < 7)   return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
 
// ─── useDebounce hook ─────────────────────────────────────────────
function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
 
// ─── Global Search Modal ──────────────────────────────────────────
function SearchModal({ onClose }) {
  const [query,   setQuery]   = useState("");
  const [results, setResults] = useState(null);   // null = not yet searched
  const [loading, setLoading] = useState(false);
  const inputRef  = useRef(null);
  const navigate  = useNavigate();
  const debounced = useDebounce(query, 280);
 
  // Auto-focus input on open
  useEffect(() => { inputRef.current?.focus(); }, []);
 
  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);
 
  // Fetch results when debounced query changes
  useEffect(() => {
    if (debounced.length < 2) { setResults(null); return; }
    const fetchResults = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/search?q=${encodeURIComponent(debounced)}`);
        setResults(res.data);
      } catch {
        setResults({ workspaces: [], projects: [], tasks: [] });
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [debounced]);
 
  const totalResults = results
    ? (results.workspaces?.length || 0) + (results.projects?.length || 0) + (results.tasks?.length || 0)
    : 0;
 
  const STATUS_COLORS = {
    "todo":        "#534AB7",
    "in-progress": "#A8895A",
    "done":        "#6B7D4A",
  };
  const STATUS_LABELS = {
    "todo":        "To Do",
    "in-progress": "In Progress",
    "done":        "Done",
  };
 
  const handleNavigate = (path) => { navigate(path); onClose(); };
 
  return (
    <>
      <style>{`
        @keyframes fadeIn  { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideDown { from { opacity: 0; transform: translateY(-12px) } to { opacity: 1; transform: translateY(0) } }
      `}</style>
      <div
        onClick={(e) => e.target === e.currentTarget && onClose()}
        style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(44,26,14,0.5)", display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: "10vh", animation: "fadeIn 0.15s ease" }}
      >
        <div style={{ background: C.bgCard, borderRadius: 14, width: "90%", maxWidth: 560, fontFamily: font, animation: "slideDown 0.2s ease", boxShadow: "0 20px 60px rgba(44,26,14,0.25)", overflow: "hidden" }}>
 
          {/* Search input row */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderBottom: `1px solid rgba(168,137,104,0.12)` }}>
            <svg width="16" height="16" viewBox="0 0 20 20" fill={C.textLight} style={{ flexShrink: 0 }}>
              <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd"/>
            </svg>
            <input
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search workspaces, projects, tasks…"
              style={{ flex: 1, fontSize: 14, fontFamily: font, background: "transparent", border: "none", outline: "none", color: C.text }}
            />
            {loading && (
              <div style={{ width: 16, height: 16, borderRadius: "50%", border: `2px solid rgba(168,137,104,0.2)`, borderTopColor: C.accent, animation: "spin 0.6s linear infinite", flexShrink: 0 }} />
            )}
            <kbd style={{ fontSize: 10, color: C.textLight, background: "rgba(168,137,104,0.1)", padding: "2px 6px", borderRadius: 5, border: `1px solid rgba(168,137,104,0.2)`, flexShrink: 0 }}>ESC</kbd>
          </div>
 
          {/* Results area */}
          <div style={{ maxHeight: 420, overflowY: "auto" }}>
 
            {/* Empty / prompt state */}
            {!results && !loading && (
              <div style={{ padding: "2rem", textAlign: "center" }}>
                <p style={{ fontSize: 13, color: C.textLight }}>Type at least 2 characters to search</p>
              </div>
            )}
 
            {/* No results */}
            {results && totalResults === 0 && !loading && (
              <div style={{ padding: "2rem", textAlign: "center" }}>
                <p style={{ fontSize: 13, color: C.textMuted, marginBottom: 4 }}>No results for "<strong>{query}</strong>"</p>
                <p style={{ fontSize: 11, color: C.textLight }}>Try a different keyword</p>
              </div>
            )}
 
            {/* Workspace results */}
            {results?.workspaces?.length > 0 && (
              <div style={{ padding: "10px 0 4px" }}>
                <p style={{ fontSize: 10, fontWeight: 500, color: C.textLight, textTransform: "uppercase", letterSpacing: "0.08em", padding: "0 16px", marginBottom: 4 }}>Workspaces</p>
                {results.workspaces.map(ws => (
                  <button key={ws._id} onClick={() => handleNavigate(`/workspace/${ws._id}`)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 16px", background: "transparent", border: "none", cursor: "pointer", textAlign: "left", transition: "background 0.1s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(168,137,104,0.06)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(83,74,183,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>🔷</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{ws.name}</p>
                      <p style={{ fontSize: 10, color: C.textLight }}>Workspace</p>
                    </div>
                    <svg width="11" height="11" viewBox="0 0 20 20" fill={C.textLight}><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
                  </button>
                ))}
              </div>
            )}
 
            {/* Project results */}
            {results?.projects?.length > 0 && (
              <div style={{ padding: "10px 0 4px", borderTop: results?.workspaces?.length > 0 ? `1px solid rgba(168,137,104,0.08)` : "none" }}>
                <p style={{ fontSize: 10, fontWeight: 500, color: C.textLight, textTransform: "uppercase", letterSpacing: "0.08em", padding: "0 16px", marginBottom: 4 }}>Projects</p>
                {results.projects.map(p => (
                  <button key={p._id} onClick={() => handleNavigate(`/workspace/${p.workspace?._id}`)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 16px", background: "transparent", border: "none", cursor: "pointer", textAlign: "left" }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(168,137,104,0.06)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(107,125,74,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>📋</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 500, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</p>
                      <p style={{ fontSize: 10, color: C.textLight }}>in {p.workspace?.name || "Workspace"}</p>
                    </div>
                    <svg width="11" height="11" viewBox="0 0 20 20" fill={C.textLight}><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
                  </button>
                ))}
              </div>
            )}
 
            {/* Task results */}
            {results?.tasks?.length > 0 && (
              <div style={{ padding: "10px 0 8px", borderTop: (results?.workspaces?.length > 0 || results?.projects?.length > 0) ? `1px solid rgba(168,137,104,0.08)` : "none" }}>
                <p style={{ fontSize: 10, fontWeight: 500, color: C.textLight, textTransform: "uppercase", letterSpacing: "0.08em", padding: "0 16px", marginBottom: 4 }}>Tasks</p>
                {results.tasks.map(t => {
                  const wsId  = t.project?.workspace?._id;
                  const pId   = t.project?._id;
                  const path  = wsId && pId ? `/workspace/${wsId}/project/${pId}` : "/dashboard";
                  return (
                    <button key={t._id} onClick={() => handleNavigate(path)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 16px", background: "transparent", border: "none", cursor: "pointer", textAlign: "left" }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(168,137,104,0.06)"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <div style={{ width: 30, height: 30, borderRadius: 8, background: `${STATUS_COLORS[t.status]}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: STATUS_COLORS[t.status] }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: 13, fontWeight: 500, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.title}</p>
                        <p style={{ fontSize: 10, color: C.textLight }}>{STATUS_LABELS[t.status]} · {t.project?.name || "Project"}</p>
                      </div>
                      <svg width="11" height="11" viewBox="0 0 20 20" fill={C.textLight}><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
 
          {/* Footer hint */}
          <div style={{ padding: "8px 16px", borderTop: `1px solid rgba(168,137,104,0.1)`, display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 10, color: C.textLight }}>
              {results && totalResults > 0 ? `${totalResults} result${totalResults !== 1 ? "s" : ""}` : "Search across all your workspaces"}
            </span>
            <span style={{ fontSize: 10, color: C.textLight, marginLeft: "auto" }}>↵ to open</span>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </>
  );
}
 
// ─── Notifications dropdown ───────────────────────────────────────
function NotificationsDropdown({ onClose }) {
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
  const panelRef = useRef(null);
 
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await API.get("/activity");
        setItems(res.data);
      } catch { /* fail silently */ }
      finally { setLoading(false); }
    };
    fetchNotifications();
  }, []);
 
  // Close when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);
 
  const DOT_COLORS = {
    workspace_created: "#534AB7",
    project_created:   "#8A6F52",
    task_created:      "#6B7D4A",
    task_completed:    "#6B7D4A",
  };
 
  return (
    <>
      <style>{`@keyframes dropIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div
        ref={panelRef}
        style={{ position: "absolute", top: 44, right: 0, zIndex: 150, width: 320, background: C.bgCard, border: `1px solid rgba(168,137,104,0.18)`, borderRadius: 12, boxShadow: "0 8px 32px rgba(44,26,14,0.14)", animation: "dropIn 0.18s ease", overflow: "hidden" }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px 10px", borderBottom: `1px solid rgba(168,137,104,0.1)` }}>
          <p style={{ fontSize: 12, fontWeight: 500, color: C.text }}>Notifications</p>
          <button onClick={onClose} style={{ fontSize: 10, color: C.accent, background: "none", border: "none", cursor: "pointer", fontFamily: font, padding: 0 }}>
            Close
          </button>
        </div>
 
        {/* Items */}
        <div style={{ maxHeight: 340, overflowY: "auto" }}>
          {loading && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "10px 14px" }}>
              {[1,2,3].map(i => (
                <div key={i} style={{ height: 44, borderRadius: 8, background: "linear-gradient(90deg,rgba(168,137,104,0.07) 25%,rgba(168,137,104,0.13) 50%,rgba(168,137,104,0.07) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
              ))}
            </div>
          )}
 
          {!loading && items.length === 0 && (
            <div style={{ padding: "2rem 1rem", textAlign: "center" }}>
              <p style={{ fontSize: 12, color: C.textLight }}>No recent activity yet.</p>
            </div>
          )}
 
          {!loading && items.length > 0 && items.map(({ type, message, time, dot }, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 14px", borderBottom: i < items.length - 1 ? `1px solid rgba(168,137,104,0.07)` : "none", background: i === 0 ? "rgba(138,112,80,0.03)" : "transparent" }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: dot || DOT_COLORS[type] || C.accent, marginTop: 5, flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 12, color: C.text, lineHeight: 1.45 }}>{message}</p>
                <p style={{ fontSize: 10, color: C.textLight, marginTop: 2 }}>{relativeTime(time)}</p>
              </div>
              {i === 0 && (
                <span style={{ fontSize: 9, fontWeight: 500, color: C.accent, background: "rgba(138,112,80,0.1)", padding: "2px 6px", borderRadius: 10, flexShrink: 0, marginTop: 1 }}>New</span>
              )}
            </div>
          ))}
        </div>
 
        {/* Footer */}
        <div style={{ padding: "9px 14px", borderTop: `1px solid rgba(168,137,104,0.1)`, textAlign: "center" }}>
          <p style={{ fontSize: 10, color: C.textLight }}>Showing last {items.length} events</p>
        </div>
      </div>
    </>
  );
}
 
// ─── Logout confirmation modal ───────────────────────────────────
function LogoutModal({ onCancel, onConfirm }) {
  return (
    <>
      <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes popIn{from{opacity:0;transform:scale(0.88)}to{opacity:1;transform:scale(1)}}`}</style>
      <div onClick={(e) => e.target === e.currentTarget && onCancel()} style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(44,26,14,0.45)", display: "flex", alignItems: "center", justifyContent: "center", animation: "fadeIn 0.18s ease" }}>
        <div style={{ background: C.bgCard, borderRadius: 14, padding: "2rem 1.75rem", maxWidth: 320, width: "90%", textAlign: "center", fontFamily: font, animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)" }}>
          <div style={{ width: 48, height: 48, borderRadius: "50%", background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={C.danger} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
          </div>
          <h3 style={{ fontSize: 16, fontWeight: 500, color: C.text, marginBottom: 6 }}>Sign out of Vela?</h3>
          <p style={{ fontSize: 12, color: C.textMuted, lineHeight: 1.6, marginBottom: "1.5rem" }}>You'll need to sign back in to access your workspace and data.</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button onClick={onCancel} style={{ padding: 10, borderRadius: 8, background: "transparent", border: `1px solid ${C.border}`, cursor: "pointer", fontSize: 12, fontWeight: 500, color: C.textMuted, fontFamily: font }}>Stay signed in</button>
            <button onClick={onConfirm} style={{ padding: 10, borderRadius: 8, background: C.danger, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 500, color: "#fff", fontFamily: font }}>Yes, sign out</button>
          </div>
        </div>
      </div>
    </>
  );
}
 
// ─── Nav link item ───────────────────────────────────────────────
function NavItem({ to, icon: Icon, label, badge, active }) {
  return (
    <Link to={to} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 8, textDecoration: "none", fontSize: 13, fontWeight: 400, color: active ? C.navActive : C.navText, background: active ? "rgba(196,167,135,0.12)" : "transparent", transition: "background 0.15s, color 0.15s" }}>
      <Icon style={{ width: 15, height: 15, flexShrink: 0, opacity: active ? 1 : 0.65 }} />
      {label}
      {badge && (
        <span style={{ marginLeft: "auto", fontSize: 10, fontWeight: 500, background: "rgba(196,167,135,0.18)", color: "rgba(196,167,135,0.7)", padding: "1px 7px", borderRadius: 20 }}>
          {badge}
        </span>
      )}
    </Link>
  );
}
 
// ─── Section label ───────────────────────────────────────────────
function NavLabel({ children }) {
  return (
    <p style={{ fontSize: 9, fontWeight: 500, color: "rgba(196,167,135,0.35)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8, padding: "0 8px" }}>
      {children}
    </p>
  );
}
 
// ─── Inline SVG icons ─────────────────────────────────────────────
const HomeIcon      = (p) => <svg {...p} viewBox="0 0 20 20" fill="currentColor"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/></svg>;
const WorkspaceIcon = (p) => <svg {...p} viewBox="0 0 20 20" fill="currentColor"><path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z"/></svg>;
const TeamIcon      = (p) => <svg {...p} viewBox="0 0 20 20" fill="currentColor"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"/></svg>;
const SettingsIcon  = (p) => <svg {...p} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd"/></svg>;
 
// ─── Main Layout ─────────────────────────────────────────────────
function Layout({ children }) {
  const navigate  = useNavigate();
  const location  = useLocation();
 
  const [showLogoutModal,   setShowLogoutModal]   = useState(false);
  const [showSearch,        setShowSearch]        = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount,       setUnreadCount]       = useState(0);
  const notifBtnRef = useRef(null);
 
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userName   = storedUser?.name  || "User";
  const userEmail  = storedUser?.email || "";
  const initials   = userName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
 
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };
 
  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + "/");
 
  // ── Fetch unread count on mount (events in last 24h) ─────────
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await API.get("/activity");
        const recent = (res.data || []).filter(item => {
          const age = Date.now() - new Date(item.time).getTime();
          return age < 86400000; // last 24 hours
        });
        setUnreadCount(recent.length);
      } catch { /* fail silently */ }
    };
    fetchUnread();
  }, []);
 
  // ── CMD/CTRL+K opens search ───────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setShowSearch(true);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);
 
  const handleBellClick = () => {
    setShowNotifications(o => !o);
    setUnreadCount(0); // mark as read when opened
  };
 
  const closeNotifications = useCallback(() => setShowNotifications(false), []);
 
  // Determine current page name for breadcrumb
  const getBreadcrumb = () => {
    const p = location.pathname;
    if (p.startsWith("/workspace/") && p.includes("/project/")) return "Project Board";
    if (p.startsWith("/workspace/"))  return "Workspace";
    if (p === "/dashboard")           return "Dashboard";
    if (p === "/team")                return "Team";
    if (p === "/settings")            return "Settings";
    return "Vela";
  };
 
  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@1,400&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet" />
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
 
      {showLogoutModal && (
        <LogoutModal onCancel={() => setShowLogoutModal(false)} onConfirm={handleLogout} />
      )}
      {showSearch && (
        <SearchModal onClose={() => setShowSearch(false)} />
      )}
 
      <div style={{ display: "flex", height: "100vh", background: C.bgLight, fontFamily: font }}>
 
        {/* ── Sidebar ── */}
        <div style={{ width: 220, flexShrink: 0, background: C.bgDark, display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle,rgba(196,167,135,0.08) 0%,transparent 70%)", top: -80, left: -80, pointerEvents: "none" }} />
 
          <div style={{ padding: "1.75rem 1.25rem 1rem" }}>
            {/* Brand */}
            <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: "2rem", paddingBottom: "1.25rem", borderBottom: `1px solid ${C.borderDark}` }}>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: `linear-gradient(135deg,${C.accentDark},${C.accentLight})`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <svg width="15" height="15" viewBox="0 0 20 20" fill="white"><path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm0 3a3 3 0 110 6 3 3 0 010-6zm0 11a7 7 0 01-5.468-2.61A4.5 4.5 0 0110 11.5a4.5 4.5 0 015.468 1.89A7 7 0 0110 16z"/></svg>
              </div>
              <span style={{ fontSize: 14, fontWeight: 500, color: "#FAF7F4", letterSpacing: "-0.02em" }}>Vela</span>
              <span style={{ marginLeft: "auto", fontSize: 9, fontWeight: 500, background: "rgba(196,167,135,0.15)", color: "rgba(196,167,135,0.7)", padding: "2px 6px", borderRadius: 20, letterSpacing: "0.04em" }}>PRO</span>
            </div>
 
            {/* Nav */}
            <div style={{ marginBottom: "1.5rem" }}>
              <NavLabel>Main</NavLabel>
              <NavItem to="/dashboard" icon={HomeIcon}      label="Dashboard"  active={isActive("/dashboard")} />
              <NavItem to="/team"      icon={TeamIcon}      label="Team"       active={isActive("/team")} />
            </div>
            <div>
              <NavLabel>System</NavLabel>
              <NavItem to="/settings" icon={SettingsIcon} label="Settings" active={isActive("/settings")} />
            </div>
          </div>
 
          {/* Bottom: user + logout */}
          <div style={{ padding: "1rem 1.25rem 1.5rem", borderTop: `1px solid ${C.borderDark}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 12 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg,${C.accent},${C.accentLight})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 500, color: "#fff", flexShrink: 0 }}>{initials}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 12, fontWeight: 500, color: "rgba(255,255,255,0.8)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{userName}</p>
                <p style={{ fontSize: 10, color: "rgba(196,167,135,0.5)", marginTop: 1 }}>{userEmail || "Pro plan · Admin"}</p>
              </div>
            </div>
            <button onClick={() => setShowLogoutModal(true)} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "9px 10px", borderRadius: 8, background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, cursor: "pointer", fontSize: 12, fontWeight: 500, color: "rgba(220,100,80,0.75)", fontFamily: font }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
              </svg>
              Sign out
            </button>
          </div>
        </div>
 
        {/* ── Main content area ── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
 
          {/* Top bar */}
          <div style={{ height: 56, background: C.bgCard, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 1.75rem", flexShrink: 0 }}>
 
            {/* Breadcrumb */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13, color: "rgba(138,112,80,0.5)" }}>Vela</span>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="rgba(138,112,80,0.3)" strokeWidth="1.5">
                <path d="M7 7l3-3 3 3m0 6l-3 3-3-3"/>
              </svg>
              <span style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{getBreadcrumb()}</span>
            </div>
 
            {/* Actions */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
 
              {/* ── Search button — opens modal + shows CMD+K hint ── */}
              <button
                onClick={() => setShowSearch(true)}
                style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 8, background: "transparent", border: `1px solid ${C.border}`, cursor: "pointer", fontSize: 12, color: C.textMuted, fontFamily: font, transition: "background 0.12s, border-color 0.12s" }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(168,137,104,0.06)"; e.currentTarget.style.borderColor = "rgba(168,137,104,0.35)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(168,137,104,0.18)"; }}
              >
                <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd"/></svg>
                Search
                <kbd style={{ fontSize: 9, color: C.textLight, background: "rgba(168,137,104,0.08)", padding: "1px 5px", borderRadius: 4, border: `1px solid rgba(168,137,104,0.15)`, marginLeft: 2 }}>⌘K</kbd>
              </button>
 
              {/* ── Bell button — opens notifications dropdown ── */}
              <div style={{ position: "relative" }} ref={notifBtnRef}>
                <button
                  onClick={handleBellClick}
                  style={{ display: "flex", alignItems: "center", padding: "7px 10px", borderRadius: 8, background: showNotifications ? "rgba(168,137,104,0.08)" : "transparent", border: `1px solid ${showNotifications ? "rgba(168,137,104,0.3)" : C.border}`, cursor: "pointer", fontFamily: font, transition: "background 0.12s, border-color 0.12s" }}
                  onMouseEnter={e => { if (!showNotifications) { e.currentTarget.style.background = "rgba(168,137,104,0.06)"; e.currentTarget.style.borderColor = "rgba(168,137,104,0.35)"; } }}
                  onMouseLeave={e => { if (!showNotifications) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(168,137,104,0.18)"; } }}
                >
                  <svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor" style={{ color: C.textMuted }}>
                    <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/>
                  </svg>
                </button>
 
                {/* Unread badge — only shows when there are unread notifications */}
                {unreadCount > 0 && (
                  <div style={{ position: "absolute", top: 5, right: 7, minWidth: 16, height: 16, borderRadius: 10, background: C.danger, border: `1.5px solid ${C.bgCard}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 600, color: "#fff", padding: "0 3px", lineHeight: 1 }}>
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </div>
                )}
 
                {showNotifications && (
                  <NotificationsDropdown onClose={closeNotifications} />
                )}
              </div>
 
            </div>
          </div>
 
          {/* Page content */}
          <div style={{ flex: 1, overflowY: "auto", padding: "1.75rem", background: C.bgLight }}>
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
 
export default Layout;