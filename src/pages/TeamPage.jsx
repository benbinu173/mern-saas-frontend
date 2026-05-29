import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import API from "../api/axios";
import { toast } from "react-hot-toast";
 
// ─── Design tokens ────────────────────────────────────────────────
const C = {
  bg:           "#F0EBE3",
  bgCard:       "#FDFAF6",
  text:         "#2C1A0E",
  textMuted:    "#8A7060",
  textLight:    "#B8A090",
  accent:       "#8A6F52",
  accentDark:   "#6B4F32",
  accentLight:  "#C4A787",
  border:       "rgba(168,137,104,0.15)",
  borderFocus:  "rgba(138,111,82,0.55)",
  danger:       "#C8503C",
  dangerBg:     "rgba(200,80,60,0.07)",
  dangerBorder: "rgba(200,80,60,0.18)",
};
 
const font  = "'DM Sans', sans-serif";
const serif = "'Fraunces', serif";
 
const MEMBER_COLORS = [
  "linear-gradient(135deg,#8A6F52,#C4A787)",
  "linear-gradient(135deg,#534AB7,#7F77DD)",
  "linear-gradient(135deg,#6B7D4A,#97C459)",
  "linear-gradient(135deg,#C8503C,#E88A7A)",
  "linear-gradient(135deg,#1D6FA4,#5AA3D0)",
  "linear-gradient(135deg,#A8895A,#D4B87A)",
];
 
// ─── Responsive hook ──────────────────────────────────────────────
function useBreakpoint() {
  const [width, setWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );
  useEffect(() => {
    const handler = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return { isMobile: width < 640, isTablet: width < 1080, width };
}
 
// ─── Primitives ───────────────────────────────────────────────────
const inputStyle = (focused) => ({
  width: "100%", padding: "10px 13px", fontSize: 13, fontFamily: font,
  background: focused ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.7)",
  border: `1px solid ${focused ? C.borderFocus : "rgba(168,137,104,0.22)"}`,
  borderRadius: 8, color: C.text, outline: "none",
  boxShadow: focused ? "0 0 0 3px rgba(138,111,82,0.09)" : "none",
  transition: "border-color 0.2s, background 0.2s, box-shadow 0.2s",
  boxSizing: "border-box",
});
 
const SideCard = ({ children, style = {} }) => (
  <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 12, padding: "1.1rem 1.25rem", marginBottom: 12, ...style }}>
    {children}
  </div>
);
 
const SideLabel = ({ children }) => (
  <p style={{ fontSize: 11, fontWeight: 500, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 12 }}>{children}</p>
);
 
