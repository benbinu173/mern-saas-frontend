import { useEffect, useState, useRef } from "react";
import API from "../api/axios";
import { Link, useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { toast } from "react-hot-toast";
 
// ─── Design tokens ───────────────────────────────────────────────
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
  borderFocus: "rgba(138,111,82,0.55)",
  danger:      "#C8503C",
  dangerBg:    "rgba(200,80,60,0.07)",
  dangerBorder:"rgba(200,80,60,0.18)",
};
 
const font  = "'DM Sans', sans-serif";
const serif = "'Fraunces', serif";
 
const WORKSPACE_ICONS  = ["🔷","🟤","🟢","🔶","🟣","⚡","🚀","🎯"];
const WORKSPACE_COLORS = [
  "rgba(99,91,255,0.1)", "rgba(196,167,135,0.18)", "rgba(107,125,74,0.12)",
  "rgba(200,80,60,0.1)", "rgba(168,137,104,0.15)", "rgba(59,130,246,0.1)",
];
const ACCENT_COLORS = ["#534AB7","#8A6F52","#6B7D4A","#C8503C","#8A6F52","#1D6FA4"];
 
// ─── Responsive hook ─────────────────────────────────────────────
function useBreakpoint() {
  const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const handler = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return { isMobile: width < 640, isTablet: width < 1024, width };
}
 
// ─── Intersection reveal hook ─────────────────────────────────────
function useReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}
 
