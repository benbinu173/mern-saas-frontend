import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import API from "../api/axios";
import { DndContext } from "@dnd-kit/core";
import TaskCard from "../components/TaskCard";
import Column from "../components/Column";
import socket from "../socket";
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
 
const STATUS_META = {
  "todo":        { label: "To Do",       color: "#534AB7", bg: "rgba(99,91,255,0.08)",  dot: "#534AB7" },
  "in-progress": { label: "In Progress", color: "#A8895A", bg: "rgba(168,137,104,0.1)", dot: "#A8895A" },
  "done":        { label: "Done",        color: "#6B7D4A", bg: "rgba(107,125,74,0.1)",  dot: "#6B7D4A" },
};
 
const MEMBER_COLORS = [
  "linear-gradient(135deg,#8A6F52,#C4A787)",
  "linear-gradient(135deg,#534AB7,#7F77DD)",
  "linear-gradient(135deg,#6B7D4A,#97C459)",
  "linear-gradient(135deg,#C8503C,#E88A7A)",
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
  return { isMobile: width < 640, isTablet: width < 1100, width };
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
        <div style={{ background: C.bgCard, borderRadius: 14, padding: "2rem 1.75rem", maxWidth: 420, width: "90%", fontFamily: font, animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)" }}>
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
 
// ─── Shared input style ───────────────────────────────────────────
const inputStyle = (focused) => ({
  width: "100%", padding: "10px 13px", fontSize: 13, fontFamily: font,
  background: focused ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.7)",
  border: `1px solid ${focused ? "rgba(138,111,82,0.55)" : "rgba(168,137,104,0.22)"}`,
  borderRadius: 8, color: C.text, outline: "none",
  boxShadow: focused ? "0 0 0 3px rgba(138,111,82,0.09)" : "none",
  transition: "border-color 0.2s, background 0.2s, box-shadow 0.2s",
  marginBottom: 10, boxSizing: "border-box",
});
 
// ─── Create Task Modal ────────────────────────────────────────────
function CreateTaskModal({ onClose, onCreate, members }) {
  const [title,       setTitle]       = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo,  setAssignedTo]  = useState("");
  const [priority,    setPriority]    = useState("medium");
  const [fTitle,      setFTitle]      = useState(false);
  const [fDesc,       setFDesc]       = useState(false);
  const [fAssign,     setFAssign]     = useState(false);
  const [loading,     setLoading]     = useState(false);
 
  const submit = async () => {
    if (!title.trim()) return;
    setLoading(true);
    await onCreate({ title: title.trim(), description: description.trim(), assignedTo, priority });
    setLoading(false);
    onClose();
  };
 
  const priorities = [
    { val: "low",    label: "Low",    color: "#6B7D4A" },
    { val: "medium", label: "Medium", color: "#A8895A" },
    { val: "high",   label: "High",   color: "#C8503C" },
  ];
 
  return (
    <Modal title="New task" subtitle="Add a task to this project board." onClose={onClose}>
      <FieldLabel>Task title</FieldLabel>
      <input autoFocus value={title} onChange={e => setTitle(e.target.value)} onFocus={() => setFTitle(true)} onBlur={() => setFTitle(false)} onKeyDown={e => e.key === "Enter" && submit()} placeholder="e.g. Design login page" style={inputStyle(fTitle)} />
      <FieldLabel optional>Description</FieldLabel>
      <input value={description} onChange={e => setDescription(e.target.value)} onFocus={() => setFDesc(true)} onBlur={() => setFDesc(false)} placeholder="What needs to be done?" style={inputStyle(fDesc)} />
      <FieldLabel optional>Priority</FieldLabel>
      <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
        {priorities.map(({ val, label, color }) => (
          <button key={val} onClick={() => setPriority(val)} style={{ flex: 1, padding: "7px 0", borderRadius: 7, border: `1px solid ${priority === val ? color : "rgba(168,137,104,0.2)"}`, background: priority === val ? `${color}18` : "transparent", color: priority === val ? color : C.textMuted, fontSize: 11, fontWeight: priority === val ? 500 : 400, cursor: "pointer", fontFamily: font, transition: "all 0.15s" }}>
            {label}
          </button>
        ))}
      </div>
      <FieldLabel optional>Assign to</FieldLabel>
      <select value={assignedTo} onChange={e => setAssignedTo(e.target.value)} onFocus={() => setFAssign(true)} onBlur={() => setFAssign(false)} style={{ ...inputStyle(fAssign), appearance: "none", cursor: "pointer" }}>
        <option value="">Unassigned</option>
        {members.map((member) => (
          <option key={member.user._id} value={member.user._id}>{member.user.name}</option>
        ))}
      </select>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 4 }}>
        <button onClick={onClose} style={{ padding: 10, borderRadius: 8, background: "transparent", border: `1px solid ${C.border}`, cursor: "pointer", fontSize: 12, fontWeight: 500, color: C.textMuted, fontFamily: font }}>Cancel</button>
        <button onClick={submit} disabled={!title.trim() || loading} style={{ padding: 10, borderRadius: 8, border: "none", cursor: title.trim() ? "pointer" : "not-allowed", fontSize: 12, fontWeight: 500, color: "#FAF7F4", fontFamily: font, background: title.trim() ? `linear-gradient(135deg,${C.accentDark},${C.accent})` : "rgba(138,112,80,0.2)", opacity: loading ? 0.6 : title.trim() ? 1 : 0.4 }}>
          {loading ? "Creating…" : "Create task"}
        </button>
      </div>
    </Modal>
  );
}
 
