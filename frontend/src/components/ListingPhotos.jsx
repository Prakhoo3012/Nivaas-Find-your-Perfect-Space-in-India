import PhotoUpload from "../pages/PhotoUpload";

const MAX_PHOTOS = 20;

/** Photos tab of the edit page. The page saves the changes with the rest of the form. */
export default function ListingPhotos({ photos, setPhotos, onNewFiles }) {
  const remove = (id) => setPhotos(photos.filter((p) => p._id !== id));
  const makeCover = (photo) => setPhotos([photo, ...photos.filter((p) => p !== photo)]);

  return (
    <>
      <div className="reg-card">
        <h2 className="reg-card-title">Current photos</h2>
        <p className="reg-card-sub">
          The first photo is the cover tenants see first. Changes apply when you save.
        </p>
        {photos.length === 0 ? (
          <p style={{ fontSize: "0.85rem", color: "var(--stone)" }}>
            No photos left. Add at least one below before saving.
          </p>
        ) : (
          <div className="listing-photos">
            {photos.map((photo, i) => (
              <div key={photo._id} className="listing-photo">
                <img src={photo.url} alt={`Photo ${i + 1}`} />
                {i === 0 ? (
                  <span className="listing-photo-cover">Cover</span>
                ) : (
                  <button type="button" className="listing-photo-cover" onClick={() => makeCover(photo)}>
                    Make cover
                  </button>
                )}
                <button
                  type="button"
                  className="listing-photo-remove"
                  aria-label={`Remove photo ${i + 1}`}
                  onClick={() => remove(photo._id)}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      <PhotoUpload maxFiles={MAX_PHOTOS - photos.length} onFilesChange={onNewFiles} />
    </>
  );
}
