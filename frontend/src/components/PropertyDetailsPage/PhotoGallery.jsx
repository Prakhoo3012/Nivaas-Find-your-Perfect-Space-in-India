import { useEffect } from "react";

/** Full-screen list of every photo. */
export default function PhotoGallery({ images, title, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="photo-gallery" role="dialog" aria-modal="true" aria-label={`Photos of ${title}`}>
      <div className="photo-gallery-bar">
        <span>{title} · {images.length} photo{images.length === 1 ? "" : "s"}</span>
        <button className="back-btn" onClick={onClose} autoFocus>✕ Close</button>
      </div>
      <div className="photo-gallery-list">
        {images.map((img, i) => (
          <img key={img._id ?? img.url} src={img.url} alt={`${title}, photo ${i + 1}`} />
        ))}
      </div>
    </div>
  );
}
