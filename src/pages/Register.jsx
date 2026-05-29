import { useState } from "react";
import API from "../api/axios";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";

// ─── Design tokens ──────────────────────────────────────────────
const C = {
  bg:         "#0A0A0F",
  bgPanel:    "#0D0D16",
  accent:     "#635BFF",
  accentSoft: "rgba(99,91,255,0.12)",
  accentBorder:"rgba(99,91,255,0.25)",
  border:     "rgba(255,255,255,0.08)",
  borderHover:"rgba(255,255,255,0.14)",
  inputBg:    "rgba(255,255,255,0.04)",
  inputFocus: "rgba(99,91,255,0.06)",
  white:      "#ffffff",
  textMuted:  "rgba(255,255,255,0.35)",
  textDim:    "rgba(255,255,255,0.2)",
  textGhost:  "rgba(255,255,255,0.25)",
  success:    "#10B981",
  error:      "#EF4444",
};

const font = "'DM Sans', sans-serif";
const serif = "'DM Serif Display', serif";

const strengthColors = ["#EF4444", "#F59E0B", "#10B981", "#6EE7B7"];
const strengthLabels = ["Weak", "Fair", "Good", "Strong"];

// ─── Sub-components ──────────────────────────────────────────────
function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{
        display: "block", fontSize: 11, fontWeight: 500,
        color: C.textMuted, marginBottom: 7,
        letterSpacing: "0.06em", textTransform: "uppercase",
      }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function TextInput({ icon: Icon, right, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      {Icon && (
        <Icon style={{
          position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)",
          width: 15, height: 15, color: C.textDim, pointerEvents: "none",
        }} />
      )}
      <input
        {...props}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: "100%",
          padding: "11px 14px 11px 40px",
          paddingRight: right ? 60 : 14,
          fontSize: 13, fontFamily: font,
          background: focused ? C.inputFocus : C.inputBg,
          border: `1px solid ${focused ? "rgba(99,91,255,0.6)" : C.border}`,
          borderRadius: 10, color: C.white, outline: "none",
          boxShadow: focused ? "0 0 0 3px rgba(99,91,255,0.1)" : "none",
          transition: "border-color 0.2s, background 0.2s, box-shadow 0.2s",
        }}
      />
      {right}
    </div>
  );
}

// ─── Sidebar step tracker ─────────────────────────────────────────
const steps = [
  { n: 1, label: "Choose a plan",    state: "done"    },
  { n: 2, label: "Create account",   state: "active"  },
  { n: 3, label: "Verify email",     state: "pending" },
  { n: 4, label: "Set up workspace", state: "pending" },
];