// ─── Invite modal ─────────────────────────────────────────────────
function InviteModal({ workspaces, onClose, onInvited }) {
  const [email,       setEmail]       = useState("");
  const [workspaceId, setWorkspaceId] = useState(workspaces[0]?._id || "");
  const [fEmail,      setFEmail]      = useState(false);
  const [fWs,         setFWs]         = useState(false);
  const [loading,     setLoading]     = useState(false);
 
  // Sync default workspace if workspaces prop updates after mount
  useEffect(() => {
    if (!workspaceId && workspaces.length > 0) {
      setWorkspaceId(workspaces[0]._id);
    }
  }, [workspaces]);
 
  const submit = async () => {
    if (!email.includes("@") || !workspaceId) return;
    setLoading(true);
    try {
      await API.post(`/workspaces/${workspaceId}/invite`, { email: email.trim() });
      toast.success(`Invite sent to ${email.trim()}.`);
      onInvited();
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to send invite.");
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <>
      <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes popIn{from{opacity:0;transform:scale(0.9)}to{opacity:1;transform:scale(1)}}`}</style>
      <div
        onClick={(e) => e.target === e.currentTarget && onClose()}
        style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(44,26,14,0.45)", display: "flex", alignItems: "center", justifyContent: "center", animation: "fadeIn 0.18s ease" }}
      >
        <div style={{ background: C.bgCard, borderRadius: 14, padding: "2rem 1.75rem", maxWidth: 400, width: "90%", fontFamily: font, animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1.25rem" }}>
            <div>
              <p style={{ fontFamily: serif, fontSize: 18, fontWeight: 400, color: C.text }}>Invite a teammate</p>
              <p style={{ fontSize: 12, color: C.textMuted, marginTop: 3 }}>They'll be added to the selected workspace.</p>
            </div>
            <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 7, background: "rgba(168,137,104,0.1)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: C.textMuted }}>
              <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
            </button>
          </div>
 
          <label style={{ display: "block", fontSize: 11, fontWeight: 500, color: C.textMuted, marginBottom: 7, letterSpacing: "0.06em", textTransform: "uppercase" }}>Email address</label>
          <input
            autoFocus type="email" placeholder="colleague@company.com"
            value={email} onChange={e => setEmail(e.target.value)}
            onFocus={() => setFEmail(true)} onBlur={() => setFEmail(false)}
            onKeyDown={e => e.key === "Enter" && submit()}
            style={{ ...inputStyle(fEmail), marginBottom: 14 }}
          />
 
          <label style={{ display: "block", fontSize: 11, fontWeight: 500, color: C.textMuted, marginBottom: 7, letterSpacing: "0.06em", textTransform: "uppercase" }}>Add to workspace</label>
          <select
            value={workspaceId} onChange={e => setWorkspaceId(e.target.value)}
            onFocus={() => setFWs(true)} onBlur={() => setFWs(false)}
            style={{ ...inputStyle(fWs), appearance: "none", cursor: "pointer", marginBottom: 20 }}
          >
            {workspaces.map(ws => (
              <option key={ws._id} value={ws._id}>{ws.name}</option>
            ))}
          </select>
 
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button onClick={onClose} style={{ padding: 10, borderRadius: 8, background: "transparent", border: `1px solid ${C.border}`, cursor: "pointer", fontSize: 12, fontWeight: 500, color: C.textMuted, fontFamily: font }}>Cancel</button>
            <button
              onClick={submit} disabled={!email.includes("@") || !workspaceId || loading}
              style={{ padding: 10, borderRadius: 8, border: "none", cursor: email.includes("@") ? "pointer" : "not-allowed", fontSize: 12, fontWeight: 500, color: "#FAF7F4", fontFamily: font, background: email.includes("@") ? `linear-gradient(135deg,${C.accentDark},${C.accent})` : "rgba(138,112,80,0.2)", opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Sending…" : "Send invite"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
 
// ─── Remove confirm modal ─────────────────────────────────────────
function RemoveModal({ member, workspaceId, onClose, onRemoved }) {
  const [loading, setLoading] = useState(false);
 
  const confirm = async () => {
    setLoading(true);
    try {
      await API.delete(`/team/${workspaceId}/members/${member.user._id}`);
      toast.success(`${member.user.name} removed.`);
      onRemoved();
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to remove member.");
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <>
      <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes popIn{from{opacity:0;transform:scale(0.88)}to{opacity:1;transform:scale(1)}}`}</style>
      <div onClick={(e) => e.target === e.currentTarget && onClose()} style={{ position: "fixed", inset: 0, zIndex: 110, background: "rgba(44,26,14,0.45)", display: "flex", alignItems: "center", justifyContent: "center", animation: "fadeIn 0.18s ease" }}>
        <div style={{ background: C.bgCard, borderRadius: 14, padding: "2rem 1.75rem", maxWidth: 320, width: "90%", textAlign: "center", fontFamily: font, animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)" }}>
          <div style={{ width: 48, height: 48, borderRadius: "50%", background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill={C.danger}><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
          </div>
          <p style={{ fontFamily: serif, fontSize: 16, fontWeight: 400, color: C.text, marginBottom: 6 }}>Remove {member.user.name}?</p>
          <p style={{ fontSize: 12, color: C.textMuted, lineHeight: 1.6, marginBottom: "1.5rem" }}>
            They'll lose access to this workspace and all its projects.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button onClick={onClose} style={{ padding: 10, borderRadius: 8, background: "transparent", border: `1px solid ${C.border}`, cursor: "pointer", fontSize: 12, fontWeight: 500, color: C.textMuted, fontFamily: font }}>Cancel</button>
            <button onClick={confirm} disabled={loading} style={{ padding: 10, borderRadius: 8, background: C.danger, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 500, color: "#fff", fontFamily: font, opacity: loading ? 0.7 : 1 }}>
              {loading ? "Removing…" : "Remove"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
 
// ─── Member card ──────────────────────────────────────────────────
function MemberCard({ member, index, onRemove, onRoleChange }) {
  const [menuOpen,   setMenuOpen]   = useState(false);
  const [showRemove, setShowRemove] = useState(false);
  const [removing,   setRemoving]   = useState(false);
 
  const { user, role, workspaces } = member;
  const ini     = user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  const color   = MEMBER_COLORS[index % MEMBER_COLORS.length];
  const isAdmin = role === "admin";
 
  const handleRoleToggle = async (wsId) => {
    const newRole = role === "admin" ? "member" : "admin";
    try {
      await API.put(`/team/${wsId}/members/${user._id}/role`, { role: newRole });
      toast.success(`${user.name} is now a${newRole === "admin" ? "n admin" : " member"}.`);
      onRoleChange();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update role.");
    }
    setMenuOpen(false);
  };
 
  return (
    <>
      {showRemove && (
        <RemoveModal
          member={member}
          workspaceId={workspaces[0]?._id}
          onClose={() => setShowRemove(false)}
          onRemoved={onRemove}
        />
      )}
 
      <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 13, padding: "1.25rem 1.4rem", position: "relative", transition: "border-color 0.15s" }}>
        {/* Top accent bar */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: isAdmin ? `linear-gradient(90deg,${C.accentDark},${C.accent})` : "rgba(168,137,104,0.2)", borderRadius: "13px 13px 0 0" }} />
 
        {/* Header row */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 600, color: "#fff", flexShrink: 0 }}>{ini}</div>
            <div>
              <p style={{ fontSize: 14, fontWeight: 500, color: C.text, marginBottom: 2 }}>{user.name}</p>
              <p style={{ fontSize: 11, color: C.textLight }}>{user.email}</p>
            </div>
          </div>
 
          {/* Role badge + menu */}
          <div style={{ position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 10, fontWeight: 500, padding: "3px 9px", borderRadius: 20, background: isAdmin ? "rgba(138,112,80,0.12)" : "rgba(107,125,74,0.1)", color: isAdmin ? C.accent : "#6B7D4A", textTransform: "capitalize" }}>
                {role}
              </span>
              <button
                onClick={() => setMenuOpen(o => !o)}
                style={{ width: 26, height: 26, borderRadius: 6, background: "transparent", border: `1px solid ${C.border}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: C.textMuted }}
              >
                <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor"><path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z"/></svg>
              </button>
            </div>
 
            {menuOpen && (
              <div style={{ position: "absolute", top: 32, right: 0, zIndex: 20, background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 10, padding: "6px", minWidth: 170, boxShadow: "0 4px 20px rgba(44,26,14,0.1)" }}>
                <button
                  onClick={() => handleRoleToggle(workspaces[0]?._id)}
                  style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "8px 10px", borderRadius: 7, background: "transparent", border: "none", cursor: "pointer", fontSize: 12, color: C.text, fontFamily: font, textAlign: "left" }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(168,137,104,0.07)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <svg width="13" height="13" viewBox="0 0 20 20" fill={C.textMuted}><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/></svg>
                  Make {isAdmin ? "member" : "admin"}
                </button>
                <div style={{ height: 1, background: "rgba(168,137,104,0.1)", margin: "4px 0" }} />
                <button
                  onClick={() => { setMenuOpen(false); setShowRemove(true); }}
                  style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "8px 10px", borderRadius: 7, background: "transparent", border: "none", cursor: "pointer", fontSize: 12, color: C.danger, fontFamily: font, textAlign: "left" }}
                  onMouseEnter={e => e.currentTarget.style.background = C.dangerBg}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <svg width="13" height="13" viewBox="0 0 20 20" fill={C.danger}><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
                  Remove member
                </button>
              </div>
            )}
          </div>
        </div>
 
        {/* Workspace tags */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {workspaces.map(ws => (
            <span key={ws._id} style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: "rgba(138,112,80,0.08)", color: C.textMuted, border: `1px solid rgba(168,137,104,0.15)` }}>
              {ws.name}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
 
// ─── Skeleton card ────────────────────────────────────────────────
const SkeletonCard = () => (
  <div style={{ height: 120, borderRadius: 13, background: "linear-gradient(90deg,rgba(168,137,104,0.07) 25%,rgba(168,137,104,0.13) 50%,rgba(168,137,104,0.07) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
);
 
// ─── Sidebar: Role breakdown ──────────────────────────────────────
function RoleBreakdownCard({ members }) {
  const admins  = members.filter(m => m.role === "admin").length;
  const regular = members.filter(m => m.role === "member").length;
  const total   = members.length;
 
  const adminPct  = total === 0 ? 0 : Math.round((admins  / total) * 100);
  const memberPct = total === 0 ? 0 : Math.round((regular / total) * 100);
 
  return (
    <SideCard>
      <SideLabel>Role breakdown</SideLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {[
          { label: "Admins",  count: admins,  pct: adminPct,  color: C.accent  },
          { label: "Members", count: regular, pct: memberPct, color: "#534AB7" },
        ].map(({ label, count, pct, color }) => (
          <div key={label}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
              <span style={{ fontSize: 11, color: C.textMuted }}>{label}</span>
              <span style={{ fontSize: 11, fontWeight: 500, color: C.text }}>{count}</span>
            </div>
            <div style={{ height: 5, borderRadius: 10, background: "rgba(168,137,104,0.12)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${pct}%`, borderRadius: 10, background: color, opacity: 0.7, transition: "width 0.6s ease" }} />
            </div>
          </div>
        ))}
      </div>
    </SideCard>
  );
}
 
