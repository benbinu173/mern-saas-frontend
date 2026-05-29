import { useState } from "react";
import API from "../api/axios";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";

// ─── Design tokens ───────────────────────────────────────────────
const C = {
  bg:           "#F0EBE3",
  bgDark:       "#2C1A0E",
  cream:        "#FDFAF6",
  parchment:    "#F5EFE6",
  text:         "#2C1A0E",
  textMid:      "#7A5F46",
  textMuted:    "#8A7060",
  textLight:    "#B8A090",
  accent:       "#8A6F52",
  accentDark:   "#6B4F32",
  accentLight:  "#C4A787",
  border:       "rgba(168,137,104,0.22)",
  borderHover:  "rgba(138,112,80,0.4)",
  inputBg:      "rgba(255,255,255,0.6)",
  inputFocus:   "rgba(255,255,255,0.92)",
};

const font   = "'DM Sans', sans-serif";
const serif  = "'Fraunces', serif";

// ─── Reusable field wrapper ──────────────────────────────────────
function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{
        display: "block", fontSize: 11, fontWeight: 500,
        color: C.textMuted, marginBottom: 7,
        letterSpacing: "0.05em", textTransform: "uppercase",
      }}>
        {label}
      </label>
      {children}
    </div>
  );
}

// ─── Input with icon ─────────────────────────────────────────────
function TextInput({ Icon, rightSlot, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      {Icon && (
        <Icon style={{
          position: "absolute", left: 13, top: "50%",
          transform: "translateY(-50%)", width: 14, height: 14,
          color: "rgba(138,112,80,0.45)", pointerEvents: "none",
        }} />
      )}
      <input
        {...props}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: "100%",
          padding: "11px 14px 11px 40px",
          paddingRight: rightSlot ? 58 : 14,
          fontSize: 13, fontFamily: font,
          background: focused ? C.inputFocus : C.inputBg,
          border: `1px solid ${focused ? "rgba(138,111,82,0.55)" : C.border}`,
          borderRadius: 10, color: C.text, outline: "none",
          boxShadow: focused ? "0 0 0 3px rgba(138,111,82,0.1)" : "none",
          transition: "border-color 0.2s, background 0.2s, box-shadow 0.2s",
        }}
      />
      {rightSlot}
    </div>
  );
}