// ─── Column header ────────────────────────────────────────────────
function ColumnHeader({ statusKey, count }) {
  const meta = STATUS_META[statusKey];
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 7, height: 7, borderRadius: "50%", background: meta.dot, display: "inline-block" }} />
        <span style={{ fontSize: 12, fontWeight: 500, color: C.text, letterSpacing: "0.01em" }}>{meta.label}</span>
      </div>
      <span style={{ fontSize: 10, color: meta.color, background: meta.bg, padding: "2px 8px", borderRadius: 20, fontWeight: 500 }}>{count}</span>
    </div>
  );
}
 
// ─── Board column ─────────────────────────────────────────────────
function BoardColumn({ id, tasks }) {
  return (
    <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 12, padding: "1rem", minHeight: 280, display: "flex", flexDirection: "column" }}>
      <ColumnHeader statusKey={id} count={tasks.length} />
      <Column id={id} title="">
        <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
          {tasks.length === 0 && (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 100, border: "1px dashed rgba(168,137,104,0.2)", borderRadius: 8 }}>
              <p style={{ fontSize: 11, color: C.textLight }}>No tasks here</p>
            </div>
          )}
          {tasks.map((task) => <TaskCard key={task._id} task={task} />)}
        </div>
      </Column>
    </div>
  );
}
 
// ─── Skeleton ─────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div style={{ height: 72, borderRadius: 9, background: "linear-gradient(90deg,rgba(168,137,104,0.07) 25%,rgba(168,137,104,0.13) 50%,rgba(168,137,104,0.07) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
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
 
// ─── Sidebar: Assigned members ────────────────────────────────────
function AssignedMembersCard({ members }) {
  const display = members.length > 0 ? members.slice(0, 4) : [
    { user: { name: "Alex Kim"   } },
    { user: { name: "Ben Torres" } },
    { user: { name: "Sara Osei"  } },
  ];
  return (
    <SideCard>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <p style={{ fontSize: 12, fontWeight: 500, color: C.text }}>Assigned members</p>
        <span style={{ fontSize: 10, color: C.textLight, background: "rgba(168,137,104,0.1)", padding: "2px 7px", borderRadius: 20 }}>{display.length}</span>
      </div>
      {display.map(({ user }, idx) => {
        const ini = user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
        return (
          <div key={idx} style={{ display: "flex", alignItems: "center", gap: 9, padding: "7px 0", borderBottom: idx < display.length - 1 ? "1px solid rgba(168,137,104,0.08)" : "none" }}>
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: MEMBER_COLORS[idx % MEMBER_COLORS.length], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 600, color: "#fff", flexShrink: 0 }}>{ini}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 12, fontWeight: 500, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</p>
              <p style={{ fontSize: 10, color: C.textLight, marginTop: 1 }}>Member</p>
            </div>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#6B7D4A", flexShrink: 0 }} />
          </div>
        );
      })}
    </SideCard>
  );
}
 
