import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useRealtime } from "../../context/RealtimeContext";
import { useLiveEvent } from "../../hooks/useLiveEvent";

const SHOW_MS = 6000;

// Pops up on any page when a notification or a chat message arrives
export default function LiveToasts() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { markRead } = useRealtime();
  const [toasts, setToasts] = useState([]);

  const remove = (id) => setToasts((list) => list.filter((t) => t.id !== id));
  const show = (toast) => {
    setToasts((list) => [...list.filter((t) => t.id !== toast.id), toast].slice(-3));
    setTimeout(() => remove(toast.id), SHOW_MS);
  };

  const open = (toast) => {
    remove(toast.id);
    if (toast.notificationId) markRead(toast.notificationId);
    navigate(toast.to);
  };

  useLiveEvent("notification", (n) =>
    show({
      id: n._id,
      notificationId: n._id,
      icon: n.type === "payment" ? "💳" : "📅",
      title: n.title,
      body: n.body,
      to: `/booking/get-booking/${n.booking}`,
    }),
  );

  useLiveEvent("message:new", ({ message, conversation }) => {
    const isOpen = searchParams.get("chat") === conversation._id && !document.hidden;
    if (message.sender === user?._id || isOpen) return;
    show({
      id: message._id,
      icon: "💬",
      title: conversation.other?.fullName ?? "New message",
      body: message.text,
      to: `/smart-dashboard?tab=messages&chat=${conversation._id}`,
    });
  });

  return (
    <div className="live-toasts" role="status">
      {user &&
        toasts.map((t) => (
          <button key={t.id} className="live-toast" onClick={() => open(t)}>
            <span>{t.icon}</span>
            <span className="live-toast-text">
              <strong>{t.title}</strong>
              <span>{t.body}</span>
            </span>
          </button>
        ))}
    </div>
  );
}
