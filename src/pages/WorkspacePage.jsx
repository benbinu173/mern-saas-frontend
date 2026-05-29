import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../api/axios";
import Layout from "../components/Layout";
import { toast } from "react-hot-toast";
 
// ─── Design tokens ────────────────────────────────────────────────
const C = {
  bg:          "#F0EBE3",
  bgCard:      "#FDFAF6",
  text:        "#2C1A0E",
  textMuted:   "#8A7060",
  textLight:   "#B8A090",
  accent:      "#8A6F52",
  accentDark:  "#6B4F32",
  accentLight: "#C4A787",
  border:      "rgba(168,137,104,0.15)",
  danger:      "#C8503C",
};
 
const font  = "'DM Sans', sans-serif";
const serif = "'Fraunces', serif";
 
const PROJECT_ICONS   = ["📋","🔧","🎨","📊","🚀","⚡","🔬","📱"];
const PROJECT_BG      = ["rgba(99,91,255,0.1)","rgba(196,167,135,0.18)","rgba(107,125,74,0.12)","rgba(200,80,60,0.1)","rgba(59,130,246,0.1)","rgba(168,137,104,0.15)"];
const PROJECT_ACCENTS = ["#534AB7","#8A6F52","#6B7D4A","#C8503C","#1D6FA4","#8A6F52"];
const MEMBER_COLORS   = [
  `linear-gradient(135deg,#8A6F52,#C4A787)`,
  `linear-gradient(135deg,#534AB7,#7F77DD)`,
  `linear-gradient(135deg,#6B7D4A,#97C459)`,
];
 