// ─── Sidebar: Sprint progress ─────────────────────────────────────
function ProgressCard({ todo, progress, done }) {
  const total = todo + progress + done;
  const pct   = total === 0 ? 0 : Math.round((done / total) * 100);
  const segments = [
    { count: done,     color: "#6B7D4A", label: "Done"        },
    { count: progress, color: "#A8895A", label: "In Progress" },
    { count: todo,     color: "#534AB7", label: "To Do"       },
  ];
  const circumference = 2 * Math.PI * 22;
  return (
    <SideCard>
      <SideLabel>Sprint progress</SideLabel>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 14 }}>
        <div style={{ position: "relative", width: 56, height: 56, flexShrink: 0 }}>
          <svg width="56" height="56" viewBox="0 0 56 56">
            <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(168,137,104,0.12)" strokeWidth="6" />
            <circle cx="28" cy="28" r="22" fill="none" stroke="#6B7D4A" strokeWidth="6"
              strokeDasharray={`${circumference}`}
              strokeDashoffset={`${circumference * (1 - pct / 100)}`}
              strokeLinecap="round" transform="rotate(-90 28 28)"
              style={{ transition: "stroke-dashoffset 0.6s ease" }}
            />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: C.text }}>{pct}%</span>
          </div>
        </div>
        <div>
          <p style={{ fontSize: 13, fontWeight: 500, color: C.text, marginBottom: 2 }}>{pct}% complete</p>
          <p style={{ fontSize: 11, color: C.textLight }}>{done} of {total} tasks done</p>
        </div>
      </div>
      {total > 0 && (
        <div style={{ height: 6, borderRadius: 10, overflow: "hidden", display: "flex", gap: 2, marginBottom: 12 }}>
          {segments.filter(s => s.count > 0).map(({ count, color }) => (
            <div key={color} style={{ flex: count, background: color, opacity: 0.7 }} />
          ))}
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {segments.map(({ count, color, label }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: color }} />
              <span style={{ fontSize: 11, color: C.textMuted }}>{label}</span>
            </div>
            <span style={{ fontSize: 11, fontWeight: 500, color: C.text }}>{count}</span>
          </div>
        ))}
      </div>
    </SideCard>
  );
}
 
// ─── Sidebar: Upcoming deadlines ──────────────────────────────────
function DueDatesCard() {
  const items = [
    { label: "UI review",       due: "Today",     color: "#C8503C" },
    { label: "Backend handoff", due: "Tomorrow",  color: "#A8895A" },
    { label: "QA sign-off",     due: "In 4 days", color: "#534AB7" },
  ];
  return (
    <SideCard>
      <SideLabel>Upcoming deadlines</SideLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {items.map(({ label, due, color }, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 8, background: "rgba(168,137,104,0.04)", border: "1px solid rgba(168,137,104,0.1)" }}>
            <div style={{ width: 3, height: 28, borderRadius: 2, background: color, flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 12, fontWeight: 500, color: C.text }}>{label}</p>
              <p style={{ fontSize: 10, color: C.textLight, marginTop: 1 }}>{due}</p>
            </div>
            <span style={{ fontSize: 10, fontWeight: 500, color, background: `${color}18`, padding: "2px 7px", borderRadius: 20, whiteSpace: "nowrap" }}>{due}</span>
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
 
// ─── Sidebar: Activity feed — live from GET /api/activity ─────────
// Scoped to the current workspace so only this project's events show.
// workspaceId comes from useParams() in the parent and is passed as a prop.
function ActivityCard({ workspaceId, activityKey }) {
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
 
  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const url = workspaceId
          ? `/activity?workspaceId=${workspaceId}`
          : "/activity";
        const res = await API.get(url);
        setItems(res.data);
      } catch {
        // Fail silently — sidebar is non-critical
      } finally {
        setLoading(false);
      }
    };
    fetchActivity();
  }, [workspaceId, activityKey]); // re-fetch whenever activityKey bumps
 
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
          No activity yet in this project.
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
 
