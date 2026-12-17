import { useNavigate } from "react-router-dom";
import { chatLink } from "../../utils/helpers";

// Opens the chat about this booking's listing with the other person
export default function MessageButton({ booking, isOwner }) {
  const navigate = useNavigate();
  const link = chatLink(booking.property._id, isOwner ? booking.tenant._id : null);

  return (
    <button
      onClick={() => navigate(link)}
      style={{
        marginTop: "1rem",
        width: "100%",
        padding: "0.6rem",
        borderRadius: 9,
        background: "var(--d-bg3)",
        border: "1px solid var(--d-border)",
        color: "var(--d-text2)",
        fontFamily: "DM Sans, sans-serif",
        fontSize: "0.8rem",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
        transition: "all 0.15s",
      }}
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </svg>
      {isOwner ? "Message tenant" : "Message owner"}
    </button>
  );
}
