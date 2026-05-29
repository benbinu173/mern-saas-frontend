import { useState, useEffect, useCallback } from "react";
import Layout from "../components/Layout";
import { toast } from "react-hot-toast";
import API from "../api/axios";
 
// ─── Design tokens ────────────────────────────────────────────────
const C = {
  bg:           "#F0EBE3",
  bgCard:       "#FDFAF6",
  bgDark:       "#2C1A0E",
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
const FieldLabel = ({ children }) => (
  <label style={{ display: "block", fontSize: 11, fontWeight: 500, color: C.textMuted, marginBottom: 7, letterSpacing: "0.06em", textTransform: "uppercase" }}>
    {children}
  </label>
);
 
const inputStyle = (focused) => ({
  width: "100%", padding: "10px 13px", fontSize: 13, fontFamily: font,
  background: focused ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.7)",
  border: `1px solid ${focused ? C.borderFocus : "rgba(168,137,104,0.22)"}`,
  borderRadius: 8, color: C.text, outline: "none",
  boxShadow: focused ? "0 0 0 3px rgba(138,111,82,0.09)" : "none",
  transition: "border-color 0.2s, background 0.2s, box-shadow 0.2s",
  boxSizing: "border-box",
});
 
const Card = ({ children, style = {} }) => (
  <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 13, padding: "1.5rem 1.75rem", ...style }}>
    {children}
  </div>
);
 
const SectionHead = ({ title, desc }) => (
  <div style={{ marginBottom: "1.5rem", paddingBottom: "1rem", borderBottom: `1px solid rgba(168,137,104,0.1)` }}>
    <p style={{ fontFamily: serif, fontSize: 16, fontWeight: 400, color: C.text, marginBottom: 4 }}>{title}</p>
    {desc && <p style={{ fontSize: 12, color: C.textMuted, fontWeight: 300, lineHeight: 1.55 }}>{desc}</p>}
  </div>
);
 
const SideCard = ({ children, style = {} }) => (
  <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 12, padding: "1.1rem 1.25rem", marginBottom: 12, ...style }}>
    {children}
  </div>
);
 
const SideLabel = ({ children }) => (
  <p style={{ fontSize: 11, fontWeight: 500, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 12 }}>{children}</p>
);
 
function Toggle({ checked, onChange }) {
  return (
    <div onClick={() => onChange(!checked)} style={{ width: 40, height: 22, borderRadius: 11, cursor: "pointer", flexShrink: 0, background: checked ? `linear-gradient(135deg,${C.accentDark},${C.accent})` : "rgba(168,137,104,0.2)", position: "relative", transition: "background 0.2s" }}>
      <div style={{ position: "absolute", top: 3, left: checked ? 21 : 3, width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.15)" }} />
    </div>
  );
}
 
function ToggleRow({ label, desc, checked, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, padding: "13px 0", borderBottom: `1px solid rgba(168,137,104,0.07)` }}>
      <div>
        <p style={{ fontSize: 13, fontWeight: 500, color: C.text, marginBottom: 2 }}>{label}</p>
        {desc && <p style={{ fontSize: 11, color: C.textLight, lineHeight: 1.5 }}>{desc}</p>}
      </div>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );
}
 
const SaveBtn = ({ loading, onClick, disabled }) => (
  <button onClick={onClick} disabled={disabled || loading} style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "10px 20px", background: disabled ? "rgba(138,112,80,0.15)" : `linear-gradient(135deg,${C.accentDark},${C.accent})`, border: "none", borderRadius: 9, cursor: disabled ? "not-allowed" : "pointer", fontSize: 12, fontWeight: 500, color: disabled ? C.textLight : "#FAF7F4", fontFamily: font, opacity: loading ? 0.7 : 1, transition: "opacity 0.15s" }}>
    {loading ? (
      <>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "spin 1s linear infinite" }}>
          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
        </svg>
        Saving…
      </>
    ) : (
      <>
        <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
        Save changes
      </>
    )}
  </button>
);
 
function TabBtn({ label, icon, active, onClick }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 14px", borderRadius: 9, border: `1px solid ${active ? "rgba(138,112,80,0.3)" : "transparent"}`, background: active ? C.bgCard : "transparent", cursor: "pointer", fontSize: 12, fontWeight: active ? 500 : 400, color: active ? C.text : C.textMuted, fontFamily: font, whiteSpace: "nowrap", transition: "all 0.15s" }}>
      {icon}
      {label}
    </button>
  );
}
 
