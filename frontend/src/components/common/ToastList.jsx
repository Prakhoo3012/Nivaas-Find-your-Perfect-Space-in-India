export default function ToastList({ toasts }) {
  return (
    <div className="detail-toast-wrap">
      {toasts.map((t) => (
        <div key={t.id} className={`detail-toast ${t.type}`}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          {t.msg}
        </div>
      ))}
    </div>
  );
}