function StepDot({ state, n }) {
  const base = {
    width: 28, height: 28, borderRadius: "50%",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 11, fontWeight: 500, flexShrink: 0, zIndex: 1,
  };
  if (state === "active")  return <div style={{ ...base, background: C.accent, border: `1px solid ${C.accent}`, boxShadow: `0 0 16px rgba(99,91,255,0.5)` }}><span style={{ color: "#fff" }}>{n}</span></div>;
  if (state === "done")    return <div style={{ ...base, background: "rgba(99,91,255,0.2)", border: "1px solid rgba(99,91,255,0.4)" }}><CheckIcon /></div>;
  return <div style={{ ...base, background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}` }}><span style={{ color: C.textDim }}>{n}</span></div>;
}

function CheckIcon() {
  return <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="rgba(99,91,255,0.9)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

// ─── Main component ───────────────────────────────────────────────
function Register() {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName,  setLastName]  = useState("");
  const [email,     setEmail]     = useState("");
  const [password,  setPassword]  = useState("");
  const [showPw,    setShowPw]    = useState(false);
  const [agreed,    setAgreed]    = useState(false);
  const [loading,   setLoading]   = useState(false);

  const getStrength = (pw) => {
    let s = 0;
    if (pw.length >= 8) s++;
    if (/[A-Z]/.test(pw)) s++;
    if (/[0-9]/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    return s;
  };

  const strength = getStrength(password);
  const isValid  = firstName && lastName && email.includes("@") && password.length >= 6 && agreed;

  const handleSubmit = async () => {
    setLoading(true);
    const t = toast.loading("Securing your account…");
    try {
      await API.post("/auth/register", { name: `${firstName} ${lastName}`, email, password });
      toast.success(`Welcome, ${firstName}! Check your inbox.`, { id: t });
      setTimeout(() => navigate("/"), 1400);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Registration failed. Please try again.", { id: t });
      setLoading(false);
    }
  };

  return (
    <>
      {/* Google Fonts */}
      <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet" />

      <div style={{ display: "flex", minHeight: "100vh", background: C.bg, fontFamily: font }}>

        {/* ── Left sidebar ── */}
        <div style={{
          width: 256, flexShrink: 0, background: C.bgPanel,
          borderRight: `1px solid ${C.border}`,
          display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: "2rem 1.75rem",
        }}>
          {/* Brand */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "2.5rem" }}>
              <div style={{
                width: 34, height: 34, borderRadius: 10,
                background: "linear-gradient(135deg,#635BFF,#8B5CF6)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="16" height="16" viewBox="0 0 20 20" fill="white">
                  <path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm0 3a3 3 0 110 6 3 3 0 010-6zm0 11a7 7 0 01-5.468-2.61A4.5 4.5 0 0110 11.5a4.5 4.5 0 015.468 1.89A7 7 0 0110 16z"/>
                </svg>
              </div>
              <span style={{ fontSize: 15, fontWeight: 500, color: C.white, letterSpacing: "-0.02em" }}>Vela</span>
            </div>

            {/* Steps */}
            <div>
              {steps.map(({ n, label, state }, idx) => (
                <div key={n} style={{ display: "flex", alignItems: "flex-start", gap: 14, padding: "11px 0", position: "relative" }}>
                  {idx < steps.length - 1 && (
                    <div style={{ position: "absolute", left: 14, top: 38, width: 1, height: "calc(100% - 14px)", background: "rgba(255,255,255,0.06)" }} />
                  )}
                  <StepDot state={state} n={n} />
                  <span style={{
                    paddingTop: 6, fontSize: 12, fontWeight: 400,
                    color: state === "active" ? C.white : state === "done" ? "rgba(99,91,255,0.9)" : C.textDim,
                  }}>
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Trust badges */}
          <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: "1rem" }}>
            {["256-bit AES encryption", "SOC 2 Type II certified", "No data sold. Ever."].map(t => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(99,91,255,0.5)", flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", lineHeight: 1.5 }}>{t}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right form ── */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem", background: C.bg }}>
          <div style={{ width: "100%", maxWidth: 400 }}>

            {/* Step pill */}
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              background: C.accentSoft, border: `1px solid ${C.accentBorder}`,
              borderRadius: 20, padding: "4px 12px 4px 8px", marginBottom: "1.5rem",
            }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.accent, boxShadow: `0 0 6px ${C.accent}` }} />
              <span style={{ fontSize: 11, fontWeight: 500, color: C.accent, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                Step 2 of 4
              </span>
            </div>

            {/* Heading */}
            <h2 style={{ fontFamily: serif, fontSize: 30, fontWeight: 400, color: C.white, lineHeight: 1.15, marginBottom: 6, letterSpacing: "-0.02em" }}>
              Create your<br /><em style={{ color: C.accent, fontStyle: "italic" }}>account</em>
            </h2>
            <p style={{ fontSize: 13, color: C.textMuted, marginBottom: "1.75rem", fontWeight: 300 }}>
              You're almost in. Fill in your details below.
            </p>

            {/* Name row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
              <Field label="First name">
                <TextInput id="fname" type="text" placeholder="Jane" value={firstName} onChange={e => setFirstName(e.target.value)} />
              </Field>
              <Field label="Last name">
                <TextInput id="lname" type="text" placeholder="Smith" value={lastName} onChange={e => setLastName(e.target.value)} />
              </Field>
            </div>

            <Field label="Work email">
              <TextInput type="email" placeholder="jane@company.com" value={email} onChange={e => setEmail(e.target.value)} />
            </Field>

            <Field label="Password">
              <TextInput
                type={showPw ? "text" : "password"}
                placeholder="8+ characters"
                value={password}
                onChange={e => setPassword(e.target.value)}
                right={
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    style={{
                      position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
                      background: "none", border: "none", cursor: "pointer",
                      fontSize: 11, fontWeight: 500, color: C.textDim,
                      letterSpacing: "0.04em", fontFamily: font,
                    }}
                  >
                    {showPw ? "HIDE" : "SHOW"}
                  </button>
                }
              />
              {password && (
                <>
                  <div style={{ display: "flex", gap: 3, marginTop: 8 }}>
                    {[0,1,2,3].map(i => (
                      <div key={i} style={{
                        height: 2, flex: 1, borderRadius: 2,
                        background: i < strength ? strengthColors[strength - 1] : "rgba(255,255,255,0.06)",
                        transition: "background 0.3s",
                      }} />
                    ))}
                  </div>
                  <p style={{ fontSize: 11, marginTop: 5, color: strengthColors[strength - 1], fontWeight: 300 }}>
                    {strengthLabels[strength - 1]}
                  </p>
                </>
              )}
            </Field>

            {/* Terms */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10, margin: "16px 0" }}>
              <input
                type="checkbox" id="agree" checked={agreed}
                onChange={e => setAgreed(e.target.checked)}
                style={{ marginTop: 2, accentColor: C.accent, width: 15, height: 15 }}
              />
              <label htmlFor="agree" style={{ fontSize: 12, color: C.textMuted, lineHeight: 1.5, cursor: "pointer" }}>
                I agree to the{" "}
                <Link to="/terms" style={{ color: "rgba(99,91,255,0.8)", textDecoration: "none" }}>Terms of Service</Link>
                {" "}and{" "}
                <Link to="/privacy" style={{ color: "rgba(99,91,255,0.8)", textDecoration: "none" }}>Privacy Policy</Link>
              </label>
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={!isValid || loading}
              style={{
                width: "100%", padding: 13, fontFamily: font, fontSize: 13, fontWeight: 500,
                border: "none", borderRadius: 10, cursor: isValid && !loading ? "pointer" : "not-allowed",
                background: isValid && !loading ? "linear-gradient(135deg,#635BFF,#8B5CF6)" : "rgba(255,255,255,0.06)",
                color: isValid && !loading ? "#fff" : C.textDim,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                transition: "opacity 0.2s", marginTop: 4,
              }}
            >
              {loading ? "Creating account…" : (
                <>
                  Create account
                  <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"/>
                  </svg>
                </>
              )}
            </button>

            {/* Divider */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "16px 0" }}>
              <div style={{ flex: 1, height: 1, background: C.border }} />
              <span style={{ fontSize: 11, color: C.textDim, whiteSpace: "nowrap" }}>or continue with</span>
              <div style={{ flex: 1, height: 1, background: C.border }} />
            </div>

            {/* OAuth */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
              {[
                { label: "Google",   icon: <GoogleIcon /> },
                { label: "Facebook", icon: <FacebookIcon /> },
              ].map(({ label, icon }) => (
                <button key={label} style={{
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                  padding: 10, background: C.inputBg, border: `1px solid ${C.border}`,
                  borderRadius: 10, cursor: "pointer", fontFamily: font, fontSize: 12, fontWeight: 400,
                  color: C.textGhost, transition: "background 0.15s, border-color 0.15s",
                }}>
                  {icon}{label}
                </button>
              ))}
            </div>

            <p style={{ textAlign: "center", fontSize: 12, color: C.textMuted }}>
              Already have an account?{" "}
              <Link to="/" style={{ color: "rgba(99,91,255,0.8)", fontWeight: 500, textDecoration: "none" }}>Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

function GoogleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none">
      <path d="M19.6 10.227c0-.709-.064-1.39-.182-2.045H10v3.868h5.382a4.6 4.6 0 01-1.996 3.018v2.51h3.232c1.891-1.742 2.982-4.305 2.982-7.35z" fill="#4285F4"/>
      <path d="M10 20c2.7 0 4.964-.895 6.618-2.423l-3.232-2.509c-.895.6-2.04.955-3.386.955-2.605 0-4.81-1.759-5.595-4.123H1.064v2.59A9.996 9.996 0 0010 20z" fill="#34A853"/>
      <path d="M4.405 11.9a6.014 6.014 0 010-3.8V5.51H1.064a10.01 10.01 0 000 8.98l3.34-2.59z" fill="#FBBC05"/>
      <path d="M10 3.977c1.468 0 2.786.505 3.822 1.496l2.868-2.868C14.959.99 12.695 0 10 0 6.09 0 2.71 2.24 1.064 5.51l3.34 2.59C5.192 5.736 7.396 3.977 10 3.977z" fill="#EA4335"/>
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="#1877F2">
      <path d="M20 10c0-5.523-4.477-10-10-10S0 4.477 0 10c0 4.991 3.657 9.128 8.438 9.878V12.89h-2.54V10h2.54V7.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V10h2.773l-.443 2.89h-2.33v6.988C16.343 19.128 20 14.991 20 10z"/>
    </svg>
  );
}

export default Register;