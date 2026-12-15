import { useEffect, useState } from "react";

const galleryImages = import.meta.glob("../assets/*.{jpg,jpeg}", {
  eager: true,
  import: "default",
});

const captionsByFile = {
  "(4).jpg": "A voice raised in praise",
  "(5).jpg": "Together in one moment",
  "(6).jpg": "Voices joined in worship",
  "(7).jpg": "Joy that moves",
  "(8).jpg": "A heart lifted in worship",
  "(9).jpg": "The music behind the moment",
};

const photos = Object.entries(galleryImages)
  .filter(([path]) => path.includes("Celebrating") && path.endsWith(".jpg"))
  .sort(([first], [second]) => first.localeCompare(second))
  .map(([path, src]) => {
    const title =
      Object.entries(captionsByFile).find(([suffix]) =>
        path.endsWith(suffix),
      )?.[1] ?? "A quiet moment of devotion";
    return {
      src,
      title,
      alt: `Kharis Temple celebrating eight years: ${title}`,
    };
  });

function Gallery() {
  const [activePhoto, setActivePhoto] = useState(null);

  useEffect(() => {
    if (activePhoto === null) return undefined;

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
  }, [activePhoto]);

  function showPreviousPhoto() {
    setActivePhoto((current) => (current - 1 + photos.length) % photos.length);
  }

  function showNextPhoto() {
    setActivePhoto((current) => (current + 1) % photos.length);
  }

  return (
    <main className="gallery-page">
      <section className="gallery-intro">
        <div className="gallery-intro-copy">
          <p className="gallery-kicker section">Our story in moments</p>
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
