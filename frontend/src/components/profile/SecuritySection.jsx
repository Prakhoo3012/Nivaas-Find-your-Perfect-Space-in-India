import { useState } from "react";
import { comingSoon } from "../../utils/comingSoon";
import api from "../../api/axiosInstance";
import Toggle from "./Toggle";

export default function SecuritySection({ addToast }) {
  const [changingPw, setChangingPw] = useState(false);
  const [form, setForm] = useState({ current: "", newPw: "", confirm: "" });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSave = async () => {
    if (form.newPw !== form.confirm) {
      addToast("Passwords don't match", "error");
      return;
    }
    if (form.newPw.length < 8) {
      addToast("Password must be at least 8 characters", "error");
      return;
    }
    setSaving(true);
    try {
      await api.patch("/users/change-password", {
        currentPassword: form.current,
        newPassword: form.newPw,
      });
      setChangingPw(false);
      setForm({ current: "", newPw: "", confirm: "" });
      addToast("Password updated!", "success");
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to update password.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="up-section">
      <div className="up-section-head">
        <span className="up-section-title">Security</span>
      </div>
      <div className="up-section-body">
        {/* Password */}
        <div style={{ marginBottom: "1.25rem" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: changingPw ? "1rem" : 0,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "0.85rem",
                  color: "var(--d-text)",
                  marginBottom: 2,
                }}
              >
                Password
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--d-text3)" }}>
                Use at least 8 characters
              </div>
            </div>
            {!changingPw && (
              <button className="td-btn-sm" onClick={() => setChangingPw(true)}>
                Change
              </button>
            )}
          </div>
          {changingPw && (
            <div className="up-form-grid" style={{ marginTop: "0.75rem" }}>
              {[
                ["current", "Current password"],
                ["newPw", "New password"],
                ["confirm", "Confirm new password"],
              ].map(([k, label]) => (
                <div key={k} className="up-form-group">
                  <label className="up-label">{label}</label>
                  <input
                    className="up-input"
                    type="password"
                    value={form[k]}
                    onChange={set(k)}
                    placeholder="••••••••"
                  />
                </div>
              ))}
              <div className="up-form-group" style={{ gridColumn: "1/-1" }}>
                <div
                  className="up-save-bar"
                  style={{ paddingTop: 0, marginTop: 0, border: "none" }}
                >
                  <button
                    className="up-btn-cancel"
                    onClick={() => setChangingPw(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="up-btn-save"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? "Saving…" : "Update password"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div
          style={{
            height: 1,
            background: "var(--d-border)",
            marginBottom: "1.25rem",
          }}
        />

        {/* 2FA */}
        {[
          {
            title: "Two-factor authentication",
            desc: "Add an extra layer of security to your account",
            key: "2fa",
          },
          {
            title: "Login notifications",
            desc: "Get notified when someone logs into your account",
            key: "loginNotif",
          },
        ].map((item) => (
          <div key={item.key} className="up-pref-item">
            <div className="up-pref-left">
              <div className="up-pref-title">{item.title}</div>
              <div className="up-pref-desc">{item.desc}</div>
            </div>
            <Toggle on={false} onToggle={() => comingSoon(item.title)} />
          </div>
        ))}
      </div>
    </div>
  );
}
