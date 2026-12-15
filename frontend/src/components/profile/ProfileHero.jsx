import { useState, useRef } from "react";
import api from "../../api/axiosInstance";

export default function ProfileHero({
  user,
  updateUser,
  bookings,
  addToast,
  onEdit,
}) {
  const [uploading, setUploading] = useState(false);
  const photoInput = useRef(null);

  const handlePhoto = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      addToast("Please choose a photo under 10 MB", "error");
      return;
    }
    setUploading(true);
    try {
      const data = new FormData();
      data.append("avatar", file);
      const res = await api.patch("/users/avatar", data);
      updateUser(res.data.data);
      addToast("Photo updated!");
    } catch (err) {
      addToast(
        err.response?.data?.message || "Could not update your photo.",
        "error",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="up-hero">
      <div className="up-avatar-wrap">
        <div className="up-avatar">
          {user?.avatar || user?.photoURL ? (
            <img
              src={user.avatar || user.photoURL}
              alt={user.fullName || "User avatar"}
              className="up-avatar-img"
            />
          ) : (
            user?.initials || user?.fullName?.slice(0, 2).toUpperCase()
          )}
        </div>
        <input
          ref={photoInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={handlePhoto}
        />
        <button
          className="up-avatar-edit"
          title={uploading ? "Uploading…" : "Change photo"}
          disabled={uploading}
          onClick={() => photoInput.current.click()}
        >
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
        </button>
      </div>
      <div className="up-hero-info">
        <div className="up-name">{user.fullName}</div>
        <div className="up-handle">@{user.username}</div>
        <div className="up-badges">
          {user.isVerified && (
            <span className="up-badge verified">
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Verified
            </span>
          )}
          <span
            className="up-badge tenant"
            style={{ textTransform: "capitalize" }}
          >
            {user.role}
          </span>
          <span className="up-badge joined">
            Member since {user.createdAt.split("T")[0]}
          </span>
        </div>
        <div className="up-hero-stats">
          {[
            { val: bookings.length, label: "Bookings" },
            {
              val: bookings.filter((b) => b.status === "completed").length,
              label: "Completed",
            },
            { val: user.wishlist?.length ?? 0, label: "Saved" },
          ].map((s) => (
            <div key={s.label} className="up-hero-stat">
              <div className="up-hero-stat-val">{s.val}</div>
              <div className="up-hero-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
      <button className="up-edit-btn" onClick={onEdit}>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
        Edit profile
      </button>
    </div>
  );
}