// ─── Sidebar: Quick invite ────────────────────────────────────────
function QuickInviteCard({ workspaces, onInvited }) {
  const [email,       setEmail]       = useState("");
  const [workspaceId, setWorkspaceId] = useState(workspaces[0]?._id || "");
  const [fEmail,      setFEmail]      = useState(false);
  const [loading,     setLoading]     = useState(false);
 
  // Sync default workspace selection when workspaces load asynchronously
  useEffect(() => {
    if (!workspaceId && workspaces.length > 0) {
      setWorkspaceId(workspaces[0]._id);
    }
  }, [workspaces]);
 
  const submit = async () => {
    if (!email.includes("@")) { toast.error("Enter a valid email address."); return; }
    if (!workspaceId)          { toast.error("Select a workspace first.");    return; }
    setLoading(true);
    try {
      await API.post(`/workspaces/${workspaceId}/invite`, { email: email.trim() });
      toast.success(`Invite sent to ${email.trim()}.`);
      setEmail("");
      onInvited();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to send invite.");
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <SideCard>
      <SideLabel>Invite a member</SideLabel>
      <p style={{ fontSize: 11, color: C.textMuted, fontWeight: 300, lineHeight: 1.55, marginBottom: 12, marginTop: -6 }}>
        Add someone to one of your workspaces.
      </p>
      <input
        type="email" placeholder="colleague@company.com"
        value={email} onChange={e => setEmail(e.target.value)}
        onFocus={() => setFEmail(true)} onBlur={() => setFEmail(false)}
        onKeyDown={e => e.key === "Enter" && submit()}
        style={{ ...inputStyle(fEmail), marginBottom: 8 }}
      />
      <select
        value={workspaceId} onChange={e => setWorkspaceId(e.target.value)}
        style={{ ...inputStyle(false), appearance: "none", cursor: "pointer", marginBottom: 10 }}
      >
        {workspaces.map(ws => (
          <option key={ws._id} value={ws._id}>{ws.name}</option>
        ))}
      </select>
      <button
        onClick={submit}
        disabled={!email.includes("@") || loading}
        style={{ width: "100%", padding: "9px 0", background: email.includes("@") ? `linear-gradient(135deg,${C.accentDark},${C.accent})` : "rgba(138,112,80,0.15)", border: "none", borderRadius: 8, cursor: email.includes("@") ? "pointer" : "not-allowed", fontSize: 12, fontWeight: 500, color: email.includes("@") ? "#FAF7F4" : C.textLight, fontFamily: font, opacity: loading ? 0.7 : 1 }}
      >
        {loading ? "Sending…" : "Send invite"}
      </button>
    </SideCard>
  );
}
 
// ─── Sidebar: Tips ────────────────────────────────────────────────
function TeamTipsCard() {
  return (
    <SideCard style={{ background: "linear-gradient(135deg, rgba(107,79,50,0.06), rgba(138,111,82,0.03))" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>💡</div>
        <p style={{ fontSize: 11, fontWeight: 500, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.06em" }}>Team tips</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[
          "Admins can invite, remove, and manage all members.",
          "Members are shown across all shared workspaces.",
          "Promote trusted teammates to admin for full access.",
        ].map((tip, i) => (
          <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: C.accentLight, marginTop: 5, flexShrink: 0 }} />
            <p style={{ fontSize: 11, color: C.textMuted, lineHeight: 1.55 }}>{tip}</p>
          </div>
        ))}
      </div>
    </SideCard>
  );
}
 
// ─── Main TeamPage ────────────────────────────────────────────────
function TeamPage() {
  const [members,    setMembers]    = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [search,     setSearch]     = useState("");
  const [fSearch,    setFSearch]    = useState(false);
  const [filterRole, setFilterRole] = useState("all");
  const { isMobile, isTablet } = useBreakpoint();
 
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
 
  const fetchTeam = async () => {
    setLoading(true);
    try {
      const res = await API.get("/team");
      setMembers(res.data.members);
      setWorkspaces(res.data.workspaces);
    } catch (err) {
      toast.error("Failed to load team.");
    } finally {
      setLoading(false);
    }
  };
 
  useEffect(() => { fetchTeam(); }, []);
 
  // Filter by search + role
  const filtered = members.filter(m => {
    const matchSearch = !search ||
      m.user.name.toLowerCase().includes(search.toLowerCase()) ||
      m.user.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === "all" || m.role === filterRole;
    return matchSearch && matchRole;
  });
 
  const admins  = members.filter(m => m.role === "admin").length;
  const regular = members.filter(m => m.role === "member").length;
 
  const sidebarPanels = (
    <>
      <QuickInviteCard workspaces={workspaces} onInvited={fetchTeam} />
      <RoleBreakdownCard members={members} />
      <TeamTipsCard />
    </>
  );
 
  return (
    <Layout>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
 
      {showInvite && workspaces.length > 0 && (
        <InviteModal workspaces={workspaces} onClose={() => setShowInvite(false)} onInvited={fetchTeam} />
      )}
 
      <div style={{ maxWidth: 1160 }}>
 
        {/* ── Page header ── */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "2rem", gap: "1rem", flexWrap: "wrap" }}>
          <div>
            <p style={{ fontSize: 10, fontWeight: 500, color: "#A8895A", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#A8895A", opacity: 0.6, display: "inline-block" }} />
              Team
            </p>
            <h1 style={{ fontFamily: serif, fontSize: 26, fontWeight: 400, color: C.text, lineHeight: 1.2, marginBottom: 4 }}>
              Your <em style={{ fontStyle: "italic", color: C.accent }}>teammates</em>
            </h1>
            <p style={{ fontSize: 13, color: C.textMuted, fontWeight: 300 }}>
              {loading ? "Loading team…" : `${members.length} member${members.length !== 1 ? "s" : ""} across ${workspaces.length} workspace${workspaces.length !== 1 ? "s" : ""}`}
            </p>
          </div>
          <button
            onClick={() => {
              if (workspaces.length === 0) {
                toast.error("Create a workspace first before inviting members.");
                return;
              }
              setShowInvite(true);
            }}
            style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 16px", background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, border: "none", borderRadius: 9, cursor: "pointer", fontSize: 13, fontWeight: 500, color: "#FAF7F4", fontFamily: font, flexShrink: 0 }}
          >
            <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z"/></svg>
            {!isMobile && "Invite member"}
          </button>
        </div>
 
        {/* ── Stats bar ── */}
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2,1fr)" : "repeat(4,1fr)", gap: 10, marginBottom: "2rem" }}>
          {[
            { val: loading ? "—" : members.length,    lbl: "Total members",  tag: "Across workspaces", type: "info" },
            { val: loading ? "—" : admins,            lbl: "Admins",         tag: "Full access",       type: "info" },
            { val: loading ? "—" : regular,           lbl: "Members",        tag: "↑ Collaborators",   type: "up"   },
            { val: loading ? "—" : workspaces.length, lbl: "Workspaces",     tag: "Shared",            type: "info" },
          ].map(({ val, lbl, tag, type }) => (
            <div key={lbl} style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 11, padding: "1rem 1.1rem" }}>
              <p style={{ fontFamily: serif, fontSize: 24, fontWeight: 400, color: C.text, marginBottom: 2 }}>{val}</p>
              <p style={{ fontSize: 10, color: C.textLight, textTransform: "uppercase", letterSpacing: "0.05em" }}>{lbl}</p>
              <span style={{ display: "inline-flex", fontSize: 10, marginTop: 6, padding: "2px 7px", borderRadius: 20, background: type === "up" ? "rgba(107,125,74,0.1)" : "rgba(138,112,80,0.1)", color: type === "up" ? "#6B7D4A" : C.accent }}>{tag}</span>
            </div>
          ))}
        </div>
 
        {/* ── Two-column layout ── */}
        <div style={{ display: "grid", gridTemplateColumns: isTablet ? "1fr" : "1fr 270px", gap: 20, alignItems: "start" }}>
 
          {/* ── Left: member grid ── */}
          <div style={{ minWidth: 0 }}>
 
            {/* Search + filter bar */}
            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 180, position: "relative" }}>
                <svg width="13" height="13" viewBox="0 0 20 20" fill={C.textLight} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd"/>
                </svg>
                <input
                  placeholder="Search by name or email…"
                  value={search} onChange={e => setSearch(e.target.value)}
                  onFocus={() => setFSearch(true)} onBlur={() => setFSearch(false)}
                  style={{ ...inputStyle(fSearch), paddingLeft: 32, marginBottom: 0 }}
                />
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                {["all", "admin", "member"].map(r => (
                  <button
                    key={r} onClick={() => setFilterRole(r)}
                    style={{ padding: "9px 14px", borderRadius: 8, border: `1px solid ${filterRole === r ? "rgba(138,112,80,0.4)" : C.border}`, background: filterRole === r ? "rgba(138,112,80,0.08)" : "transparent", fontSize: 12, fontWeight: filterRole === r ? 500 : 400, color: filterRole === r ? C.text : C.textMuted, cursor: "pointer", fontFamily: font, textTransform: "capitalize", transition: "all 0.12s" }}
                  >
                    {r === "all" ? "All" : r === "admin" ? "Admins" : "Members"}
                  </button>
                ))}
              </div>
            </div>
 
            {/* Section label */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: C.text }}>
                {filterRole === "all" ? "All members" : filterRole === "admin" ? "Admins" : "Members"}
              </span>
              <span style={{ fontSize: 10, color: C.textLight, background: "rgba(168,137,104,0.1)", padding: "2px 8px", borderRadius: 20 }}>
                {filtered.length} shown
              </span>
            </div>
 
            {/* Loading skeleton */}
            {loading && (
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill,minmax(280px,1fr))", gap: 12 }}>
                {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
              </div>
            )}
 
            {/* Empty state */}
            {!loading && filtered.length === 0 && (
              <div style={{ background: C.bgCard, border: `1px dashed rgba(168,137,104,0.22)`, borderRadius: 12, padding: "3rem 2rem", textAlign: "center" }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(138,112,80,0.08)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
                  <svg width="22" height="22" viewBox="0 0 20 20" fill={C.textMuted} style={{ opacity: 0.45 }}>
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"/>
                  </svg>
                </div>
                <p style={{ fontSize: 13, fontWeight: 500, color: C.text, marginBottom: 5 }}>
                  {search ? "No members match your search" : "No teammates yet"}
                </p>
                <p style={{ fontSize: 11, color: C.textLight, lineHeight: 1.6, marginBottom: "1.25rem" }}>
                  {search ? "Try a different name or email." : "Invite teammates to start collaborating across your workspaces."}
                </p>
                {!search && (
                  <button onClick={() => setShowInvite(true)} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 16px", background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, border: "none", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 500, color: "#FAF7F4", fontFamily: font }}>
                    <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor"><path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z"/></svg>
                    Invite first teammate
                  </button>
                )}
              </div>
            )}
 
            {/* Member cards grid */}
            {!loading && filtered.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill,minmax(280px,1fr))", gap: 12 }}>
                {filtered.map((m, i) => (
                  <MemberCard
                    key={m.user._id}
                    member={m}
                    index={i}
                    onRemove={fetchTeam}
                    onRoleChange={fetchTeam}
                  />
                ))}
              </div>
            )}
 
            {/* Sidebar reflows below on tablet/mobile */}
            {isTablet && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 12, marginTop: 20 }}>
                <QuickInviteCard workspaces={workspaces} onInvited={fetchTeam} />
                <RoleBreakdownCard members={members} />
                <TeamTipsCard />
              </div>
            )}
          </div>
 
          {/* ── Right: sidebar (desktop only) ── */}
          {!isTablet && <div style={{ minWidth: 0 }}>{sidebarPanels}</div>}
 
        </div>
      </div>
    </Layout>
  );
}
 
export default TeamPage;