// ─── Sidebar: Signed in as ────────────────────────────────────────
// Receives live `user` from DB — always up to date after saves
function SessionCard({ user }) {
  const userName = user?.name  || "User";
  const userEmail= user?.email || "";
  const initials = userName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
 
  return (
    <SideCard>
      <SideLabel>Signed in as</SideLabel>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: `linear-gradient(135deg,${C.accentDark},${C.accentLight})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 500, color: "#fff", flexShrink: 0 }}>{initials}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 13, fontWeight: 500, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{userName}</p>
          <p style={{ fontSize: 10, color: C.textLight, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{userEmail || "Pro plan"}</p>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {[
          { label: "Plan",    value: "Pro",                                           color: C.accent  },
          { label: "Role",    value: user?.role === "admin" ? "Admin" : "Member",     color: "#534AB7" },
          { label: "Session", value: "Active",                                        color: "#6B7D4A" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 11, color: C.textMuted }}>{label}</span>
            <span style={{ fontSize: 10, fontWeight: 500, padding: "2px 8px", borderRadius: 20, background: `${color}15`, color }}>{value}</span>
          </div>
        ))}
      </div>
    </SideCard>
  );
}
 
// ─── Sidebar: Account health ──────────────────────────────────────
// Receives live `user` — re-renders automatically after every save
function AccountHealthCard({ user }) {
  const checks = [
    { label: "Profile name set",  done: !!(user?.name)              },
    { label: "Bio added",         done: !!(user?.bio)               },
    { label: "Password updated",  done: !!(user?.passwordChangedAt) },
    { label: "2FA enabled",       done: false                       }, // future feature
    { label: "Notifications set", done: !!(user?.notificationPrefs) },
  ];
 
  const score         = Math.round((checks.filter(c => c.done).length / checks.length) * 100);
  const circumference = 2 * Math.PI * 20;
 
  return (
    <SideCard>
      <SideLabel>Account health</SideLabel>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
        <div style={{ position: "relative", width: 50, height: 50, flexShrink: 0 }}>
          <svg width="50" height="50" viewBox="0 0 50 50">
            <circle cx="25" cy="25" r="20" fill="none" stroke="rgba(168,137,104,0.12)" strokeWidth="5" />
            <circle cx="25" cy="25" r="20" fill="none"
              stroke={score >= 80 ? "#6B7D4A" : score >= 50 ? "#A8895A" : "#C8503C"}
              strokeWidth="5"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - score / 100)}
              strokeLinecap="round"
              transform="rotate(-90 25 25)"
              style={{ transition: "stroke-dashoffset 0.6s ease" }}
            />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 11, fontWeight: 500, color: C.text }}>{score}%</span>
          </div>
        </div>
        <div>
          <p style={{ fontSize: 13, fontWeight: 500, color: C.text, marginBottom: 2 }}>
            {score >= 80 ? "Looking great!" : score >= 50 ? "Almost there" : "Needs attention"}
          </p>
          <p style={{ fontSize: 11, color: C.textLight }}>{checks.filter(c => c.done).length} of {checks.length} complete</p>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {checks.map(({ label, done }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 16, height: 16, borderRadius: "50%", background: done ? "rgba(107,125,74,0.15)" : "rgba(168,137,104,0.08)", border: `1px solid ${done ? "#6B7D4A" : "rgba(168,137,104,0.2)"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              {done
                ? <svg width="8" height="8" viewBox="0 0 20 20" fill="#6B7D4A"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                : <div style={{ width: 4, height: 4, borderRadius: "50%", background: "rgba(168,137,104,0.3)" }} />
              }
            </div>
            <span style={{ fontSize: 11, color: done ? C.text : C.textLight }}>{label}</span>
          </div>
        ))}
      </div>
    </SideCard>
  );
}
 
// ─── Sidebar: Quick nav ───────────────────────────────────────────
function QuickNavCard({ activeTab, onTabChange }) {
  const items = [
    { id: "profile",       label: "Edit profile",       desc: "Name, bio, avatar"  },
    { id: "security",      label: "Change password",    desc: "Update credentials" },
    { id: "notifications", label: "Notification prefs", desc: "Alerts & channels"  },
    { id: "appearance",    label: "Appearance",         desc: "Theme & density"    },
  ].filter(i => i.id !== activeTab);
 
  return (
    <SideCard>
      <SideLabel>Quick settings</SideLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {items.map(({ id, label, desc }) => (
          <button key={id} onClick={() => onTabChange(id)}
            style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 8, background: "transparent", border: "none", cursor: "pointer", textAlign: "left", width: "100%", transition: "background 0.12s" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(168,137,104,0.07)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.accentLight, flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: 12, fontWeight: 500, color: C.text }}>{label}</p>
              <p style={{ fontSize: 10, color: C.textLight }}>{desc}</p>
            </div>
            <svg style={{ marginLeft: "auto", flexShrink: 0 }} width="11" height="11" viewBox="0 0 20 20" fill={C.textLight}><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
          </button>
        ))}
      </div>
    </SideCard>
  );
}
 
