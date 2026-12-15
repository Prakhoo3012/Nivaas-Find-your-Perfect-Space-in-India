import { useState } from "react";
import api from "../../api/axiosInstance";

export default function PersonalInfo({
  user,
  addToast,
  updateUser,
  editing,
  setEditing,
}) {
  const [saving, setSaving] = useState(false);
  const toForm = () => ({
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    phone: user.phone ?? "",
    city: user.city ?? "",
    state: user.state ?? "",
    about: user.about ?? "",
  });
  const [form, setForm] = useState(toForm);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.patch("/users/update-profile", form);
      updateUser(res.data.data);
      setEditing(false);
      addToast("Profile updated successfully!", "success");
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to save. Try again.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm(toForm());
    setEditing(false);
  };

  return (
    <div className="up-section" id="personal-info">
      <div className="up-section-head">
        <span className="up-section-title">Personal information</span>
        {!editing && (
          <button className="up-section-edit" onClick={() => setEditing(true)}>
            Edit
          </button>
        )}
      </div>
      <div className="up-section-body">
        <div className="up-form-grid">
          <div className="up-form-group">
            <label className="up-label">Full name</label>
            <input
              className="up-input"
              value={form.fullName}
              onChange={set("fullName")}
              disabled={!editing}
            />
          </div>
          <div className="up-form-group">
            <label className="up-label">Username</label>
            <input
              className="up-input"
              value={form.username}
              onChange={set("username")}
              disabled={!editing}
              style={{ fontFamily: "monospace", letterSpacing: "0.03em" }}
            />
          </div>
          <div className="up-form-group">
            <label className="up-label">Email address</label>
            <div className="up-input-icon-wrap">
              <input
                className="up-input"
                value={form.email}
                onChange={set("email")}
                disabled={!editing}
                style={{ paddingRight: "2.5rem" }}
              />
              {user.isVerified && (
                <span className="up-input-icon" title="Verified">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--d-green)"
                    strokeWidth="2.5"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
              )}
            </div>
          </div>
          <div className="up-form-group">
            <label className="up-label">Phone number</label>
            <input
              className="up-input"
              value={form.phone}
              onChange={set("phone")}
              disabled={!editing}
            />
          </div>
          <div className="up-form-group">
            <label className="up-label">City</label>
            <input
              className="up-input"
              value={form.city}
              onChange={set("city")}
              disabled={!editing}
            />
          </div>
          <div className="up-form-group">
            <label className="up-label">State</label>
            <input
              className="up-input"
              value={form.state}
              onChange={set("state")}
              disabled={!editing}
            />
          </div>
          <div className="up-form-group full">
            <label className="up-label">About</label>
            <textarea
              className="up-input up-textarea"
              value={form.about}
              onChange={set("about")}
              disabled={!editing}
            />
          </div>
        </div>

        {editing && (
          <div className="up-save-bar">
            <button className="up-btn-cancel" onClick={handleCancel}>
              Cancel
            </button>
            <button
              className="up-btn-save"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <>
                  <div
                    style={{
                      width: 13,
                      height: 13,
                      border: "2px solid rgba(255,255,255,0.3)",
                      borderTopColor: "#fff",
                      borderRadius: "50%",
                      animation: "spin 0.7s linear infinite",
                    }}
                  />{" "}
                  Saving…
                </>
              ) : (
                <>
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>{" "}
                  Save changes
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
