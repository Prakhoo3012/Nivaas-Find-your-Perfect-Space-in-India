import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToasts } from "../../hooks/useToasts";
import ToastList from "../common/ToastList";
import EyeIcon from "./EyeIcon";

export default function LoginForm() {
  const navigate = useNavigate();
  const [form, setFormV] = useState({ email: "", password: "", username: "" });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toasts, addToast } = useToasts(4000);
  const { login } = useAuth();

  const handleApiError = (err) => {
    if (!err.response) return addToast("Server not reachable 🚫", "error");

    switch (err.response.status) {
      case 400:
        return addToast(
          err.response.data?.message || "Invalid input ❌",
          "error",
        );
      case 401:
        return addToast("Invalid credentials ❌", "error");
      case 404:
        return addToast("API not found ❌", "error");
      case 500:
        return addToast("Server error ⚠️", "error");
      default:
        return addToast(err.response.data?.message || "Error ❌", "error");
    }
  };

  const set = (k, v) => {
    setFormV((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };
  const validate = () => {
    const e = {};
    if (!form.email) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email";
    if (!form.password) e.password = "Password is required";
    if (!form.username) e.username = "Username is required";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }

    try {
      setErrors({});
      setLoading(true);

      // login() handles token storage
      await login(form);
      navigate("/smart-dashboard");
    } catch (err) {
      handleApiError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2 className="auth-heading">Welcome back</h2>
      <p className="auth-subheading">Sign in to access your dashboard.</p>
      <div className="form-group">
        <label className="form-label">Username</label>
        <input
          className={`form-input${errors.username ? " error" : ""}`}
          type="text"
          placeholder="example"
          value={form.username}
          onChange={(e) => set("username", e.target.value)}
        />
        {errors.username && <div className="form-error">{errors.username}</div>}
      </div>
      <div className="form-group">
        <label className="form-label">Email</label>
        <input
          className={`form-input${errors.email ? " error" : ""}`}
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
        />
        {errors.email && <div className="form-error">{errors.email}</div>}
      </div>
      <div className="form-group">
        <label className="form-label">Password</label>
        <div className="form-input-wrap">
          <input
            className={`form-input${errors.password ? " error" : ""}`}
            type={showPw ? "text" : "password"}
            placeholder="Your password"
            value={form.password}
            onChange={(e) => set("password", e.target.value)}
            style={{ paddingRight: "2.5rem" }}
          />
          <button
            className="input-icon"
            onClick={() => setShowPw((v) => !v)}
            type="button"
          >
            <EyeIcon open={showPw} />
          </button>
        </div>
        {errors.password && <div className="form-error">{errors.password}</div>}
      </div>
      <button
        className="btn-primary-auth"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <>
            <div className="spinner" />
            Signing in…
          </>
        ) : (
          "Sign in"
        )}
      </button>

      {/* ── Toasts ───────────────────────────────────────────── */}
      <ToastList toasts={toasts} />
    </>
  );
}
