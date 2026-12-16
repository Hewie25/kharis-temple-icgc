"use client";
import { useEffect, useState } from "react";

function Gallery({ photos }) {
  const [activePhoto, setActivePhoto] = useState(null);

  useEffect(() => {
    if (activePhoto === null || !photos.length) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") setActivePhoto(null);
      if (event.key === "ArrowRight") {
        setActivePhoto((current) => (current + 1) % photos.length);
      }
      if (event.key === "ArrowLeft") {
        setActivePhoto(
          (current) => (current - 1 + photos.length) % photos.length,
        );
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [activePhoto, photos.length]);

  function showPreviousPhoto() {
    setActivePhoto((current) => (current - 1 + photos.length) % photos.length);
  }

  function showNextPhoto() {
    setActivePhoto((current) => (current + 1) % photos.length);
  }

  if (!photos.length) {
    return (
      <main className="gallery-page">
        <p className="center-msg">Photos coming soon.</p>
      </main>
    );
  }

  return (
    <main className="gallery-page">
      <section className="gallery-intro">
        <div className="gallery-intro-copy">
          <p className="gallery-kicker">Our story in moments</p>
          <h1>
            Eight years of <em>grace.</em>
          </h1>
          <p className="gallery-description">
            A celebration of the people, praise, and small sacred moments that
            make our church a family. One that everyone is welcome to.
          </p>
          <a className="gallery-explore" href="#moments">
            Explore the moments <span aria-hidden="true">↓</span>
          </a>
        </div>
        <button
          className="gallery-feature"
          type="button"
          onClick={() => setActivePhoto(0)}
          aria-label={`View photo: ${photos[0].title}`}
        >
          <img src={photos[0].src} alt={photos[0].alt} />
          <span className="gallery-feature-note">
            A celebration of us <span>↗</span>
          </span>
        </button>
        <span className="gallery-index" aria-hidden="true">
          01 / {String(photos.length).padStart(2, "0")}
        </span>
      </section>

      <section
        className="gallery-collection"
        id="moments"
        aria-labelledby="gallery-heading"
      >
        <div className="gallery-section-heading">
          <div>
            <p className="gallery-kicker">The people make the place</p>
            <h2 id="gallery-heading">
              Little pieces of <em>forever.</em>
            </h2>
          </div>
          <p>
            Every face, every song, every shared moment is a memory worth
            keeping.
          </p>
        </div>

        <div className="gallery-grid">
          {photos.slice(1).map((photo, index) => {
            const photoIndex = index + 1;
            return (
              <button
                className={`gallery-tile gallery-tile-${photoIndex}`}
                key={photo.src}
                type="button"
                onClick={() => setActivePhoto(photoIndex)}
                aria-label={`View photo: ${photo.title}`}
              >
                <img src={photo.src} alt={photo.alt} loading="lazy" />
                <span className="gallery-tile-caption">
                  <span>{photo.title}</span>
                  <span aria-hidden="true">↗</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {activePhoto !== null && (
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActivePhoto(null);
          }}
        >
          <button
            className="gallery-lightbox-close"
            type="button"
            onClick={() => setActivePhoto(null)}
            aria-label="Close photo viewer"
          >
            ×
          </button>
          <button
            className="gallery-lightbox-arrow gallery-lightbox-previous"
            type="button"
            onClick={showPreviousPhoto}
            aria-label="Previous photo"
          >
            ←
          </button>
          <figure className="gallery-lightbox-figure">
            <img src={photos[activePhoto].src} alt={photos[activePhoto].alt} />
            <figcaption>
              <span>{photos[activePhoto].title}</span>
              <span>
                {String(activePhoto + 1).padStart(2, "0")} /{" "}
                {String(photos.length).padStart(2, "0")}
              </span>
            </figcaption>
          </figure>
          <button
            className="gallery-lightbox-arrow gallery-lightbox-next"
            type="button"
            onClick={showNextPhoto}
            aria-label="Next photo"
          >
            →
          </button>
        </div>
      )}
    </main>
  );
}

export default Gallery;