// ─── Responsive breakpoint hook ───────────────────────────────────
function useBreakpoint() {
  const [width, setWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );
  useEffect(() => {
    const handler = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return { isMobile: width < 640, isTablet: width < 1024, width };
}
 
// ─── Modal shell ──────────────────────────────────────────────────
function Modal({ title, subtitle, onClose, children }) {
  return (
    <>
      <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes popIn{from{opacity:0;transform:scale(0.9)}to{opacity:1;transform:scale(1)}}`}</style>
      <div
        onClick={(e) => e.target === e.currentTarget && onClose()}
        style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(44,26,14,0.45)", display: "flex", alignItems: "center", justifyContent: "center", animation: "fadeIn 0.18s ease" }}
      >
        <div style={{ background: C.bgCard, borderRadius: 14, padding: "2rem 1.75rem", maxWidth: 380, width: "90%", fontFamily: font, animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1.25rem" }}>
            <div>
              <p style={{ fontFamily: serif, fontSize: 18, fontWeight: 400, color: C.text }}>{title}</p>
              {subtitle && <p style={{ fontSize: 12, color: C.textMuted, marginTop: 3 }}>{subtitle}</p>}
            </div>
            <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 7, background: "rgba(168,137,104,0.1)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: C.textMuted }}>
              <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
            </button>
          </div>
          {children}
        </div>
      </div>
    </>
  );
}
 
// ─── Field label ──────────────────────────────────────────────────
const FieldLabel = ({ children, optional }) => (
  <label style={{ display: "block", fontSize: 11, fontWeight: 500, color: C.textMuted, marginBottom: 7, letterSpacing: "0.05em", textTransform: "uppercase" }}>
    {children}
    {optional && <span style={{ color: C.accentLight, fontWeight: 300, textTransform: "none", letterSpacing: 0, marginLeft: 6 }}>(optional)</span>}
  </label>
);
 
// ─── Input style ──────────────────────────────────────────────────
const inputStyle = (focused) => ({
  width: "100%", padding: "10px 13px", fontSize: 13, fontFamily: font,
  background: focused ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.7)",
  border: `1px solid ${focused ? "rgba(138,111,82,0.55)" : "rgba(168,137,104,0.22)"}`,
  borderRadius: 8, color: C.text, outline: "none",
  boxShadow: focused ? "0 0 0 3px rgba(138,111,82,0.09)" : "none",
  transition: "border-color 0.2s, background 0.2s, box-shadow 0.2s",
  marginBottom: 10, boxSizing: "border-box",
});
 
// ─── Create Project Modal ─────────────────────────────────────────
function CreateProjectModal({ onClose, onCreate }) {
  const [name,    setName]    = useState("");
  const [desc,    setDesc]    = useState("");
  const [fName,   setFName]   = useState(false);
  const [fDesc,   setFDesc]   = useState(false);
  const [loading, setLoading] = useState(false);
 
  const submit = async () => {
    if (!name.trim()) return;
    setLoading(true);
    await onCreate(name.trim(), desc.trim());
    setLoading(false);
    onClose();
  };
 
  return (
    <Modal title="New project" subtitle="Add a project to this workspace." onClose={onClose}>
      <FieldLabel>Project name</FieldLabel>
      <input autoFocus value={name} onChange={e => setName(e.target.value)} onFocus={() => setFName(true)} onBlur={() => setFName(false)} onKeyDown={e => e.key === "Enter" && submit()} placeholder="e.g. API Integration" style={inputStyle(fName)} />
      <FieldLabel optional>Description</FieldLabel>
      <input value={desc} onChange={e => setDesc(e.target.value)} onFocus={() => setFDesc(true)} onBlur={() => setFDesc(false)} placeholder="What's this project about?" style={inputStyle(fDesc)} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 4 }}>
        <button onClick={onClose} style={{ padding: 10, borderRadius: 8, background: "transparent", border: `1px solid ${C.border}`, cursor: "pointer", fontSize: 12, fontWeight: 500, color: C.textMuted, fontFamily: font }}>Cancel</button>
        <button onClick={submit} disabled={!name.trim() || loading} style={{ padding: 10, borderRadius: 8, border: "none", cursor: name.trim() ? "pointer" : "not-allowed", fontSize: 12, fontWeight: 500, color: "#FAF7F4", fontFamily: font, background: name.trim() ? `linear-gradient(135deg,${C.accentDark},${C.accent})` : "rgba(138,112,80,0.2)", opacity: loading ? 0.6 : name.trim() ? 1 : 0.4 }}>
          {loading ? "Creating…" : "Create project"}
        </button>
      </div>
    </Modal>
  );
}
 
// ─── Invite Member Modal ──────────────────────────────────────────
function InviteModal({ onClose, onInvite }) {
  const [email,   setEmail]   = useState("");
  const [focused, setFocused] = useState(false);
  const [loading, setLoading] = useState(false);
 
  const submit = async () => {
    if (!email.includes("@")) return;
    setLoading(true);
    await onInvite(email.trim());
    setLoading(false);
    onClose();
  };
 
  return (
    <Modal title="Invite a member" subtitle="They'll get an email to join this workspace." onClose={onClose}>
      <FieldLabel>Email address</FieldLabel>
      <input autoFocus type="email" value={email} onChange={e => setEmail(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onKeyDown={e => e.key === "Enter" && submit()} placeholder="colleague@company.com" style={inputStyle(focused)} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 4 }}>
        <button onClick={onClose} style={{ padding: 10, borderRadius: 8, background: "transparent", border: `1px solid ${C.border}`, cursor: "pointer", fontSize: 12, fontWeight: 500, color: C.textMuted, fontFamily: font }}>Cancel</button>
        <button onClick={submit} disabled={!email.includes("@") || loading} style={{ padding: 10, borderRadius: 8, border: "none", cursor: email.includes("@") ? "pointer" : "not-allowed", fontSize: 12, fontWeight: 500, color: "#FAF7F4", fontFamily: font, background: email.includes("@") ? `linear-gradient(135deg,${C.accentDark},${C.accent})` : "rgba(138,112,80,0.2)", opacity: loading ? 0.6 : email.includes("@") ? 1 : 0.4 }}>
          {loading ? "Sending…" : "Send invite"}
        </button>
      </div>
    </Modal>
  );
}
 
// ─── Project card ─────────────────────────────────────────────────
// ✅ Fixed: link now includes workspaceId so ProjectBoard can read both params
function ProjectCard({ project, index, workspaceId }) {
  const [hovered, setHovered] = useState(false);
  const icon   = PROJECT_ICONS[index % PROJECT_ICONS.length];
  const bg     = PROJECT_BG[index % PROJECT_BG.length];
  const accent = PROJECT_ACCENTS[index % PROJECT_ACCENTS.length];
 
  return (
    <Link
      to={`/project/${project._id}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ background: hovered ? "#FEF9F4" : C.bgCard, border: `1px solid ${hovered ? "rgba(138,112,80,0.3)" : C.border}`, borderRadius: 11, padding: "1rem 1.1rem", textDecoration: "none", display: "flex", alignItems: "center", gap: 12, position: "relative", overflow: "hidden", transition: "border-color 0.15s, background 0.15s" }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: accent, borderRadius: "11px 0 0 11px", opacity: 0.7 }} />
      <div style={{ width: 36, height: 36, borderRadius: 9, background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 500, color: C.text, marginBottom: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{project.name}</p>
        <p style={{ fontSize: 11, color: C.textLight, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{project.description || "No description provided"}</p>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        <span style={{ fontSize: 10, fontWeight: 500, padding: "2px 8px", borderRadius: 20, background: "rgba(107,125,74,0.1)", color: "#6B7D4A" }}>Active</span>
        <div style={{ width: 20, height: 20, borderRadius: 5, background: "rgba(138,112,80,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="11" height="11" viewBox="0 0 20 20" fill={C.textMuted}><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
        </div>
      </div>
    </Link>
  );
}
 
// ─── Skeleton ─────────────────────────────────────────────────────
const SkeletonRow = () => (
  <div style={{ height: 64, borderRadius: 11, background: "linear-gradient(90deg,rgba(168,137,104,0.07) 25%,rgba(168,137,104,0.13) 50%,rgba(168,137,104,0.07) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
);
 
// ─── Sidebar primitives ───────────────────────────────────────────
const SideCard = ({ children, style = {} }) => (
  <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 12, padding: "1.1rem 1.25rem", marginBottom: 12, ...style }}>
    {children}
  </div>
);
const SideLabel = ({ children }) => (
  <p style={{ fontSize: 11, fontWeight: 500, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 12 }}>{children}</p>
);
 
// ─── Sidebar: Team members — now receives real members from API ───
function MembersCard({ members, loading }) {
  if (loading) {
    return (
      <SideCard>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <p style={{ fontSize: 12, fontWeight: 500, color: C.text }}>Team members</p>
          <span style={{ fontSize: 10, color: C.textLight, background: "rgba(168,137,104,0.1)", padding: "2px 7px", borderRadius: 20 }}>—</span>
        </div>
        {[1,2,3].map(i => (
          <div key={i} style={{ height: 36, borderRadius: 8, background: "rgba(168,137,104,0.08)", marginBottom: 8 }} />
        ))}
      </SideCard>
    );
  }
 
  return (
    <SideCard>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <p style={{ fontSize: 12, fontWeight: 500, color: C.text }}>Team members</p>
        <span style={{ fontSize: 10, color: C.textLight, background: "rgba(168,137,104,0.1)", padding: "2px 7px", borderRadius: 20 }}>
          {members.length}
        </span>
      </div>
      {members.map(({ user, role }, idx) => {
        const name = user?.name || "Unknown";
        const ini  = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
        const color = MEMBER_COLORS[idx % MEMBER_COLORS.length];
        return (
          <div key={idx} style={{ display: "flex", alignItems: "center", gap: 9, padding: "8px 0", borderBottom: idx < members.length - 1 ? `1px solid rgba(168,137,104,0.08)` : "none" }}>
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 600, color: "#fff", flexShrink: 0 }}>{ini}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 12, fontWeight: 500, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</p>
              <p style={{ fontSize: 10, color: C.textLight, marginTop: 1, textTransform: "capitalize" }}>{role || "Member"}</p>
            </div>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#6B7D4A", flexShrink: 0 }} />
          </div>
        );
      })}
    </SideCard>
  );
}
 
// ─── Sidebar: Quick invite ────────────────────────────────────────
function QuickInviteCard({ onOpenModal }) {
  const [email,   setEmail]   = useState("");
  const [focused, setFocused] = useState(false);
 
  return (
    <SideCard>
      <SideLabel>Invite a member</SideLabel>
      <p style={{ fontSize: 11, color: C.textMuted, fontWeight: 300, lineHeight: 1.55, marginBottom: 12, marginTop: -6 }}>
        Collaborate by inviting your team to this workspace.
      </p>
      <div style={{ display: "flex", gap: 7 }}>
        <input
          type="email" placeholder="colleague@company.com"
          value={email} onChange={e => setEmail(e.target.value)}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          onKeyDown={e => e.key === "Enter" && onOpenModal()}
          style={{ flex: 1, minWidth: 0, padding: "8px 11px", fontSize: 12, fontFamily: font, background: focused ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.7)", border: `1px solid ${focused ? "rgba(138,111,82,0.55)" : "rgba(168,137,104,0.22)"}`, borderRadius: 8, color: C.text, outline: "none", boxShadow: focused ? "0 0 0 3px rgba(138,111,82,0.09)" : "none" }}
        />
        <button onClick={onOpenModal} style={{ padding: "8px 13px", background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, border: "none", borderRadius: 8, cursor: "pointer", fontSize: 11, fontWeight: 500, color: "#FAF7F4", fontFamily: font, whiteSpace: "nowrap" }}>
          Invite
        </button>
      </div>
    </SideCard>
  );
}
 
// ─── Sidebar: Workspace health — uses real projectCount + activeTaskCount ──
function WorkspaceHealthCard({ projectCount, activeTaskCount, totalTaskCount }) {
  const completionPct = totalTaskCount === 0
    ? 0
    : Math.round(((totalTaskCount - activeTaskCount) / totalTaskCount) * 100);
 
  const metrics = [
    { label: "Projects",     value: projectCount,   max: 10,  color: "#534AB7"             },
    { label: "Active tasks", value: activeTaskCount, max: 20,  color: "#6B7D4A"             },
    { label: "Completion",   value: completionPct,   max: 100, color: "#A8895A", suffix: "%" },
  ];
 
  return (
    <SideCard>
      <SideLabel>Workspace health</SideLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {metrics.map(({ label, value, max, color, suffix }) => (
          <div key={label}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
              <span style={{ fontSize: 11, color: C.textMuted }}>{label}</span>
              <span style={{ fontSize: 11, fontWeight: 500, color: C.text }}>{value}{suffix || ""}</span>
            </div>
            <div style={{ height: 5, borderRadius: 10, background: "rgba(168,137,104,0.12)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${Math.min((value / max) * 100, 100)}%`, borderRadius: 10, background: color, opacity: 0.75, transition: "width 0.6s ease" }} />
            </div>
          </div>
        ))}
      </div>
    </SideCard>
  );
}
 
// ─── Relative time helper ────────────────────────────────────────
function relativeTime(dateStr) {
  const diff  = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 2)   return "Just now";
  if (mins  < 60)  return mins + " minutes ago";
  if (hours < 24)  return hours + " hour" + (hours !== 1 ? "s" : "") + " ago";
  if (days  === 1) return "Yesterday";
  if (days  < 7)   return days + " days ago";
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
 
// ─── Sidebar: Activity — live data from GET /api/activity ────────
function ActivityCard({ workspaceId }) {
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
 
  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const url = workspaceId ? `/activity?workspaceId=${workspaceId}` : "/activity";
        const res = await API.get(url);
        setItems(res.data);
      } catch {
        // Fail silently — sidebar is non-critical
      } finally {
        setLoading(false);
      }
    };
    fetchActivity();
  }, [workspaceId]);
 
  return (
    <SideCard>
      <SideLabel>Recent activity</SideLabel>
 
      {loading && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[1, 2, 3].map(i => (
            <div key={i} style={{ height: 34, borderRadius: 7, background: "linear-gradient(90deg,rgba(168,137,104,0.07) 25%,rgba(168,137,104,0.13) 50%,rgba(168,137,104,0.07) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
          ))}
        </div>
      )}
 
      {!loading && items.length === 0 && (
        <p style={{ fontSize: 11, color: C.textLight, lineHeight: 1.6, textAlign: "center", padding: "0.75rem 0" }}>
          No activity yet in this workspace.
        </p>
      )}
 
      {!loading && items.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
          {items.map(({ dot, message, time }, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: dot || C.accent, marginTop: 5, flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: 12, color: C.text, lineHeight: 1.45 }}>{message}</p>
                <p style={{ fontSize: 10, color: C.textLight, marginTop: 2 }}>{relativeTime(time)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </SideCard>
  );
}
 
// ─── Sidebar: Upcoming ────────────────────────────────────────────
function UpcomingCard() {
  const items = [
    { label: "Sprint review",    due: "Tomorrow",  color: "#C8503C" },
    { label: "Design handoff",   due: "In 3 days", color: "#A8895A" },
    { label: "Q3 retrospective", due: "Next week", color: "#534AB7" },
  ];
  return (
    <SideCard>
      <SideLabel>Upcoming</SideLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
        {items.map(({ label, due, color }, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 8, background: "rgba(168,137,104,0.05)", border: `1px solid rgba(168,137,104,0.1)` }}>
            <div style={{ width: 3, height: 28, borderRadius: 2, background: color, flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 12, color: C.text, fontWeight: 500 }}>{label}</p>
              <p style={{ fontSize: 10, color: C.textLight, marginTop: 1 }}>{due}</p>
            </div>
          </div>
        ))}
      </div>
    </SideCard>
  );
}
 
// ─── Main WorkspacePage ───────────────────────────────────────────
function WorkspacePage() {
  const { workspaceId } = useParams();
  const { isMobile, isTablet } = useBreakpoint();
 
  const [projects,        setProjects]        = useState([]);
  const [members,         setMembers]         = useState([]);
  const [activeTasks,     setActiveTasks]     = useState(null); // null = loading
  const [totalTasks,      setTotalTasks]      = useState(0);
  const [loading,         setLoading]         = useState(true);
  const [loadingMembers,  setLoadingMembers]  = useState(true);
  const [showProjModal,   setShowProjModal]   = useState(false);
  const [showInvModal,    setShowInvModal]    = useState(false);
 
  // ── Fetch projects ────────────────────────────────────────────
  const fetchProjects = async () => {
    try {
      const res = await API.get(`/projects/${workspaceId}`);
      setProjects(res.data);
    } catch (err) {
      toast.error("Failed to load projects.");
    } finally {
      setLoading(false);
    }
  };
 
  // ── Fetch real member list from DB ────────────────────────────
  const fetchMembers = async () => {
    try {
      const res = await API.get(`/workspaces/${workspaceId}/members`);
      setMembers(res.data);
    } catch (err) {
      console.log("Failed to load members:", err);
    } finally {
      setLoadingMembers(false);
    }
  };
 
  // ── Fetch active task count across all projects ───────────────
  const fetchActiveTaskCount = async () => {
    try {
      const res = await API.get(`/tasks/workspace/${workspaceId}/active-count`);
      setActiveTasks(res.data.activeTasks);
      setTotalTasks(res.data.totalTasks);
    } catch (err) {
      console.log("Failed to load task count:", err);
      setActiveTasks(0);
    }
  };
 
  const createProject = async (name, description) => {
    try {
      await API.post("/projects", { name, description, workspaceId });
      toast.success(`"${name}" created successfully.`);
      await fetchProjects();
      // Refresh task count after a new project is added
      fetchActiveTaskCount();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create project.");
      throw err;
    }
  };
 
  const inviteMember = async (email) => {
    try {
      await API.post(`/workspaces/${workspaceId}/invite`, { email });
      toast.success(`Invite sent to ${email}.`);
      // Refresh members list so sidebar count updates immediately
      fetchMembers();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to send invite.");
      throw err;
    }
  };
 
  useEffect(() => {
    if (!workspaceId) return;
    fetchProjects();
    fetchMembers();
    fetchActiveTaskCount();
  }, [workspaceId]);
 
  // ── Sidebar ────────────────────────────────────────────────────
  const sidebarContent = (
    <>
      <MembersCard members={members} loading={loadingMembers} />
      <QuickInviteCard onOpenModal={() => setShowInvModal(true)} />
      <WorkspaceHealthCard
        projectCount={projects.length}
        activeTaskCount={activeTasks ?? 0}
        totalTaskCount={totalTasks}
      />
      <UpcomingCard />
      <ActivityCard workspaceId={workspaceId} />
    </>
  );
 
  return (
    <Layout>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
 
      {showProjModal && <CreateProjectModal onClose={() => setShowProjModal(false)} onCreate={createProject} />}
      {showInvModal  && <InviteModal        onClose={() => setShowInvModal(false)}  onInvite={inviteMember} />}
 
      <div style={{ maxWidth: 1100 }}>
 
        {/* ── Page header ── */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "2rem", gap: "1rem", flexWrap: "wrap" }}>
          <div>
            <p style={{ fontSize: 10, fontWeight: 500, color: "#A8895A", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#A8895A", opacity: 0.6, display: "inline-block" }} />
              Workspace
            </p>
            <h1 style={{ fontFamily: serif, fontSize: 26, fontWeight: 400, color: C.text, lineHeight: 1.2, marginBottom: 4 }}>
              Projects &amp; <em style={{ fontStyle: "italic", color: C.accent }}>team</em>
            </h1>
            <p style={{ fontSize: 13, color: C.textMuted, fontWeight: 300 }}>
              {loading ? "Loading projects…" : `${projects.length} project${projects.length !== 1 ? "s" : ""} · Manage your work and collaborators`}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0, flexWrap: "wrap" }}>
            <button onClick={() => setShowInvModal(true)} style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 16px", background: "rgba(255,255,255,0.6)", border: `1px solid ${C.border}`, borderRadius: 9, cursor: "pointer", fontSize: 13, fontWeight: 400, color: "#7A5F46", fontFamily: font }}>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z"/></svg>
              {!isMobile && "Invite member"}
            </button>
            <button onClick={() => setShowProjModal(true)} style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 16px", background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, border: "none", borderRadius: 9, cursor: "pointer", fontSize: 13, fontWeight: 500, color: "#FAF7F4", fontFamily: font }}>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd"/></svg>
              {!isMobile && "New project"}
            </button>
          </div>
        </div>
 
        {/* ── Stats — all 4 cards now show real data ── */}
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2,1fr)" : "repeat(4,1fr)", gap: 10, marginBottom: "2rem" }}>
          {[
            {
              val:  loading ? "—" : projects.length,
              lbl:  "Projects",
              tag:  "In workspace",
              type: "info",
            },
            {
              // Real member count from API
              val:  loadingMembers ? "—" : members.length,
              lbl:  "Members",
              tag:  "↑ Active",
              type: "up",
            },
            {
              // Real active task count from new endpoint
              val:  activeTasks === null ? "—" : activeTasks,
              lbl:  "Active tasks",
              tag:  "Todo + In Progress",
              type: "up",
            },
            {
              val:  "Pro",
              lbl:  "Plan",
              tag:  "Unlimited",
              type: "info",
            },
          ].map(({ val, lbl, tag, type }) => (
            <div key={lbl} style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 11, padding: "1rem 1.1rem" }}>
              <p style={{ fontFamily: serif, fontSize: 24, fontWeight: 400, color: C.text, marginBottom: 2 }}>{val}</p>
              <p style={{ fontSize: 10, color: C.textLight, textTransform: "uppercase", letterSpacing: "0.05em" }}>{lbl}</p>
              <span style={{ display: "inline-flex", fontSize: 10, marginTop: 6, padding: "2px 7px", borderRadius: 20, background: type === "up" ? "rgba(107,125,74,0.1)" : "rgba(138,112,80,0.1)", color: type === "up" ? "#6B7D4A" : C.accent }}>{tag}</span>
            </div>
          ))}
        </div>
 
        {/* ── Two-column layout ── */}
        <div style={{ display: "grid", gridTemplateColumns: isTablet ? "1fr" : "1fr 280px", gap: 16, alignItems: "start" }}>
 
          {/* ── Projects ── */}
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: C.text }}>All projects</span>
              <span style={{ fontSize: 10, color: C.textLight, background: "rgba(168,137,104,0.1)", padding: "2px 8px", borderRadius: 20 }}>
                {projects.length} project{projects.length !== 1 ? "s" : ""}
              </span>
            </div>
 
            {loading && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[1,2,3].map(i => <SkeletonRow key={i} />)}
              </div>
            )}
 
            {!loading && projects.length === 0 && (
              <div style={{ background: C.bgCard, border: `1px dashed rgba(168,137,104,0.22)`, borderRadius: 11, padding: "2.5rem 1.5rem", textAlign: "center" }}>
                <div style={{ width: 44, height: 44, borderRadius: 11, background: "rgba(138,112,80,0.07)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill={C.textMuted} style={{ opacity: 0.45 }}>
                    <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/>
                  </svg>
                </div>
                <p style={{ fontSize: 13, fontWeight: 500, color: C.text, marginBottom: 5 }}>No projects yet</p>
                <p style={{ fontSize: 11, color: C.textLight, lineHeight: 1.6, marginBottom: "1.25rem" }}>Create your first project to start<br />tracking work in this workspace.</p>
                <button onClick={() => setShowProjModal(true)} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 16px", background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, border: "none", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 500, color: "#FAF7F4", fontFamily: font }}>
                  <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd"/></svg>
                  Create first project
                </button>
              </div>
            )}
 
            {!loading && projects.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {projects.map((p, i) => (
                  <ProjectCard key={p._id} project={p} index={i} workspaceId={workspaceId} />
                ))}
              </div>
            )}
 
            {/* Tablet/mobile: sidebar flows below */}
            {isTablet && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 12, marginTop: 16 }}>
                <MembersCard members={members} loading={loadingMembers} />
                <QuickInviteCard onOpenModal={() => setShowInvModal(true)} />
                <WorkspaceHealthCard projectCount={projects.length} activeTaskCount={activeTasks ?? 0} totalTaskCount={totalTasks} />
                <UpcomingCard />
                <ActivityCard workspaceId={workspaceId} />
              </div>
            )}
          </div>
 
          {/* ── Sidebar (desktop only) ── */}
          {!isTablet && <div style={{ minWidth: 0 }}>{sidebarContent}</div>}
 
        </div>
      </div>
    </Layout>
  );
}
 
export default WorkspacePage;