// ─── Success popup ───────────────────────────────────────────────
function SuccessPopup({ email, onDismiss }) {
  const parts    = email.split("@")[0].split(".");
  const name     = parts.map(p => p[0].toUpperCase() + p.slice(1)).join(" ");
  const initials = (parts[0][0] + (parts[1]?.[0] ?? parts[0][1] ?? "")).toUpperCase();

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onDismiss()}
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        background: "rgba(44,26,14,0.5)",
        display: "flex", alignItems: "center", justifyContent: "center",
        animation: "fadeIn 0.2s ease",
      }}
    >
      <div style={{
        background: C.cream, borderRadius: 16,
        padding: "2.5rem 2rem", maxWidth: 340, width: "90%",
        textAlign: "center", animation: "popIn 0.3s cubic-bezier(0.34,1.56,0.64,1)",
      }}>
        {/* Icon */}
        <div style={{
          width: 56, height: 56, borderRadius: "50%",
          background: `linear-gradient(135deg, ${C.accentDark}, ${C.accent})`,
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 1.25rem",
        }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>

        <h3 style={{ fontFamily: serif, fontSize: 22, fontWeight: 400, color: C.text, marginBottom: 8 }}>
          Welcome back!
        </h3>
        <p style={{ fontSize: 13, color: C.textMuted, lineHeight: 1.6, marginBottom: "1.5rem" }}>
          You've signed in successfully. Taking you to your dashboard now.
        </p>

        {/* User pill */}
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          background: C.bg, borderRadius: 10, padding: "10px 12px",
          marginBottom: "1.5rem", textAlign: "left",
        }}>
          <div style={{
            width: 38, height: 38, borderRadius: "50%",
            background: `linear-gradient(135deg, ${C.accent}, ${C.accentLight})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: serif, fontSize: 15, color: "#fff", flexShrink: 0,
          }}>
            {initials}
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{name}</p>
            <p style={{ fontSize: 11, color: C.textMuted, marginTop: 1 }}>{email}</p>
          </div>
        </div>

        <button
          onClick={onDismiss}
          style={{
            width: "100%", padding: 12, fontFamily: font, fontSize: 13, fontWeight: 500,
            border: "none", borderRadius: 10, cursor: "pointer",
            background: `linear-gradient(135deg, ${C.accentDark}, ${C.accent})`,
            color: "#FAF7F4", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}
        >
          Go to dashboard
          <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

// ─── Icons (inline SVG components) ───────────────────────────────
const EmailIcon = (props) => (
  <svg {...props} viewBox="0 0 20 20" fill="currentColor">
    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
  </svg>
);

const LockIcon = (props) => (
  <svg {...props} viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/>
  </svg>
);

// ─── Main Login component ─────────────────────────────────────────
function Login() {
  const navigate = useNavigate();
  const [email,   setEmail]   = useState("");
  const [password, setPassword] = useState("");
  const [showPw,  setShowPw]  = useState(false);
  const [loading, setLoading] = useState(false);
  const [popup,   setPopup]   = useState(false);

  const isValid = email.includes("@") && password.length >= 4;

  const handleSubmit = async () => {
    setLoading(true);
    const t = toast.loading("Verifying credentials…");
    try {
      const res = await API.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      toast.success("Signed in successfully.", { id: t });
      setPopup(true);
    } catch (err) {
      const msg = err?.response?.data?.message || "Invalid email or password.";
      toast.error(msg, { id: t });
      setLoading(false);
    }
  };

  return (
    <>
      {/* Fonts */}
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,500;1,400&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet" />

      {/* Keyframes */}
      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes popIn  { from { opacity: 0; transform: scale(0.88) } to { opacity: 1; transform: scale(1) } }
        input::placeholder { color: rgba(138,112,80,0.38) }
      `}</style>

      {popup && (
        <SuccessPopup email={email} onDismiss={() => { setPopup(false); navigate("/dashboard"); }} />
      )}

      <div style={{ display: "flex", minHeight: "100vh", background: C.bg, fontFamily: font }}>

        {/* ── Left: Form ── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "3rem 2.5rem", position: "relative", overflow: "hidden" }}>

          {/* Subtle background grid */}
          <div style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            backgroundImage: "linear-gradient(rgba(168,137,104,0.07) 1px,transparent 1px),linear-gradient(90deg,rgba(168,137,104,0.07) 1px,transparent 1px)",
            backgroundSize: "40px 40px",
          }} />

          {/* Ambient blobs */}
          <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle,rgba(196,167,135,0.3) 0%,transparent 70%)", top: -100, left: -100, pointerEvents: "none" }} />
          <div style={{ position: "absolute", width: 280, height: 280, borderRadius: "50%", background: "radial-gradient(circle,rgba(168,137,104,0.18) 0%,transparent 70%)", bottom: -60, right: -40, pointerEvents: "none" }} />

          <div style={{ width: "100%", maxWidth: 380, position: "relative", zIndex: 1 }}>

            {/* Brand */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "2.5rem" }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: `linear-gradient(135deg,${C.accentDark},${C.accentLight})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="16" height="16" viewBox="0 0 20 20" fill="white"><path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm0 3a3 3 0 110 6 3 3 0 010-6zm0 11a7 7 0 01-5.468-2.61A4.5 4.5 0 0110 11.5a4.5 4.5 0 015.468 1.89A7 7 0 0110 16z"/></svg>
              </div>
              <span style={{ fontSize: 15, fontWeight: 500, color: C.text, letterSpacing: "-0.02em" }}>Vela</span>
            </div>

            {/* Heading */}
            <p style={{ fontSize: 11, fontWeight: 500, color: "#A8895A", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>
              Welcome back
            </p>
            <h2 style={{ fontFamily: serif, fontSize: 34, fontWeight: 400, color: C.text, lineHeight: 1.15, letterSpacing: "-0.02em", marginBottom: 6 }}>
              Sign in to your<br /><em style={{ color: C.accent, fontStyle: "italic" }}>workspace</em>
            </h2>
            <p style={{ fontSize: 13, color: C.textMuted, fontWeight: 300, marginBottom: "2rem" }}>
              Good to see you again. Enter your details below.
            </p>

            <Field label="Email address">
              <TextInput Icon={EmailIcon} type="email" placeholder="jane@company.com" value={email} onChange={e => setEmail(e.target.value)} />
            </Field>

            <Field label="Password">
              <TextInput
                Icon={LockIcon}
                type={showPw ? "text" : "password"}
                placeholder="Your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 10, fontWeight: 500, color: C.textMuted, letterSpacing: "0.06em", fontFamily: font }}
                  >
                    {showPw ? "HIDE" : "SHOW"}
                  </button>
                }
              />
              <a href="#" style={{ display: "block", textAlign: "right", fontSize: 11, color: "#A8895A", textDecoration: "none", marginTop: 6 }}>
                Forgot password?
              </a>
            </Field>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={!isValid || loading}
              style={{
                width: "100%", padding: 13, fontFamily: font, fontSize: 13, fontWeight: 500,
                border: "none", borderRadius: 10,
                background: isValid && !loading ? `linear-gradient(135deg,${C.accentDark},${C.accent})` : "rgba(138,112,80,0.18)",
                color: isValid && !loading ? "#FAF7F4" : "rgba(138,112,80,0.4)",
                cursor: isValid && !loading ? "pointer" : "not-allowed",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                transition: "opacity 0.2s", marginTop: 4, letterSpacing: "0.01em",
              }}
            >
              {loading ? "Signing in…" : (
                <>
                  Sign in
                  <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"/>
                  </svg>
                </>
              )}
            </button>

            {/* Divider */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "18px 0" }}>
              <div style={{ flex: 1, height: 1, background: "rgba(168,137,104,0.2)" }} />
              <span style={{ fontSize: 11, color: C.textLight }}>or continue with</span>
              <div style={{ flex: 1, height: 1, background: "rgba(168,137,104,0.2)" }} />
            </div>

            {/* OAuth */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 18 }}>
              {[
                { label: "Google",   Icon: <GoogleIcon /> },
                { label: "Facebook", Icon: <FacebookIcon /> },
              ].map(({ label, Icon: Ic }) => (
                <button key={label} style={{
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                  padding: 10, background: "rgba(255,255,255,0.55)",
                  border: `1px solid ${C.border}`, borderRadius: 10,
                  cursor: "pointer", fontFamily: font, fontSize: 12,
                  fontWeight: 400, color: "#7A5F46",
                  transition: "background 0.15s",
                }}>
                  {Ic}{label}
                </button>
              ))}
            </div>

            <p style={{ textAlign: "center", fontSize: 12, color: C.textLight }}>
              Don't have an account?{" "}
              <Link to="/register" style={{ color: C.accent, fontWeight: 500, textDecoration: "none" }}>Create one</Link>
            </p>

          </div>
        </div>

        {/* ── Right: Dark panel ── */}
        <div style={{ width: 280, flexShrink: 0, background: C.bgDark, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "2.5rem 2rem", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", width: 360, height: 360, borderRadius: "50%", background: "radial-gradient(circle,rgba(196,167,135,0.1) 0%,transparent 70%)", top: -100, right: -120, pointerEvents: "none" }} />

          {/* Quote */}
          <div style={{ position: "relative", zIndex: 1 }}>
            <span style={{ display: "block", fontFamily: serif, fontSize: 52, color: "rgba(196,167,135,0.2)", lineHeight: 0.7, marginBottom: 14 }}>"</span>
            <p style={{ fontFamily: serif, fontSize: 19, fontWeight: 400, fontStyle: "italic", color: "rgba(255,255,255,0.82)", lineHeight: 1.55, marginBottom: "1.5rem" }}>
              Vela transformed how our team collaborates. It's the only tool we actually kept using.
            </p>
            <div>
              <p style={{ fontSize: 12, fontWeight: 500, color: "rgba(196,167,135,0.88)", marginBottom: 2 }}>Sarah Okonkwo</p>
              <p style={{ fontSize: 11, color: "rgba(196,167,135,0.45)", fontWeight: 300 }}>Head of Product, Meridian Labs</p>
            </div>
          </div>

          {/* Metrics */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, position: "relative", zIndex: 1 }}>
            {[["98%","Uptime SLA"],["40k+","Teams"],["4.9","App Store"],["2min","Avg setup"]].map(([val,lbl]) => (
              <div key={lbl} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "14px 12px" }}>
                <p style={{ fontFamily: serif, fontSize: 22, fontWeight: 400, color: "#E8D5BE", marginBottom: 2 }}>{val}</p>
                <p style={{ fontSize: 10, color: "rgba(196,167,135,0.45)", letterSpacing: "0.04em", textTransform: "uppercase" }}>{lbl}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </>
  );
}

const GoogleIcon   = () => <svg width="15" height="15" viewBox="0 0 20 20" fill="none"><path d="M19.6 10.227c0-.709-.064-1.39-.182-2.045H10v3.868h5.382a4.6 4.6 0 01-1.996 3.018v2.51h3.232c1.891-1.742 2.982-4.305 2.982-7.35z" fill="#4285F4"/><path d="M10 20c2.7 0 4.964-.895 6.618-2.423l-3.232-2.509c-.895.6-2.04.955-3.386.955-2.605 0-4.81-1.759-5.595-4.123H1.064v2.59A9.996 9.996 0 0010 20z" fill="#34A853"/><path d="M4.405 11.9a6.014 6.014 0 010-3.8V5.51H1.064a10.01 10.01 0 000 8.98l3.34-2.59z" fill="#FBBC05"/><path d="M10 3.977c1.468 0 2.786.505 3.822 1.496l2.868-2.868C14.959.99 12.695 0 10 0 6.09 0 2.71 2.24 1.064 5.51l3.34 2.59C5.192 5.736 7.396 3.977 10 3.977z" fill="#EA4335"/></svg>;
const FacebookIcon = () => <svg width="15" height="15" viewBox="0 0 20 20" fill="#1877F2"><path d="M20 10c0-5.523-4.477-10-10-10S0 4.477 0 10c0 4.991 3.657 9.128 8.438 9.878V12.89h-2.54V10h2.54V7.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V10h2.773l-.443 2.89h-2.33v6.988C16.343 19.128 20 14.991 20 10z"/></svg>;

export default Login;