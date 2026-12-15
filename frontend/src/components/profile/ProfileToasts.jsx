export default function ProfileToasts({ toasts }) {
  return (
    <div className="up-toast-wrap">
      {toasts.map((t) => (
        <div key={t.id} className={`up-toast ${t.type}`}>
          {t.type === "success" ? (
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          )}
          {t.msg}
        </div>
      ))}
    </div>
  );
}