// ─── Main ProjectBoard ────────────────────────────────────────────
function ProjectBoard() {
  const { projectId, workspaceId } = useParams();
  const { isMobile, isTablet }     = useBreakpoint();
 
  const [tasks,         setTasks]         = useState([]);
  const [members,       setMembers]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [activityKey,   setActivityKey]   = useState(0);  // bump to re-fetch activity feed
 
  // ── FIX: wrap in useCallback so socket listener always has
  //         the latest projectId and never calls /tasks/undefined
  const fetchTasks = useCallback(async (silent = false) => {
    // Guard: do nothing if projectId is not yet available
    if (!projectId) return;
 
    if (!silent) setLoading(true);
    try {
      const res = await API.get(`/tasks/${projectId}`);
      setTasks(res.data);
    } catch (err) {
      toast.error("Failed to load tasks.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, [projectId]); // re-creates only when projectId actually changes
 
  const fetchMembers = useCallback(async () => {
    if (!workspaceId) return;
    try {
      const res = await API.get(`/workspaces/${workspaceId}/members`);
      setMembers(res.data);
    } catch (err) {
      console.log(err);
    }
  }, [workspaceId]);
 
  /* CREATE */
  const createTask = async ({ title, description, assignedTo, priority }) => {
    try {
      await API.post("/tasks", { title, description, projectId, assignedTo, priority });
      await fetchTasks(true);
      setActivityKey(k => k + 1); // refresh activity feed
      toast.success(`"${title}" created.`);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create task.");
      throw err;
    }
  };
 
  /* DRAG */
  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over) return;
    try {
      await API.put(`/tasks/${active.id}/status`, { status: over.id });
      await fetchTasks(true);
      setActivityKey(k => k + 1); // refresh activity feed
    } catch (err) {
      toast.error("Failed to update task status.");
    }
  };
 
  // ── FIX: depend on fetchTasks (which is stable via useCallback)
  //         so the socket listener always references the correct fetch fn
  useEffect(() => {
    if (!projectId) {
      setLoading(false);
      return;
    }
 
    // Initial load — show skeleton
    fetchTasks();
    fetchMembers();
 
    socket.emit("joinWorkspace", workspaceId);
 
    // Socket listener now always has fresh fetchTasks via useCallback
    socket.on("taskUpdated", () => fetchTasks(true));
 
    return () => {
      socket.off("taskUpdated");
    };
  }, [workspaceId, projectId, fetchTasks, fetchMembers]);
 
  /* FILTER */
  const todo     = tasks.filter((t) => t.status === "todo");
  const progress = tasks.filter((t) => t.status === "in-progress");
  const done     = tasks.filter((t) => t.status === "done");
 
  const sidebarCards = (
    <>
      <AssignedMembersCard members={members} />
      <ProgressCard todo={todo.length} progress={progress.length} done={done.length} />
      <DueDatesCard />
      <ActivityCard workspaceId={workspaceId} activityKey={activityKey} />
    </>
  );
 
  return (
    <Layout>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
 
      {showTaskModal && (
        <CreateTaskModal onClose={() => setShowTaskModal(false)} onCreate={createTask} members={members} />
      )}
 
      <div style={{ maxWidth: 1200 }}>
 
        {/* ── Page header ── */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "2rem", gap: "1rem", flexWrap: "wrap" }}>
          <div>
            <p style={{ fontSize: 10, fontWeight: 500, color: "#A8895A", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#A8895A", opacity: 0.6, display: "inline-block" }} />
              Project
            </p>
            <h1 style={{ fontFamily: serif, fontSize: 26, fontWeight: 400, color: C.text, lineHeight: 1.2, marginBottom: 4 }}>
              Task <em style={{ fontStyle: "italic", color: C.accent }}>board</em>
            </h1>
            <p style={{ fontSize: 13, color: C.textMuted, fontWeight: 300 }}>
              {loading ? "Loading tasks…" : `${tasks.length} task${tasks.length !== 1 ? "s" : ""} · Drag cards to update status`}
            </p>
          </div>
          <button
            onClick={() => setShowTaskModal(true)}
            style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 16px", background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, border: "none", borderRadius: 9, cursor: "pointer", fontSize: 13, fontWeight: 500, color: "#FAF7F4", fontFamily: font, flexShrink: 0 }}
          >
            <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd"/></svg>
            {!isMobile && "New task"}
          </button>
        </div>
 
        {/* ── Stats ── */}
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2,1fr)" : "repeat(4,1fr)", gap: 10, marginBottom: "2rem" }}>
          {[
            { val: loading ? "—" : tasks.length,    lbl: "Total",       tag: "All statuses", type: "info" },
            { val: loading ? "—" : todo.length,     lbl: "To Do",       tag: "Not started",  type: "info" },
            { val: loading ? "—" : progress.length, lbl: "In Progress", tag: "↑ Active",     type: "up"   },
            { val: loading ? "—" : done.length,     lbl: "Completed",   tag: "↑ Done",       type: "up"   },
          ].map(({ val, lbl, tag, type }) => (
            <div key={lbl} style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 11, padding: "1rem 1.1rem" }}>
              <p style={{ fontFamily: serif, fontSize: 24, fontWeight: 400, color: C.text, marginBottom: 2 }}>{val}</p>
              <p style={{ fontSize: 10, color: C.textLight, textTransform: "uppercase", letterSpacing: "0.05em" }}>{lbl}</p>
              <span style={{ display: "inline-flex", fontSize: 10, marginTop: 6, padding: "2px 7px", borderRadius: 20, background: type === "up" ? "rgba(107,125,74,0.1)" : "rgba(138,112,80,0.1)", color: type === "up" ? "#6B7D4A" : C.accent }}>{tag}</span>
            </div>
          ))}
        </div>
 
        {/* ── Two-column layout ── */}
        <div style={{ display: "grid", gridTemplateColumns: isTablet ? "1fr" : "1fr 272px", gap: 20, alignItems: "start" }}>
 
          {/* ── Board ── */}
          <div style={{ minWidth: 0 }}>
            {loading ? (
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3,1fr)", gap: 14 }}>
                {[1, 2, 3].map((col) => (
                  <div key={col} style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 12, padding: "1rem" }}>
                    <div style={{ height: 14, width: "55%", borderRadius: 6, background: "rgba(168,137,104,0.1)", marginBottom: 14 }} />
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {[1, 2].map(i => <SkeletonCard key={i} />)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <DndContext onDragEnd={handleDragEnd}>
                <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3,1fr)", gap: 14, alignItems: "start" }}>
                  <BoardColumn id="todo"        tasks={todo}     />
                  <BoardColumn id="in-progress" tasks={progress} />
                  <BoardColumn id="done"        tasks={done}     />
                </div>
              </DndContext>
            )}
 
            {isTablet && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 12, marginTop: 20 }}>
                <AssignedMembersCard members={members} />
                <ProgressCard todo={todo.length} progress={progress.length} done={done.length} />
                <DueDatesCard />
                <ActivityCard workspaceId={workspaceId} activityKey={activityKey} />
              </div>
            )}
          </div>
 
          {/* ── Sidebar: desktop only ── */}
          {!isTablet && <div style={{ minWidth: 0 }}>{sidebarCards}</div>}
 
        </div>
      </div>
    </Layout>
  );
}
 
export default ProjectBoard;