// ─── Animated counter ────────────────────────────────────────────
function AnimatedNumber({ target, duration = 900 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (typeof target !== "number") return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setDisplay(Math.round(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return <>{typeof target === "number" ? display : target}</>;
}
 
// ─── Relative time helper ─────────────────────────────────────────
function relativeTime(dateStr) {
  const diff  = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 2)   return "Just now";
  if (mins  < 60)  return `${mins} minutes ago`;
  if (hours < 24)  return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
  if (days  === 1) return "Yesterday";
  if (days  < 7)   return `${days} days ago`;
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
 
// ─── Stat card ───────────────────────────────────────────────────
function StatCard({ value, label, tag, tagType = "info", animate = false }) {
  return (
    <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 12, padding: "1.25rem" }}>
      <p style={{ fontFamily: serif, fontSize: 28, fontWeight: 400, color: C.text, marginBottom: 3 }}>
        {animate && typeof value === "number" ? <AnimatedNumber target={value} /> : value}
      </p>
      <p style={{ fontSize: 11, color: C.textLight, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, marginTop: 8, padding: "2px 8px", borderRadius: 20, background: tagType === "up" ? "rgba(107,125,74,0.1)" : "rgba(138,112,80,0.1)", color: tagType === "up" ? "#6B7D4A" : C.accent }}>
        {tag}
      </span>
    </div>
  );
}
 
// ─── In-app Help / Docs modal ─────────────────────────────────────
// Shown when user clicks "View docs" in Quick Actions.
// Covers what Vela is and the key shortcuts/features.
function HelpModal({ onClose }) {
  const sections = [
    {
      title: "Getting started",
      color: "#534AB7",
      bg:    "rgba(99,91,255,0.08)",
      icon:  <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor"><path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0z"/></svg>,
      items: [
        "Create a workspace — your team's home. Give it a name and icon.",
        "Add projects inside each workspace to group related work.",
        "Invite teammates via email from the Team page.",
        "Create tasks and assign them to team members.",
      ],
    },
    {
      title: "Task board tips",
      color: "#6B7D4A",
      bg:    "rgba(107,125,74,0.08)",
      icon:  <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"/></svg>,
      items: [
        "Drag task cards between columns to update their status.",
        "To Do → In Progress → Done reflects your sprint flow.",
        "Real-time sync — teammates see your changes instantly.",
        "Stats bar updates live as you move tasks.",
      ],
    },
    {
      title: "Team & workspace",
      color: C.accent,
      bg:    "rgba(138,112,80,0.08)",
      icon:  <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"/></svg>,
      items: [
        "Admins can rename workspaces and manage all members.",
        "Promote a member to admin using the 3-dot menu on their card.",
        "Use the workspace 3-dot menu to rename or delete a workspace.",
        "Only the workspace owner can delete it — admins cannot.",
      ],
    },
    {
      title: "Settings",
      color: "#C8503C",
      bg:    "rgba(200,80,60,0.08)",
      icon:  <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd"/></svg>,
      items: [
        "Update your name, bio, and profile picture in Settings → Profile.",
        "Change your password any time under Settings → Security.",
        "Configure email and browser notification preferences.",
        "Account Health card shows what's still set up to complete.",
      ],
    },
  ];
 
  return (
    <>
      <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div
        onClick={(e) => e.target === e.currentTarget && onClose()}
        style={{ position: "fixed", inset: 0, zIndex: 110, background: "rgba(44,26,14,0.5)", display: "flex", alignItems: "center", justifyContent: "center", animation: "fadeIn 0.18s ease", padding: "1rem" }}
      >
        <div style={{ background: C.bgCard, borderRadius: 16, maxWidth: 680, width: "100%", maxHeight: "88vh", overflowY: "auto", fontFamily: font, animation: "slideUp 0.3s ease", boxShadow: "0 16px 48px rgba(44,26,14,0.18)" }}>
          {/* Header */}
          <div style={{ padding: "1.75rem 2rem 0", display: "flex", alignItems: "flex-start", justifyContent: "space-between", position: "sticky", top: 0, background: C.bgCard, zIndex: 1, paddingBottom: "1.25rem", borderBottom: `1px solid ${C.border}` }}>
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "3px 10px", borderRadius: 20, background: "rgba(138,112,80,0.1)", marginBottom: 8 }}>
                <svg width="11" height="11" viewBox="0 0 20 20" fill={C.accent}><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/></svg>
                <span style={{ fontSize: 10, fontWeight: 500, color: C.accent, letterSpacing: "0.06em", textTransform: "uppercase" }}>Help & docs</span>
              </div>
              <p style={{ fontFamily: serif, fontSize: 20, fontWeight: 400, color: C.text }}>
                How to use <em style={{ fontStyle: "italic", color: C.accent }}>Vela</em>
              </p>
            </div>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(168,137,104,0.1)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: C.textMuted, flexShrink: 0, marginTop: 4 }}>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
            </button>
          </div>
 
          {/* Sections */}
          <div style={{ padding: "1.5rem 2rem 2rem", display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 14 }}>
            {sections.map(({ title, color, bg, icon, items }) => (
              <div key={title} style={{ background: C.bg, borderRadius: 12, padding: "1.25rem", border: `1px solid ${C.border}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 14 }}>
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: bg, display: "flex", alignItems: "center", justifyContent: "center", color, flexShrink: 0 }}>
                    {icon}
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{title}</p>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {items.map((item, i) => (
                    <div key={i} style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
                      <div style={{ width: 5, height: 5, borderRadius: "50%", background: color, marginTop: 5, flexShrink: 0, opacity: 0.6 }} />
                      <p style={{ fontSize: 12, color: C.textMuted, lineHeight: 1.55 }}>{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
 
          {/* Footer CTA */}
          <div style={{ padding: "0 2rem 1.75rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <p style={{ fontSize: 11, color: C.textLight }}>More questions? Reach out to your workspace admin.</p>
            <button onClick={onClose} style={{ padding: "8px 18px", background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, border: "none", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 500, color: "#FAF7F4", fontFamily: font }}>
              Got it
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
 
// ─── About / Hero section ─────────────────────────────────────────
function AboutSection({ onGetStarted }) {
  const [heroRef, heroVisible] = useReveal(0.1);
  const [featRef, featVisible] = useReveal(0.1);
  const [howRef,  howVisible]  = useReveal(0.1);
 
  const features = [
    { icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z"/></svg>, color: "#534AB7", bg: "rgba(99,91,255,0.08)",   title: "Workspaces",        desc: "Organise your teams and projects into focused, dedicated workspaces — each with their own members and settings." },
    { icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"/></svg>, color: "#6B7D4A", bg: "rgba(107,125,74,0.08)",  title: "Task boards",       desc: "Drag and drop tasks across To Do, In Progress, and Done columns in real time — synced instantly across your whole team." },
    { icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"/></svg>, color: C.accent,  bg: "rgba(138,112,80,0.08)", title: "Team collaboration", desc: "Invite teammates, assign tasks, and manage roles across every workspace — all from a single unified team view." },
    { icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd"/></svg>, color: "#C8503C", bg: "rgba(200,80,60,0.08)",  title: "Smart settings",    desc: "Fine-tune your profile, notifications, security, and appearance preferences — all saved directly to your account." },
  ];
 
  const steps = [
    { n: "01", title: "Create a workspace", desc: "Start by creating a workspace for your team or project. Give it a name that reflects what you're building." },
    { n: "02", title: "Add projects",        desc: "Inside each workspace, create projects to group related work. Each project gets its own Kanban board." },
    { n: "03", title: "Invite your team",    desc: "Use the Team section to invite colleagues by email. Assign them as members or promote them to admin." },
    { n: "04", title: "Track & ship",        desc: "Create tasks, assign them to teammates, drag them across columns, and watch your progress in real time." },
  ];
 
  return (
    <div style={{ marginBottom: "3rem" }}>
      <div ref={heroRef} style={{ background: `linear-gradient(135deg, rgba(107,79,50,0.06) 0%, rgba(196,167,135,0.08) 50%, rgba(138,111,82,0.04) 100%)`, border: `1px solid rgba(168,137,104,0.2)`, borderRadius: 16, padding: "2.5rem 2rem", marginBottom: 16, position: "relative", overflow: "hidden", opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateY(0)" : "translateY(24px)", transition: "opacity 0.6s ease, transform 0.6s ease" }}>
        <div style={{ position: "absolute", right: -60, top: -60, width: 220, height: 220, borderRadius: "50%", border: "1px solid rgba(168,137,104,0.1)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", right: -30, top: -30, width: 140, height: 140, borderRadius: "50%", border: "1px solid rgba(168,137,104,0.08)", pointerEvents: "none" }} />
        <div style={{ position: "relative" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "4px 12px", borderRadius: 20, background: "rgba(138,112,80,0.1)", border: "1px solid rgba(138,112,80,0.2)", marginBottom: 16 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#6B7D4A" }} />
            <span style={{ fontSize: 11, fontWeight: 500, color: C.accent, letterSpacing: "0.04em" }}>Welcome to Vela</span>
          </div>
          <h2 style={{ fontFamily: serif, fontSize: 28, fontWeight: 400, color: C.text, lineHeight: 1.25, marginBottom: 12, maxWidth: 520 }}>
            The project manager built for <em style={{ fontStyle: "italic", color: C.accent }}>focused teams</em>
          </h2>
          <p style={{ fontSize: 13, color: C.textMuted, fontWeight: 300, lineHeight: 1.75, maxWidth: 560, marginBottom: "1.75rem" }}>
            Vela brings your team's work into one place. Create workspaces, manage projects with drag-and-drop Kanban boards, assign tasks to teammates, and stay in sync — all in real time.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button onClick={onGetStarted} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 20px", background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, border: "none", borderRadius: 9, cursor: "pointer", fontSize: 13, fontWeight: 500, color: "#FAF7F4", fontFamily: font }}>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd"/></svg>
              Create your first workspace
            </button>
            <Link to="/team" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 20px", background: "rgba(255,255,255,0.6)", border: `1px solid ${C.border}`, borderRadius: 9, textDecoration: "none", fontSize: 13, fontWeight: 400, color: C.textMuted, fontFamily: font }}>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"/></svg>
              Invite your team
            </Link>
          </div>
        </div>
      </div>
 
      <div ref={featRef} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 12, marginBottom: 16, opacity: featVisible ? 1 : 0, transform: featVisible ? "translateY(0)" : "translateY(20px)", transition: "opacity 0.6s ease 0.15s, transform 0.6s ease 0.15s" }}>
        {features.map(({ icon, color, bg, title, desc }, i) => (
          <div key={title} style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 12, padding: "1.25rem", opacity: featVisible ? 1 : 0, transform: featVisible ? "translateY(0)" : "translateY(16px)", transition: `opacity 0.5s ease ${0.1 + i * 0.08}s, transform 0.5s ease ${0.1 + i * 0.08}s` }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: bg, display: "flex", alignItems: "center", justifyContent: "center", color, marginBottom: 12 }}>{icon}</div>
            <p style={{ fontSize: 13, fontWeight: 500, color: C.text, marginBottom: 5 }}>{title}</p>
            <p style={{ fontSize: 11, color: C.textLight, lineHeight: 1.65 }}>{desc}</p>
          </div>
        ))}
      </div>
 
      <div ref={howRef} style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 13, padding: "1.75rem 2rem", opacity: howVisible ? 1 : 0, transform: howVisible ? "translateY(0)" : "translateY(20px)", transition: "opacity 0.6s ease 0.2s, transform 0.6s ease 0.2s" }}>
        <div style={{ marginBottom: "1.5rem" }}>
          <p style={{ fontSize: 10, fontWeight: 500, color: C.accent, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>How it works</p>
          <p style={{ fontFamily: serif, fontSize: 18, fontWeight: 400, color: C.text }}>Get up and running in <em style={{ fontStyle: "italic", color: C.accent }}>four steps</em></p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 20 }}>
          {steps.map(({ n, title, desc }, i) => (
            <div key={n} style={{ opacity: howVisible ? 1 : 0, transform: howVisible ? "translateY(0)" : "translateY(14px)", transition: `opacity 0.5s ease ${0.25 + i * 0.1}s, transform 0.5s ease ${0.25 + i * 0.1}s` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <span style={{ fontFamily: serif, fontSize: 22, fontWeight: 400, color: "rgba(138,112,80,0.25)", lineHeight: 1 }}>{n}</span>
                <p style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{title}</p>
              </div>
              <p style={{ fontSize: 11, color: C.textLight, lineHeight: 1.65, paddingLeft: 34 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
 
// ─── Delete confirm modal ─────────────────────────────────────────
function DeleteModal({ workspace, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState("");
 
  const handleDelete = async () => {
    if (confirm !== workspace.name) return;
    setLoading(true);
    try {
      await API.delete(`/workspaces/${workspace._id}`);
      toast.success(`"${workspace.name}" deleted.`);
      onDeleted(workspace._id);
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete workspace.");
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <>
      <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes popIn{from{opacity:0;transform:scale(0.88)}to{opacity:1;transform:scale(1)}}`}</style>
      <div onClick={(e) => e.target === e.currentTarget && onClose()} style={{ position: "fixed", inset: 0, zIndex: 110, background: "rgba(44,26,14,0.5)", display: "flex", alignItems: "center", justifyContent: "center", animation: "fadeIn 0.18s ease" }}>
        <div style={{ background: C.bgCard, borderRadius: 14, padding: "2rem 1.75rem", maxWidth: 380, width: "90%", fontFamily: font, animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)" }}>
          <div style={{ width: 48, height: 48, borderRadius: "50%", background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.25rem" }}>
            <svg width="22" height="22" viewBox="0 0 20 20" fill={C.danger}><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
          </div>
          <p style={{ fontFamily: serif, fontSize: 18, fontWeight: 400, color: C.text, textAlign: "center", marginBottom: 6 }}>Delete workspace?</p>
          <p style={{ fontSize: 12, color: C.textMuted, textAlign: "center", lineHeight: 1.65, marginBottom: "1.5rem" }}>
            This will permanently delete <strong style={{ color: C.text }}>{workspace.name}</strong> and all its projects and tasks. This cannot be undone.
          </p>
          <label style={{ display: "block", fontSize: 11, fontWeight: 500, color: C.textMuted, marginBottom: 7, letterSpacing: "0.05em", textTransform: "uppercase" }}>
            Type <strong style={{ color: C.danger }}>{workspace.name}</strong> to confirm
          </label>
          <input autoFocus value={confirm} onChange={(e) => setConfirm(e.target.value)} onKeyDown={(e) => e.key === "Enter" && confirm === workspace.name && handleDelete()} placeholder={workspace.name} style={{ width: "100%", padding: "10px 13px", fontSize: 13, fontFamily: font, background: "rgba(255,255,255,0.8)", border: `1px solid ${confirm === workspace.name ? C.danger : "rgba(168,137,104,0.25)"}`, borderRadius: 8, color: C.text, outline: "none", marginBottom: "1.25rem", boxSizing: "border-box", transition: "border-color 0.2s" }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button onClick={onClose} style={{ padding: 10, borderRadius: 8, background: "transparent", border: `1px solid ${C.border}`, cursor: "pointer", fontSize: 12, fontWeight: 500, color: C.textMuted, fontFamily: font }}>Cancel</button>
            <button onClick={handleDelete} disabled={confirm !== workspace.name || loading} style={{ padding: 10, borderRadius: 8, background: confirm === workspace.name ? C.danger : "rgba(200,80,60,0.2)", border: "none", cursor: confirm === workspace.name ? "pointer" : "not-allowed", fontSize: 12, fontWeight: 500, color: confirm === workspace.name ? "#fff" : "rgba(200,80,60,0.4)", fontFamily: font, opacity: loading ? 0.7 : 1, transition: "background 0.2s, color 0.2s" }}>
              {loading ? "Deleting…" : "Delete workspace"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
 
// ─── Rename modal ─────────────────────────────────────────────────
function RenameModal({ workspace, onClose, onRenamed }) {
  const [name,    setName]    = useState(workspace.name);
  const [focused, setFocused] = useState(false);
  const [loading, setLoading] = useState(false);
 
  const handleRename = async () => {
    if (!name.trim() || name.trim() === workspace.name) { onClose(); return; }
    setLoading(true);
    try {
      const res = await API.put(`/workspaces/${workspace._id}/rename`, { name: name.trim() });
      toast.success(`Renamed to "${res.data.name}".`);
      onRenamed(workspace._id, res.data.name);
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to rename workspace.");
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <>
      <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes popIn{from{opacity:0;transform:scale(0.9)}to{opacity:1;transform:scale(1)}}`}</style>
      <div onClick={(e) => e.target === e.currentTarget && onClose()} style={{ position: "fixed", inset: 0, zIndex: 110, background: "rgba(44,26,14,0.45)", display: "flex", alignItems: "center", justifyContent: "center", animation: "fadeIn 0.18s ease" }}>
        <div style={{ background: C.bgCard, borderRadius: 14, padding: "2rem 1.75rem", maxWidth: 360, width: "90%", fontFamily: font, animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1.25rem" }}>
            <div>
              <p style={{ fontFamily: serif, fontSize: 18, fontWeight: 400, color: C.text }}>Rename workspace</p>
              <p style={{ fontSize: 12, color: C.textMuted, marginTop: 3 }}>Give your workspace a new name.</p>
            </div>
            <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 7, background: "rgba(168,137,104,0.1)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: C.textMuted }}>
              <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
            </button>
          </div>
          <label style={{ display: "block", fontSize: 11, fontWeight: 500, color: C.textMuted, marginBottom: 7, letterSpacing: "0.05em", textTransform: "uppercase" }}>Workspace name</label>
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onKeyDown={(e) => e.key === "Enter" && handleRename()} style={{ width: "100%", padding: "11px 14px", fontSize: 13, fontFamily: font, background: focused ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.8)", border: `1px solid ${focused ? C.borderFocus : "rgba(168,137,104,0.25)"}`, borderRadius: 9, color: C.text, outline: "none", marginBottom: "1.25rem", boxSizing: "border-box", boxShadow: focused ? "0 0 0 3px rgba(138,111,82,0.09)" : "none", transition: "border-color 0.2s, box-shadow 0.2s" }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button onClick={onClose} style={{ padding: 10, borderRadius: 8, background: "transparent", border: `1px solid rgba(168,137,104,0.25)`, cursor: "pointer", fontSize: 12, fontWeight: 500, color: C.textMuted, fontFamily: font }}>Cancel</button>
            <button onClick={handleRename} disabled={!name.trim() || loading} style={{ padding: 10, borderRadius: 8, border: "none", cursor: name.trim() ? "pointer" : "not-allowed", fontSize: 12, fontWeight: 500, color: "#FAF7F4", fontFamily: font, background: name.trim() ? `linear-gradient(135deg,${C.accentDark},${C.accent})` : "rgba(138,112,80,0.2)", opacity: loading ? 0.7 : 1 }}>
              {loading ? "Saving…" : "Save name"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
 
// ─── Workspace card with 3-dot dropdown ──────────────────────────
function WorkspaceCard({ workspace, index, onDeleted, onRenamed }) {
  const [hovered,    setHovered]    = useState(false);
  const [menuOpen,   setMenuOpen]   = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showRename, setShowRename] = useState(false);
  const menuRef = useRef(null);
 
  const icon     = WORKSPACE_ICONS[index % WORKSPACE_ICONS.length];
  const bg       = WORKSPACE_COLORS[index % WORKSPACE_COLORS.length];
  const accent   = ACCENT_COLORS[index % ACCENT_COLORS.length];
  const isActive = index % 3 !== 2;
  const date     = new Date(workspace.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
 
  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);
 
  const handleCopyId = (e) => {
    e.preventDefault();
    navigator.clipboard.writeText(workspace._id);
    toast.success("Workspace ID copied.");
    setMenuOpen(false);
  };
 
  const menuItems = [
    { icon: <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>,       label: "Rename",  onClick: (e) => { e.preventDefault(); setMenuOpen(false); setShowRename(true); }, danger: false },
    { icon: <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor"><path d="M8 3a1 1 0 000 2h8a1 1 0 100-2H8zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM4 13a1 1 0 000 2h8a1 1 0 100-2H4z"/></svg>, label: "Copy ID", onClick: handleCopyId,                                                   danger: false },
    { icon: <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"/></svg>, label: "Delete",  onClick: (e) => { e.preventDefault(); setMenuOpen(false); setShowDelete(true); }, danger: true  },
  ];
 
  return (
    <>
      {showDelete && <DeleteModal workspace={workspace} onClose={() => setShowDelete(false)} onDeleted={onDeleted} />}
      {showRename && <RenameModal workspace={workspace} onClose={() => setShowRename(false)} onRenamed={onRenamed} />}
      <Link
        to={`/workspace/${workspace._id}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{ background: hovered ? "#FEF9F4" : C.bgCard, border: `1px solid ${hovered ? "rgba(138,112,80,0.3)" : C.border}`, borderRadius: 12, padding: "1.25rem", textDecoration: "none", display: "flex", flexDirection: "column", gap: 12, position: "relative", overflow: "visible", transition: "border-color 0.15s, background 0.15s" }}
      >
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: accent, borderRadius: "12px 12px 0 0", opacity: 0.65 }} />
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{icon}</div>
          <div ref={menuRef} style={{ position: "relative" }}>
            <button onClick={(e) => { e.preventDefault(); setMenuOpen(o => !o); }} style={{ width: 26, height: 26, borderRadius: 6, background: menuOpen ? "rgba(138,112,80,0.1)" : "transparent", border: menuOpen ? `1px solid rgba(138,112,80,0.2)` : "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: C.textLight, transition: "background 0.12s" }}>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z"/></svg>
            </button>
            {menuOpen && (
              <div style={{ position: "absolute", top: 32, right: 0, zIndex: 50, background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 10, padding: 5, minWidth: 160, boxShadow: "0 4px 20px rgba(44,26,14,0.12)", animation: "popIn 0.15s ease" }}>
                {menuItems.map(({ icon, label, onClick, danger }) => (
                  <div key={label}>
                    {danger && <div style={{ height: 1, background: "rgba(168,137,104,0.1)", margin: "4px 0" }} />}
                    <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "8px 10px", borderRadius: 7, background: "transparent", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 400, color: danger ? C.danger : C.text, fontFamily: font, textAlign: "left" }} onMouseEnter={e => e.currentTarget.style.background = danger ? C.dangerBg : "rgba(168,137,104,0.07)"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <span style={{ color: danger ? C.danger : C.textMuted, flexShrink: 0 }}>{icon}</span>
                      {label}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div>
          <p style={{ fontSize: 14, fontWeight: 500, color: C.text, marginBottom: 3 }}>{workspace.name}</p>
          <p style={{ fontSize: 11, color: C.textLight }}>Created {date}</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 10, borderTop: `1px solid rgba(168,137,104,0.1)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 10, fontWeight: 500, padding: "3px 8px", borderRadius: 20, background: isActive ? "rgba(107,125,74,0.1)" : "rgba(168,137,104,0.1)", color: isActive ? "#6B7D4A" : C.accent }}>{isActive ? "Active" : "Idle"}</span>
            <span style={{ fontSize: 10, color: C.textLight }}>{workspace.members?.length || 0} member{workspace.members?.length !== 1 ? "s" : ""}</span>
          </div>
          <div style={{ width: 22, height: 22, borderRadius: 6, background: "rgba(138,112,80,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="12" height="12" viewBox="0 0 20 20" fill={C.textMuted}><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
          </div>
        </div>
      </Link>
    </>
  );
}
 
// ─── Skeleton loader ─────────────────────────────────────────────
function SkeletonCard() {
  return <div style={{ height: 140, borderRadius: 12, background: "linear-gradient(90deg,rgba(168,137,104,0.08) 25%,rgba(168,137,104,0.14) 50%,rgba(168,137,104,0.08) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />;
}
 
// ─── Create workspace modal ──────────────────────────────────────
function CreateModal({ onClose, onCreate }) {
  const [name,    setName]    = useState("");
  const [emoji,   setEmoji]   = useState("🔷");
  const [loading, setLoading] = useState(false);
 
  const handleSubmit = async () => {
    if (!name.trim()) return;
    setLoading(true);
    await onCreate(name.trim(), emoji);
    setLoading(false);
    onClose();
  };
 
  return (
    <>
      <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes popIn{from{opacity:0;transform:scale(0.9)}to{opacity:1;transform:scale(1)}}`}</style>
      <div onClick={(e) => e.target === e.currentTarget && onClose()} style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(44,26,14,0.45)", display: "flex", alignItems: "center", justifyContent: "center", animation: "fadeIn 0.18s ease" }}>
        <div style={{ background: C.bgCard, borderRadius: 14, padding: "2rem 1.75rem", maxWidth: 380, width: "90%", fontFamily: font, animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1.25rem" }}>
            <div>
              <p style={{ fontFamily: serif, fontSize: 18, fontWeight: 400, color: C.text }}>New workspace</p>
              <p style={{ fontSize: 12, color: C.textMuted, marginTop: 3 }}>Give it a name and pick an icon.</p>
            </div>
            <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 7, background: "rgba(168,137,104,0.1)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: C.textMuted }}>
              <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
            </button>
          </div>
          <label style={{ display: "block", fontSize: 11, fontWeight: 500, color: C.textMuted, marginBottom: 7, letterSpacing: "0.05em", textTransform: "uppercase" }}>Workspace name</label>
          <input autoFocus placeholder="e.g. Product Design" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSubmit()} style={{ width: "100%", padding: "11px 14px", fontSize: 13, fontFamily: font, background: "rgba(255,255,255,0.8)", border: `1px solid rgba(168,137,104,0.25)`, borderRadius: 9, color: C.text, outline: "none", marginBottom: "1rem", boxSizing: "border-box" }} />
          <label style={{ display: "block", fontSize: 11, fontWeight: 500, color: C.textMuted, marginBottom: 7, letterSpacing: "0.05em", textTransform: "uppercase" }}>Icon</label>
          <div style={{ display: "flex", gap: 6, marginBottom: "1.25rem", flexWrap: "wrap" }}>
            {WORKSPACE_ICONS.map((e) => (
              <button key={e} onClick={() => setEmoji(e)} style={{ width: 36, height: 36, borderRadius: 8, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontFamily: font, background: emoji === e ? "rgba(138,112,80,0.15)" : "rgba(168,137,104,0.08)", border: `1px solid ${emoji === e ? "rgba(138,112,80,0.4)" : "transparent"}` }}>{e}</button>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button onClick={onClose} style={{ padding: 10, borderRadius: 8, background: "transparent", border: `1px solid rgba(168,137,104,0.25)`, cursor: "pointer", fontSize: 12, fontWeight: 500, color: C.textMuted, fontFamily: font }}>Cancel</button>
            <button onClick={handleSubmit} disabled={!name.trim() || loading} style={{ padding: 10, borderRadius: 8, border: "none", cursor: name.trim() ? "pointer" : "not-allowed", fontSize: 12, fontWeight: 500, color: "#FAF7F4", fontFamily: font, background: name.trim() ? `linear-gradient(135deg,${C.accentDark},${C.accent})` : "rgba(138,112,80,0.2)", opacity: loading ? 0.6 : 1 }}>
              {loading ? "Creating…" : "Create workspace"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
 
// ─── Empty state ─────────────────────────────────────────────────
function EmptyState({ onCreateClick }) {
  return (
    <div style={{ background: C.bgCard, border: `1px dashed rgba(168,137,104,0.25)`, borderRadius: 12, padding: "3rem 2rem", textAlign: "center" }}>
      <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(138,112,80,0.08)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
        <svg width="22" height="22" viewBox="0 0 20 20" fill={C.textMuted} style={{ opacity: 0.5 }}><path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z"/></svg>
      </div>
      <p style={{ fontSize: 14, fontWeight: 500, color: C.text, marginBottom: 6 }}>No workspaces yet</p>
      <p style={{ fontSize: 12, color: C.textLight, lineHeight: 1.6, marginBottom: "1.25rem" }}>Create your first workspace to start<br />organizing your team and projects.</p>
      <button onClick={onCreateClick} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 16px", background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, border: "none", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 500, color: "#FAF7F4", fontFamily: font }}>
        <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd"/></svg>
        Create first workspace
      </button>
    </div>
  );
}
 
// ─── Sidebar: Quick actions ───────────────────────────────────────
// All 3 buttons are now fully wired:
//   1. New workspace   → opens CreateModal (unchanged)
//   2. Invite teammate → navigates to /team (full invite UI with workspace selector)
//   3. View docs       → opens HelpModal (in-app docs/guide)
function QuickActions({ onCreateClick, onViewDocs }) {
  const navigate = useNavigate();
 
  const actions = [
    {
      icon: <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd"/></svg>,
      label:   "New workspace",
      onClick: onCreateClick,
      primary: true,
    },
    {
      icon: <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z"/></svg>,
      label:   "Invite teammate",
      onClick: () => navigate("/team"),  // ✅ navigates to Team page (has workspace selector + invite)
      primary: false,
    },
    {
      icon: <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/></svg>,
      label:   "View docs",
      onClick: onViewDocs,              // ✅ opens in-app HelpModal
      primary: false,
    },
  ];
 
  return (
    <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 12, padding: "1.1rem", marginBottom: 12 }}>
      <p style={{ fontSize: 11, fontWeight: 500, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>Quick actions</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {actions.map(({ icon, label, onClick, primary }) => (
          <button key={label} onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 11px", borderRadius: 8, border: `1px solid ${primary ? "transparent" : C.border}`, background: primary ? `linear-gradient(135deg,${C.accentDark},${C.accent})` : "transparent", color: primary ? "#FAF7F4" : C.textMuted, fontSize: 12, fontWeight: primary ? 500 : 400, fontFamily: font, cursor: "pointer", textAlign: "left", transition: "background 0.12s, color 0.12s" }}
            onMouseEnter={e => { if (!primary) e.currentTarget.style.background = "rgba(168,137,104,0.07)"; e.currentTarget.style.color = primary ? "#FAF7F4" : C.text; }}
            onMouseLeave={e => { if (!primary) e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = primary ? "#FAF7F4" : C.textMuted; }}
          >
            {icon}{label}
          </button>
        ))}
      </div>
    </div>
  );
}
 
// ─── Sidebar: Live activity feed ──────────────────────────────────
function ActivityFeed({ refreshKey = 0 }) {
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
 
  useEffect(() => {
    const fetchActivity = async () => {
      setLoading(true);
      try {
        const res = await API.get("/activity");
        setItems(res.data);
      } catch { /* fail silently */ }
      finally   { setLoading(false); }
    };
    fetchActivity();
  }, [refreshKey]);
 
  return (
    <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 12, padding: "1.1rem", marginBottom: 12 }}>
      <p style={{ fontSize: 11, fontWeight: 500, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 12 }}>Recent activity</p>
      {loading && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[1,2,3].map(i => <div key={i} style={{ height: 36, borderRadius: 7, background: "linear-gradient(90deg,rgba(168,137,104,0.07) 25%,rgba(168,137,104,0.13) 50%,rgba(168,137,104,0.07) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />)}
        </div>
      )}
      {!loading && items.length === 0 && (
        <p style={{ fontSize: 11, color: C.textLight, lineHeight: 1.6, textAlign: "center", padding: "1rem 0" }}>No activity yet. Create a workspace to get started.</p>
      )}
      {!loading && items.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
          {items.map(({ message, time, dot }, i) => (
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
    </div>
  );
}
 
// ─── Sidebar: Tips card ───────────────────────────────────────────
function TipsCard() {
  const tips = [
    "Drag tasks between columns to update their status instantly.",
    "Invite teammates to a workspace to start collaborating.",
    "Use project descriptions to keep everyone aligned.",
  ];
  const [idx, setIdx] = useState(0);
  return (
    <div style={{ background: `linear-gradient(135deg, rgba(107,79,50,0.07), rgba(138,111,82,0.04))`, border: `1px solid ${C.border}`, borderRadius: 12, padding: "1.1rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
        <div style={{ width: 22, height: 22, borderRadius: 6, background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="11" height="11" viewBox="0 0 20 20" fill="#FAF7F4"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd"/></svg>
        </div>
        <p style={{ fontSize: 11, fontWeight: 500, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.07em" }}>Pro tip</p>
      </div>
      <p style={{ fontSize: 12, color: C.text, lineHeight: 1.6, marginBottom: 12 }}>{tips[idx]}</p>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 4 }}>
          {tips.map((_, i) => <div key={i} onClick={() => setIdx(i)} style={{ width: i === idx ? 14 : 5, height: 5, borderRadius: 3, background: i === idx ? C.accent : "rgba(168,137,104,0.25)", cursor: "pointer", transition: "width 0.2s, background 0.2s" }} />)}
        </div>
        <button onClick={() => setIdx((idx + 1) % tips.length)} style={{ fontSize: 11, color: C.accent, background: "none", border: "none", cursor: "pointer", fontFamily: font, padding: 0 }}>Next →</button>
      </div>
    </div>
  );
}
 
// ─── Main Dashboard ───────────────────────────────────────────────
function Dashboard() {
  const [workspaces,    setWorkspaces]    = useState([]);
  const [totalProjects, setTotalProjects] = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [showModal,     setShowModal]     = useState(false);
  const [showHelp,      setShowHelp]      = useState(false); // ← Help modal state
  const [activityKey,   setActivityKey]   = useState(0);
  const { isTablet } = useBreakpoint();
 
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userName   = storedUser?.name || "User";
  const showAbout  = !loading && workspaces.length === 0;
 
  const fetchWorkspaces = async () => {
    try {
      const res = await API.get("/workspaces");
      setWorkspaces(res.data);
    } catch { toast.error("Failed to load workspaces."); }
    finally   { setLoading(false); }
  };
 
  const fetchProjectCount = async () => {
    try {
      const res = await API.get("/projects/count");
      setTotalProjects(res.data.totalProjects);
    } catch { setTotalProjects(0); }
  };
 
  const createWorkspace = async (name) => {
    try {
      await API.post("/workspaces", { name });
      toast.success(`"${name}" workspace created!`);
      fetchWorkspaces();
      fetchProjectCount();
      setActivityKey(k => k + 1);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create workspace.");
      throw err;
    }
  };
 
  const handleDeleted = (deletedId) => {
    setWorkspaces(ws => ws.filter(w => w._id !== deletedId));
    fetchProjectCount();
    setActivityKey(k => k + 1);
  };
 
  const handleRenamed = (wsId, newName) => {
    setWorkspaces(ws => ws.map(w => w._id === wsId ? { ...w, name: newName } : w));
  };
 
  useEffect(() => {
    fetchWorkspaces();
    fetchProjectCount();
  }, []);
 
  const totalMembers = (() => {
    if (loading) return null;
    const seen = new Set();
    workspaces.forEach(ws => {
      (ws.members || []).forEach(m => {
        const id = m.user?._id || m.user;
        if (id) seen.add(id.toString());
      });
    });
    return seen.size;
  })();
 
  const sidebar = (
    <>
      <QuickActions onCreateClick={() => setShowModal(true)} onViewDocs={() => setShowHelp(true)} />
      <ActivityFeed refreshKey={activityKey} />
      <TipsCard />
    </>
  );
 
  return (
    <Layout>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}} @keyframes popIn{from{opacity:0;transform:scale(0.9)}to{opacity:1;transform:scale(1)}}`}</style>
 
      {showModal && <CreateModal onClose={() => setShowModal(false)} onCreate={createWorkspace} />}
      {showHelp  && <HelpModal  onClose={() => setShowHelp(false)} />}
 
      <div style={{ display: "grid", gridTemplateColumns: isTablet ? "1fr" : "1fr 260px", gap: 20, maxWidth: 1100, alignItems: "start" }}>
 
        {/* ── LEFT ── */}
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "2rem", gap: 12, flexWrap: "wrap" }}>
            <div>
              <p style={{ fontSize: 10, fontWeight: 500, color: "#A8895A", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#A8895A", opacity: 0.6, display: "inline-block" }} />
                Dashboard
              </p>
              <h1 style={{ fontFamily: serif, fontSize: 26, fontWeight: 400, color: C.text, lineHeight: 1.2, marginBottom: 4 }}>
                Your <em style={{ fontStyle: "italic", color: C.accent }}>workspaces</em>
              </h1>
              <p style={{ fontSize: 13, color: C.textMuted, fontWeight: 300 }}>
                {loading ? "Loading your workspaces…" : workspaces.length ? `${workspaces.length} workspace${workspaces.length !== 1 ? "s" : ""} · All systems operational` : "Welcome to Vela — create your first workspace to get started"}
              </p>
            </div>
            <button onClick={() => setShowModal(true)} style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 16px", background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, border: "none", borderRadius: 9, cursor: "pointer", fontSize: 13, fontWeight: 500, color: "#FAF7F4", fontFamily: font, flexShrink: 0 }}>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd"/></svg>
              New workspace
            </button>
          </div>
 
          {!showAbout && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 12, marginBottom: "2rem" }}>
              <StatCard value={loading ? "—" : workspaces.length}           label="Workspaces"   tag="All yours"      tagType="info" animate />
              <StatCard value={totalProjects === null ? "—" : totalProjects} label="Projects"     tag="↑ Across all"   tagType="up"   animate />
              <StatCard value={totalMembers  === null ? "—" : totalMembers}  label="Members"      tag="↑ Unique"       tagType="up"   animate />
              <StatCard value={userName}                                      label="Signed in as" tag="Active session" tagType="info" />
            </div>
          )}
 
          {showAbout && <AboutSection onGetStarted={() => setShowModal(true)} />}
 
          {!loading && workspaces.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: C.text }}>All workspaces</span>
              <span style={{ fontSize: 11, color: C.textLight, background: "rgba(168,137,104,0.12)", padding: "2px 8px", borderRadius: 20 }}>
                {workspaces.length} workspace{workspaces.length !== 1 ? "s" : ""}
              </span>
            </div>
          )}
 
          {loading && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 12 }}>
              {[1,2,3].map(i => <SkeletonCard key={i} />)}
            </div>
          )}
 
          {!loading && workspaces.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 12 }}>
              {workspaces.map((ws, i) => (
                <WorkspaceCard key={ws._id} workspace={ws} index={i} onDeleted={handleDeleted} onRenamed={handleRenamed} />
              ))}
            </div>
          )}
        </div>
 
        {/* ── RIGHT: sidebar ── */}
        <div style={{ minWidth: 0 }}>
          {isTablet ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 12, marginTop: 8 }}>
              {sidebar}
            </div>
          ) : sidebar}
        </div>
 
      </div>
    </Layout>
  );
}
 
export default Dashboard;