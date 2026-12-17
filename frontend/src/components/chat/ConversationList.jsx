import { useAuth } from "../../context/AuthContext";
import { timeAgo } from "../../utils/helpers";
import { Avatar } from "../dashboard/Avatar";
import { EmptyState } from "../dashboard/EmptyState";

export default function ConversationList({ conversations, activeId, onSelect }) {
  const { user } = useAuth();

  return (
    <div className="chat-list">
      {conversations.length === 0 && (
        <EmptyState icon="💬" text="No messages yet. Chats about listings and bookings show up here." />
      )}
      {conversations.map((c) => (
        <button
          key={c._id}
          className={`chat-list-item${c._id === activeId ? " active" : ""}`}
          onClick={() => onSelect(c._id)}
        >
          <Avatar name={c.other?.fullName} src={c.other?.avatar} size={38} />
          <span className="chat-list-text">
            <span className="chat-list-top">
              <strong>{c.other?.fullName ?? "Deleted user"}</strong>
              {c.lastMessage && <small>{timeAgo(c.lastMessage.createdAt)}</small>}
            </span>
            <small>{c.property.title}</small>
            <span className="chat-list-last">
              {c.lastMessage
                ? `${c.lastMessage.sender === user._id ? "You: " : ""}${c.lastMessage.text}`
                : "No messages yet"}
            </span>
          </span>
          {c.unread > 0 && <span className="chat-unread">{c.unread}</span>}
        </button>
      ))}
    </div>
  );
}
