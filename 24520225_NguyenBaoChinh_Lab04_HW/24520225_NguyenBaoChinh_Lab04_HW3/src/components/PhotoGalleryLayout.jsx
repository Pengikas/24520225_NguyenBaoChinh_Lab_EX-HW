import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { PHOTOS } from '../data/photos';

const CATEGORIES = ['all', 'evidence', 'venue'];

export default function PhotoGalleryLayout() {
  // 1. URL query string synchronization
  const [searchParams, setSearchParams] = useSearchParams();

  // 2. Modal state derived directly from URL
  const selectedPhotoId = searchParams.get('photoId');

  // 3. HTML5 <dialog> ref binding
  const dialogRef = useRef(null);

  // 4. Focus trap & open trigger (WCAG 2.2 AA Focus Management)
  useEffect(() => {
    if (selectedPhotoId) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [selectedPhotoId]);

  const activeCategory = searchParams.get('category') || 'all';
  const filteredPhotos =
    activeCategory === 'all'
      ? PHOTOS
      : PHOTOS.filter((photo) => photo.category === activeCategory);

  const selectedPhoto = PHOTOS.find((photo) => photo.id === selectedPhotoId);

  const handleCategoryChange = (category) => {
    if (category === 'all') setSearchParams({});
    else setSearchParams({ category });
  };

  const handleOpenPhoto = (photoId) => {
    const next = {};
    if (activeCategory !== 'all') next.category = activeCategory;
    next.photoId = photoId;
    setSearchParams(next);
  };

  return (
    <section className="gallery-shell" aria-labelledby="gallery-heading">
      <header className="gallery-header">
        <h1 id="gallery-heading">Photo &amp; Evidence Gallery</h1>
        <nav aria-label="Filter photos by category" className="filter-bar">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => handleCategoryChange(category)}
              aria-pressed={activeCategory === category}
              className={activeCategory === category ? 'filter-btn active' : 'filter-btn'}
            >
              {category.toUpperCase()}
            </button>
          ))}
        </nav>
      </header>

      <div className="photo-grid">
        {filteredPhotos.map((photo) => (
          <figure key={photo.id} className="photo-card">
            <button
              type="button"
              className="photo-trigger"
              onClick={() => handleOpenPhoto(photo.id)}
              aria-label={`Open lightbox for ${photo.title}`}
            >
              <img
                src={photo.src}
                alt={photo.title}
                width="600"
                height="400"
                decoding="async"
              />
            </button>
            <figcaption>
              <strong>{photo.title}</strong>
              <span className="badge">{photo.category}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* 5. Close handler syncing back to URL */}
      <dialog ref={dialogRef} onClose={() => setSearchParams({})}>
        {selectedPhoto && (
          <div className="lightbox-content">
            <div className="lightbox-header">
              <h2>{selectedPhoto.title}</h2>
              <button
                type="button"
                className="close-btn"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close photo lightbox"
              >
                ✕ Close
              </button>
            </div>
            <img
              src={selectedPhoto.src}
              alt={selectedPhoto.title}
              width="600"
              height="400"
            />
            <dl className="photo-meta">
              <div>
                <dt>Photo ID</dt>
                <dd>{selectedPhoto.id}</dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>{selectedPhoto.category}</dd>
              </div>
              <div>
                <dt>Captured At</dt>
                <dd>{selectedPhoto.capturedAt}</dd>
              </div>
              <div>
                <dt>Description</dt>
                <dd>{selectedPhoto.description}</dd>
              </div>
            </dl>
          </div>
        )}
      </dialog>
    </section>
  );
}