// ─── Sidebar: Contextual tip ──────────────────────────────────────
function ContextTipCard({ activeTab }) {
  const tips = {
    profile:       { icon: "👤", title: "Complete your profile",    body: "A complete profile helps teammates identify you quickly across workspaces and tasks."        },
    workspace:     { icon: "🏗️", title: "Workspace best practices", body: "Keep workspace names short and descriptive. One workspace per team or major project works best." },
    notifications: { icon: "🔔", title: "Reduce notification noise",body: "Enable 'Mentions only' to stay focused. You can always check the activity feed for full history." },
    security:      { icon: "🔒", title: "Stay secure",             body: "Enable 2FA and revoke unused sessions regularly. Use a password manager for strong unique passwords." },
    appearance:    { icon: "🎨", title: "Make it yours",           body: "The Warm Sand theme is designed to reduce eye strain during long work sessions."              },
  };
  const tip = tips[activeTab] || tips.profile;
 
  return (
    <SideCard style={{ background: "linear-gradient(135deg, rgba(107,79,50,0.06), rgba(138,111,82,0.03))" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>
          {tip.icon}
        </div>
        <p style={{ fontSize: 11, fontWeight: 500, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.06em" }}>Tip</p>
      </div>
      <p style={{ fontSize: 12, fontWeight: 500, color: C.text, marginBottom: 5 }}>{tip.title}</p>
      <p style={{ fontSize: 11, color: C.textMuted, lineHeight: 1.6 }}>{tip.body}</p>
    </SideCard>
  );
}
 
// ─── Sidebar: Help ────────────────────────────────────────────────
function HelpCard() {
  const links = [
    { label: "Documentation",      icon: "📄", desc: "Read the full docs"       },
    { label: "Keyboard shortcuts", icon: "⌨️", desc: "Speed up your workflow"   },
    { label: "Contact support",    icon: "💬", desc: "We reply within 24 hours" },
    { label: "What's new",         icon: "✨", desc: "Latest features & updates" },
  ];
  return (
    <SideCard>
      <SideLabel>Help & resources</SideLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {links.map(({ label, icon, desc }) => (
          <div key={label}
            style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 8, cursor: "pointer", transition: "background 0.12s" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(168,137,104,0.07)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            <span style={{ fontSize: 14, flexShrink: 0 }}>{icon}</span>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: 12, fontWeight: 500, color: C.text }}>{label}</p>
              <p style={{ fontSize: 10, color: C.textLight }}>{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </SideCard>
  );
}
 
// ─── Tab: Profile ─────────────────────────────────────────────────
// Receives `user` from DB + `onUserUpdate` callback to refresh parent state
function ProfileTab({ user, onUserUpdate }) {
  const [name,   setName]   = useState(user?.name  || "");
  const [email]             = useState(user?.email || ""); // read-only
  const [bio,    setBio]    = useState(user?.bio   || "");
  const [fName,  setFName]  = useState(false);
  const [fBio,   setFBio]   = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty,  setDirty]  = useState(false);
 
  // If parent loads user data after initial render, sync the fields
  useEffect(() => {
    setName(user?.name || "");
    setBio(user?.bio   || "");
  }, [user?.name, user?.bio]);
 
  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "U";
  const change   = (fn) => (val) => { fn(val); setDirty(true); };
 
  const save = async () => {
    setSaving(true);
    try {
      const res = await API.put("/auth/profile", { name, bio });
      // Update localStorage so Layout's user display also refreshes
      localStorage.setItem("user", JSON.stringify(res.data));
      // Lift updated user up to parent → triggers AccountHealthCard re-render
      onUserUpdate(res.data);
      toast.success("Profile updated.");
      setDirty(false);
    } catch {
      toast.error("Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };
 
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card>
        <SectionHead title="Public profile" desc="This information may be visible to your teammates and workspace members." />
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: "1.5rem" }}>
          <div style={{ width: 60, height: 60, borderRadius: "50%", background: `linear-gradient(135deg,${C.accentDark},${C.accentLight})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 500, color: "#fff", flexShrink: 0 }}>{initials}</div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 500, color: C.text, marginBottom: 4 }}>Profile avatar</p>
            <p style={{ fontSize: 11, color: C.textLight, lineHeight: 1.5 }}>Auto-generated from initials.<br />Custom upload coming soon.</p>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
          <div>
            <FieldLabel>Full name</FieldLabel>
            <input value={name} onChange={e => change(setName)(e.target.value)} onFocus={() => setFName(true)} onBlur={() => setFName(false)} placeholder="Your full name" style={inputStyle(fName)} />
          </div>
          <div>
            <FieldLabel>Email address</FieldLabel>
            <input value={email} disabled placeholder="your@email.com" style={{ ...inputStyle(false), opacity: 0.6, cursor: "not-allowed" }} />
            <p style={{ fontSize: 10, color: C.textLight, marginTop: 4 }}>Email cannot be changed here.</p>
          </div>
        </div>
        <div style={{ marginBottom: "1.5rem" }}>
          <FieldLabel>Short bio</FieldLabel>
          <textarea value={bio} onChange={e => change(setBio)(e.target.value)} onFocus={() => setFBio(true)} onBlur={() => setFBio(false)} placeholder="Tell your team a bit about yourself…" rows={3} style={{ ...inputStyle(fBio), resize: "vertical", lineHeight: 1.6 }} />
        </div>
        <SaveBtn loading={saving} onClick={save} disabled={!dirty} />
      </Card>
      <Card>
        <SectionHead title="Plan & billing" desc="You're currently on the Pro plan." />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ padding: "6px 14px", borderRadius: 20, background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, fontSize: 11, fontWeight: 500, color: "#FAF7F4" }}>PRO</div>
            <div>
              <p style={{ fontSize: 13, fontWeight: 500, color: C.text }}>Vela Pro</p>
              <p style={{ fontSize: 11, color: C.textLight }}>Unlimited workspaces · Priority support · $12/mo</p>
            </div>
          </div>
          <button style={{ padding: "8px 16px", borderRadius: 8, background: "transparent", border: `1px solid ${C.border}`, cursor: "pointer", fontSize: 12, color: C.textMuted, fontFamily: font }}>Manage billing →</button>
        </div>
      </Card>
    </div>
  );
}
 
// ─── Tab: Workspace ───────────────────────────────────────────────
function WorkspaceTab() {
  const [wsName,  setWsName]  = useState("My Workspace");
  const [wsDesc,  setWsDesc]  = useState("");
  const [fName,   setFName]   = useState(false);
  const [fDesc,   setFDesc]   = useState(false);
  const [saving,  setSaving]  = useState(false);
  const [dirty,   setDirty]   = useState(false);
  const [showDel, setShowDel] = useState(false);
  const change = (fn) => (val) => { fn(val); setDirty(true); };
 
  const save = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 900));
    toast.success("Workspace settings saved.");
    setDirty(false); setSaving(false);
  };
 
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card>
        <SectionHead title="Workspace details" desc="Update your workspace name and description." />
        <div style={{ marginBottom: 14 }}>
          <FieldLabel>Workspace name</FieldLabel>
          <input value={wsName} onChange={e => change(setWsName)(e.target.value)} onFocus={() => setFName(true)} onBlur={() => setFName(false)} placeholder="e.g. Product Design Team" style={inputStyle(fName)} />
        </div>
        <div style={{ marginBottom: "1.5rem" }}>
          <FieldLabel>Description</FieldLabel>
          <textarea value={wsDesc} onChange={e => change(setWsDesc)(e.target.value)} onFocus={() => setFDesc(true)} onBlur={() => setFDesc(false)} placeholder="What does this workspace focus on?" rows={3} style={{ ...inputStyle(fDesc), resize: "vertical", lineHeight: 1.6 }} />
        </div>
        <SaveBtn loading={saving} onClick={save} disabled={!dirty} />
      </Card>
      <Card>
        <SectionHead title="Members" desc="People who have access to this workspace." />
        {[
          { name: "You (Admin)", email: "you@co.com",  role: "Admin",  color: `linear-gradient(135deg,${C.accent},${C.accentLight})` },
          { name: "Ben Torres",  email: "ben@co.com",  role: "Member", color: "linear-gradient(135deg,#534AB7,#7F77DD)" },
          { name: "Sara Osei",   email: "sara@co.com", role: "Member", color: "linear-gradient(135deg,#6B7D4A,#97C459)" },
        ].map(({ name, email, role, color }, i, arr) => {
          const ini = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: i < arr.length - 1 ? `1px solid rgba(168,137,104,0.08)` : "none" }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600, color: "#fff", flexShrink: 0 }}>{ini}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{name}</p>
                <p style={{ fontSize: 11, color: C.textLight }}>{email}</p>
              </div>
              <span style={{ fontSize: 10, fontWeight: 500, padding: "3px 9px", borderRadius: 20, background: role === "Admin" ? "rgba(138,112,80,0.1)" : "rgba(107,125,74,0.1)", color: role === "Admin" ? C.accent : "#6B7D4A" }}>{role}</span>
            </div>
          );
        })}
      </Card>
      <Card style={{ border: `1px solid ${C.dangerBorder}`, background: C.dangerBg }}>
        <SectionHead title="Danger zone" desc="These actions are permanent and cannot be undone." />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <p style={{ fontSize: 13, fontWeight: 500, color: C.text, marginBottom: 2 }}>Delete this workspace</p>
            <p style={{ fontSize: 11, color: C.textLight }}>All projects, tasks, and data will be permanently removed.</p>
          </div>
          <button onClick={() => setShowDel(true)} style={{ padding: "9px 16px", borderRadius: 8, background: C.danger, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 500, color: "#fff", fontFamily: font }}>Delete workspace</button>
        </div>
        {showDel && (
          <div style={{ marginTop: 14, padding: "14px 16px", borderRadius: 9, background: "rgba(200,80,60,0.06)", border: `1px solid ${C.dangerBorder}` }}>
            <p style={{ fontSize: 12, color: C.danger, marginBottom: 10 }}>Are you absolutely sure? This cannot be undone.</p>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setShowDel(false)} style={{ padding: "8px 14px", borderRadius: 7, background: "transparent", border: `1px solid ${C.border}`, cursor: "pointer", fontSize: 12, color: C.textMuted, fontFamily: font }}>Cancel</button>
              <button onClick={() => toast.error("Workspace deletion disabled in demo.")} style={{ padding: "8px 14px", borderRadius: 7, background: C.danger, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 500, color: "#fff", fontFamily: font }}>Yes, delete it</button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
 
// ─── Tab: Notifications ───────────────────────────────────────────
// Receives `user` to pre-fill from DB + `onUserUpdate` to refresh health card
function NotificationsTab({ user, onUserUpdate }) {
  const dbPrefs = user?.notificationPrefs || {};
 
  const [prefs, setPrefs] = useState({
    taskAssigned:   dbPrefs.taskAssigned   ?? true,
    taskCompleted:  dbPrefs.taskCompleted  ?? false,
    memberJoined:   dbPrefs.memberJoined   ?? true,
    projectCreated: dbPrefs.projectCreated ?? true,
    weeklyDigest:   dbPrefs.weeklyDigest   ?? false,
    emailAlerts:    dbPrefs.emailAlerts    ?? true,
    browserPush:    dbPrefs.browserPush    ?? false,
    mentionsOnly:   dbPrefs.mentionsOnly   ?? false,
  });
  const [saving, setSaving] = useState(false);
  const [dirty,  setDirty]  = useState(false);
 
  // Sync if user loads after first render
  useEffect(() => {
    if (user?.notificationPrefs) {
      setPrefs(p => ({ ...p, ...user.notificationPrefs }));
    }
  }, [user?.notificationPrefs]);
 
  const toggle = (key) => {
    setPrefs(p => ({ ...p, [key]: !p[key] }));
    setDirty(true);
  };
 
  const save = async () => {
    setSaving(true);
    try {
      // Calls PUT /api/auth/notifications — new endpoint
      const res = await API.put("/auth/notifications", prefs);
      localStorage.setItem("user", JSON.stringify(res.data));
      onUserUpdate(res.data);
      toast.success("Notification preferences saved.");
      setDirty(false);
    } catch {
      toast.error("Failed to save notification preferences.");
    } finally {
      setSaving(false);
    }
  };
 
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card>
        <SectionHead title="Activity notifications" desc="Get notified when important events happen in your workspace." />
        <ToggleRow label="Task assigned to me"  desc="When a teammate assigns a task to you."    checked={prefs.taskAssigned}   onChange={() => toggle("taskAssigned")}   />
        <ToggleRow label="Task marked complete" desc="When a task you created is marked done."   checked={prefs.taskCompleted}  onChange={() => toggle("taskCompleted")}  />
        <ToggleRow label="New member joined"    desc="When someone joins your workspace."        checked={prefs.memberJoined}   onChange={() => toggle("memberJoined")}   />
        <ToggleRow label="Project created"      desc="When a new project is added."              checked={prefs.projectCreated} onChange={() => toggle("projectCreated")} />
        <div style={{ paddingTop: 16 }}><SaveBtn loading={saving} onClick={save} disabled={!dirty} /></div>
      </Card>
      <Card>
        <SectionHead title="Delivery channels" desc="Choose how you'd like to receive notifications." />
        <ToggleRow label="Email alerts"  desc="Receive notifications to your email inbox."    checked={prefs.emailAlerts}  onChange={() => toggle("emailAlerts")}  />
        <ToggleRow label="Browser push"  desc="Show desktop push notifications in browser."   checked={prefs.browserPush}  onChange={() => toggle("browserPush")}  />
        <ToggleRow label="Weekly digest" desc="A summary of workspace activity every Monday." checked={prefs.weeklyDigest} onChange={() => toggle("weeklyDigest")} />
        <ToggleRow label="Mentions only" desc="Only notify me when I'm @mentioned."           checked={prefs.mentionsOnly} onChange={() => toggle("mentionsOnly")} />
        <div style={{ paddingTop: 16 }}><SaveBtn loading={saving} onClick={save} disabled={!dirty} /></div>
      </Card>
    </div>
  );
}
 
// ─── Tab: Security ────────────────────────────────────────────────
function SecurityTab({ user, onUserUpdate }) {
  const [cur,    setCur]    = useState("");
  const [next,   setNext]   = useState("");
  const [conf,   setConf]   = useState("");
  const [fCur,   setFCur]   = useState(false);
  const [fNext,  setFNext]  = useState(false);
  const [fConf,  setFConf]  = useState(false);
  const [saving, setSaving] = useState(false);
 
  const canSave = cur && next && conf && next === conf && next.length >= 8;
 
  const save = async () => {
    setSaving(true);
    try {
      await API.put("/auth/password", { currentPassword: cur, newPassword: next });
      // Re-fetch user so passwordChangedAt reflects in health card
      const meRes = await API.get("/auth/me");
      localStorage.setItem("user", JSON.stringify(meRes.data));
      onUserUpdate(meRes.data);
      toast.success("Password updated successfully.");
      setCur(""); setNext(""); setConf("");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update password.");
    } finally {
      setSaving(false);
    }
  };
 
  const sessions = [
    { device: "Chrome on macOS",  location: "Kerala, India", time: "Now",         current: true  },
    { device: "Safari on iPhone", location: "Kerala, India", time: "2 hours ago", current: false },
    { device: "Firefox on Linux", location: "Mumbai, India", time: "3 days ago",  current: false },
  ];
 
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card>
        <SectionHead title="Change password" desc="Use a strong password of at least 8 characters." />
        {user?.passwordChangedAt && (
          <p style={{ fontSize: 11, color: C.textLight, marginBottom: 14 }}>
            Last changed: {new Date(user.passwordChangedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </p>
        )}
        <div style={{ marginBottom: 12 }}>
          <FieldLabel>Current password</FieldLabel>
          <input type="password" value={cur} onChange={e => setCur(e.target.value)} onFocus={() => setFCur(true)} onBlur={() => setFCur(false)} placeholder="••••••••" style={inputStyle(fCur)} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: "1.5rem" }}>
          <div>
            <FieldLabel>New password</FieldLabel>
            <input type="password" value={next} onChange={e => setNext(e.target.value)} onFocus={() => setFNext(true)} onBlur={() => setFNext(false)} placeholder="••••••••" style={inputStyle(fNext)} />
            {next && next.length < 8 && <p style={{ fontSize: 10, color: C.danger, marginTop: 4 }}>At least 8 characters required.</p>}
          </div>
          <div>
            <FieldLabel>Confirm password</FieldLabel>
            <input type="password" value={conf} onChange={e => setConf(e.target.value)} onFocus={() => setFConf(true)} onBlur={() => setFConf(false)} placeholder="••••••••" style={inputStyle(fConf)} />
            {conf && conf !== next && <p style={{ fontSize: 10, color: C.danger, marginTop: 4 }}>Passwords do not match.</p>}
          </div>
        </div>
        <SaveBtn loading={saving} onClick={save} disabled={!canSave} />
      </Card>
      <Card>
        <SectionHead title="Active sessions" desc="Devices currently signed in to your account." />
        {sessions.map(({ device, location, time, current }, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < sessions.length - 1 ? `1px solid rgba(168,137,104,0.08)` : "none" }}>
            <div style={{ width: 36, height: 36, borderRadius: 9, background: "rgba(138,112,80,0.08)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width="16" height="16" viewBox="0 0 20 20" fill={C.textMuted}><path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-2.22l.123.489.804.804A1 1 0 0113 18H7a1 1 0 01-.707-1.707l.804-.804L7.22 15H5a2 2 0 01-2-2V5zm5.771 7H5V5h10v7H8.771z" clipRule="evenodd"/></svg>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{device}</p>
                {current && <span style={{ fontSize: 9, fontWeight: 500, padding: "2px 7px", borderRadius: 20, background: "rgba(107,125,74,0.12)", color: "#6B7D4A" }}>Current</span>}
              </div>
              <p style={{ fontSize: 11, color: C.textLight }}>{location} · {time}</p>
            </div>
            {!current && <button onClick={() => toast.success("Session revoked.")} style={{ padding: "6px 12px", borderRadius: 7, background: "transparent", border: `1px solid ${C.dangerBorder}`, cursor: "pointer", fontSize: 11, color: C.danger, fontFamily: font }}>Revoke</button>}
          </div>
        ))}
      </Card>
      <Card>
        <SectionHead title="Two-factor authentication" desc="Add an extra layer of security to your account." />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 9, background: "rgba(168,137,104,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 20 20" fill={C.textMuted}><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/></svg>
            </div>
            <div>
              <p style={{ fontSize: 13, fontWeight: 500, color: C.text }}>Authenticator app</p>
              <p style={{ fontSize: 11, color: C.textLight }}>Not configured · Recommended</p>
            </div>
          </div>
          <button onClick={() => toast.success("2FA setup coming soon.")} style={{ padding: "8px 16px", borderRadius: 8, background: `linear-gradient(135deg,${C.accentDark},${C.accent})`, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 500, color: "#FAF7F4", fontFamily: font }}>Set up 2FA</button>
        </div>
      </Card>
    </div>
  );
}
 
// ─── Tab: Appearance ──────────────────────────────────────────────
function AppearanceTab() {
  const [theme,   setTheme]   = useState("warm");
  const [density, setDensity] = useState("comfortable");
  const [sidebar, setSidebar] = useState("dark");
  const [saving,  setSaving]  = useState(false);
  const [dirty,   setDirty]   = useState(false);
 
  const save = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 700));
    toast.success("Appearance preferences saved.");
    setDirty(false); setSaving(false);
  };
 
  const OptionCard = ({ value, current, onSelect, children, label }) => (
    <div onClick={() => { onSelect(value); setDirty(true); }} style={{ border: `1.5px solid ${current === value ? "rgba(138,112,80,0.5)" : "rgba(168,137,104,0.15)"}`, borderRadius: 10, padding: "10px 12px", cursor: "pointer", background: current === value ? "rgba(138,112,80,0.05)" : "transparent", transition: "all 0.15s" }}>
      {children}
      <p style={{ fontSize: 11, fontWeight: current === value ? 500 : 400, color: current === value ? C.text : C.textMuted, marginTop: 8, textAlign: "center" }}>{label}</p>
    </div>
  );
 
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card>
        <SectionHead title="Color theme" desc="Choose the color palette for your Vela experience." />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: "1.5rem" }}>
          {[{val:"warm",label:"Warm Sand",swatches:["#F0EBE3","#8A6F52","#2C1A0E"]},{val:"slate",label:"Slate",swatches:["#F1F5F9","#64748B","#0F172A"]},{val:"forest",label:"Forest",swatches:["#F0F4EE","#6B7D4A","#1C2715"]}].map(({ val, label, swatches }) => (
            <OptionCard key={val} value={val} current={theme} onSelect={setTheme} label={label}>
              <div style={{ display: "flex", gap: 4, justifyContent: "center" }}>
                {swatches.map((s, i) => <div key={i} style={{ width: 24, height: 24, borderRadius: 6, background: s }} />)}
              </div>
            </OptionCard>
          ))}
        </div>
        <SectionHead title="Density" desc="Control how compact the interface feels." />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: "1.5rem" }}>
          {[{val:"compact",label:"Compact"},{val:"comfortable",label:"Comfortable"},{val:"spacious",label:"Spacious"}].map(({ val, label }) => (
            <OptionCard key={val} value={val} current={density} onSelect={setDensity} label={label}>
              <div style={{ display: "flex", flexDirection: "column", gap: val==="compact"?2:val==="comfortable"?4:7, padding: "0 4px" }}>
                {[70,100,55].map((w, i) => <div key={i} style={{ height: 4, width:`${w}%`, borderRadius: 2, background: "rgba(138,112,80,0.2)" }} />)}
              </div>
            </OptionCard>
          ))}
        </div>
        <SectionHead title="Sidebar style" desc="Choose how the navigation sidebar appears." />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 10, marginBottom: "1.5rem" }}>
          {[{val:"dark",label:"Dark sidebar"},{val:"light",label:"Light sidebar"}].map(({ val, label }) => (
            <OptionCard key={val} value={val} current={sidebar} onSelect={setSidebar} label={label}>
              <div style={{ height: 36, borderRadius: 6, background: val==="dark"?"#2C1A0E":"#FDFAF6", border:`1px solid ${val==="dark"?"transparent":"rgba(168,137,104,0.2)"}` }} />
            </OptionCard>
          ))}
        </div>
        <SaveBtn loading={saving} onClick={save} disabled={!dirty} />
      </Card>
    </div>
  );
}
 
// ─── Main SettingsPage ────────────────────────────────────────────
function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [user,      setUser]      = useState(null);   // live DB user object
  const [loadingMe, setLoadingMe] = useState(true);
  const { isTablet } = useBreakpoint();
 
  // ── On mount: fetch real user data from DB ─────────────────────
  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await API.get("/auth/me");
        setUser(res.data);
        // Keep localStorage in sync with DB truth
        localStorage.setItem("user", JSON.stringify(res.data));
      } catch {
        // Token expired or invalid — fall back to localStorage
        const stored = JSON.parse(localStorage.getItem("user") || "{}");
        setUser(stored);
      } finally {
        setLoadingMe(false);
      }
    };
    fetchMe();
  }, []);
 
  // ── Callback passed to tabs — updates live user state ─────────
  const handleUserUpdate = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);
 
  const tabs = [
    { id: "profile",       label: "Profile",       icon: <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/></svg> },
    { id: "workspace",     label: "Workspace",     icon: <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z"/></svg> },
    { id: "notifications", label: "Notifications", icon: <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/></svg> },
    { id: "security",      label: "Security",      icon: <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/></svg> },
    { id: "appearance",    label: "Appearance",    icon: <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 2a2 2 0 00-2 2v11a3 3 0 106 0V4a2 2 0 00-2-2H4zm1 14a1 1 0 100-2 1 1 0 000 2zm5-1.757l4.9-4.9a2 2 0 000-2.828L13.485 5.1a2 2 0 00-2.828 0L10 5.757v8.486zM16 18H9.071l6-6H16a2 2 0 012 2v2a2 2 0 01-2 2z" clipRule="evenodd"/></svg> },
  ];
 
  // Sidebar panels — receive live `user` prop
  const sidebarPanels = (
    <>
      <SessionCard        user={user} />
      <AccountHealthCard  user={user} />
      <QuickNavCard       activeTab={activeTab} onTabChange={setActiveTab} />
      <ContextTipCard     activeTab={activeTab} />
      <HelpCard />
    </>
  );
 
  // Loading skeleton for initial fetch
  if (loadingMe) {
    return (
      <Layout>
        <div style={{ maxWidth: 1160 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 40 }}>
            {[200, 140, 80].map((h, i) => (
              <div key={i} style={{ height: h, borderRadius: 13, background: "linear-gradient(90deg,rgba(168,137,104,0.07) 25%,rgba(168,137,104,0.13) 50%,rgba(168,137,104,0.07) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
            ))}
          </div>
        </div>
        <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      </Layout>
    );
  }
 
  return (
    <Layout>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}} @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
 
      <div style={{ maxWidth: 1160 }}>
 
        {/* ── Page header ── */}
        <div style={{ marginBottom: "2rem" }}>
          <p style={{ fontSize: 10, fontWeight: 500, color: "#A8895A", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#A8895A", opacity: 0.6, display: "inline-block" }} />
            Account
          </p>
          <h1 style={{ fontFamily: serif, fontSize: 26, fontWeight: 400, color: C.text, lineHeight: 1.2, marginBottom: 4 }}>
            Settings &amp; <em style={{ fontStyle: "italic", color: C.accent }}>preferences</em>
          </h1>
          <p style={{ fontSize: 13, color: C.textMuted, fontWeight: 300 }}>Manage your account, workspace, and application preferences.</p>
        </div>
 
        {/* ── Tab bar ── */}
        <div style={{ display: "flex", gap: 4, marginBottom: "1.75rem", padding: "5px", background: "rgba(168,137,104,0.07)", borderRadius: 12, flexWrap: "wrap" }}>
          {tabs.map(({ id, label, icon }) => (
            <TabBtn key={id} label={label} icon={icon} active={activeTab === id} onClick={() => setActiveTab(id)} />
          ))}
        </div>
 
        {/* ── Two-column layout ── */}
        <div style={{ display: "grid", gridTemplateColumns: isTablet ? "1fr" : "1fr 270px", gap: 20, alignItems: "start" }}>
 
          {/* ── LEFT: tab content ── */}
          <div style={{ minWidth: 0 }}>
            {activeTab === "profile"       && <ProfileTab       user={user} onUserUpdate={handleUserUpdate} />}
            {activeTab === "workspace"     && <WorkspaceTab />}
            {activeTab === "notifications" && <NotificationsTab user={user} onUserUpdate={handleUserUpdate} />}
            {activeTab === "security"      && <SecurityTab      user={user} onUserUpdate={handleUserUpdate} />}
            {activeTab === "appearance"    && <AppearanceTab />}
 
            {isTablet && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 12, marginTop: 20 }}>
                <SessionCard       user={user} />
                <AccountHealthCard user={user} />
                <QuickNavCard      activeTab={activeTab} onTabChange={setActiveTab} />
                <ContextTipCard    activeTab={activeTab} />
                <HelpCard />
              </div>
            )}
          </div>
 
          {/* ── RIGHT: sidebar (desktop only) ── */}
          {!isTablet && <div style={{ minWidth: 0 }}>{sidebarPanels}</div>}
 
        </div>
      </div>
    </Layout>
  );
}
 
export default SettingsPage;