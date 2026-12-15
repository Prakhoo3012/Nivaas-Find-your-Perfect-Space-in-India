import { useState } from "react";
import { useNavigate } from "react-router-dom";
import LoginForm from "../components/auth/LoginForm";
import RegisterForm from "../components/auth/RegisterForm";

export default function AuthPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("login");

  return (
    <div className="auth-root">
      <div className="auth-left">
        <div className="auth-left-pattern" />
        <div className="auth-brand">
          <div className="auth-logo">
            <div
              className="auth-logo-icon cursor-pointer"
              onClick={() => navigate("/")}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#F5F0E8"
                strokeWidth="2"
              >
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <span
              className="auth-logo-name cursor-pointer"
              onClick={() => navigate("/")}
            >
              Nivaas
            </span>
          </div>
        </div>
        <div className="auth-left-content">
          <h1 className="auth-left-headline">
            Find your
            <br />
            <em>perfect</em>
            <br />
            space
          </h1>
          <p className="auth-left-desc">
            Rooms, PGs, flats and houses across India, rented directly from
            their owners.
          </p>
        </div>
        <div className="auth-left-stats">
          {[
            ["₹0", "Brokerage"],
            ["Free", "To list"],
            ["Direct", "From owners"],
          ].map(([n, l]) => (
            <div className="auth-stat" key={l}>
              <span className="auth-stat-num">{n}</span>
              <span className="auth-stat-label">{l}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-form-container">
          <div className="auth-tabs">
            <button
              className={`auth-tab${tab === "login" ? " active" : ""}`}
              onClick={() => setTab("login")}
            >
              Sign in
            </button>
            <button
              className={`auth-tab${tab === "register" ? " active" : ""}`}
              onClick={() => setTab("register")}
            >
              Create account
            </button>
            <div
              className="auth-tab-indicator"
              style={{ width: "50%", left: tab === "login" ? "0%" : "50%" }}
            />
          </div>
          <div key={tab} style={{ animation: "fadeUp 0.3s ease both" }}>
            {tab === "login" ? <LoginForm /> : <RegisterForm />}
          </div>
          <div className="auth-footer">
            {tab === "login" ? (
              <>
                Don't have an account?{" "}
                <a onClick={() => setTab("register")}>Sign up free</a>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <a onClick={() => setTab("login")}>Sign in</a>
              </>
            )}
          </div>
          <div style={{ textAlign: "center", marginTop: "1rem" }}>
            <button
              onClick={() => navigate("/")}
              style={{
                background: "none",
                border: "none",
                color: "var(--stone)",
                fontSize: "0.78rem",
                cursor: "pointer",
                textDecoration: "underline",
              }}
            >
              ← Back to listings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
