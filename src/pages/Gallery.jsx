
import { useEffect, useState } from "react";
import "./Gallery.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

export default function Gallery() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    const loadGallery = async () => {
      try {
        const response = await fetch(`${API_URL}/api/gallery/active`);

        if (!response.ok) {
          throw new Error("Unable to load gallery images");
        }

        const data = await response.json();

        const galleryImages = Array.isArray(data)
          ? data
          : Array.isArray(data.gallery)
          ? data.gallery
          : [];

        setImages(galleryImages);
      } catch (error) {
        console.error("Gallery loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadGallery();
  }, []);

  const getImageUrl = (path) => {
    if (!path) return "";

    return path.startsWith("http")
      ? path
      : `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  };

  return (
    <section className="gallery-section">
      <div className="gallery-container">

        {/* Gallery Heading */}
        <div className="gallery-heading">
          <span className="gallery-subtitle">
            OUR MEMORIES
          </span>

          <h2>
            Explore Our <span>Gallery</span>
          </h2>

          <p>
            Take a look at our memorable journeys and travel experiences.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="gallery-message">
            Loading gallery...
          </div>
        )}

        {/* Gallery Images */}
        {!loading && images.length > 0 && (
          <div className="gallery-grid">
            {images.map((item) => (
              <div
                className="gallery-item"
                key={item.id}
                onClick={() => setSelectedImage(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setSelectedImage(item);
                  }
                }}
              >
                <img
                  src={getImageUrl(item.image_path)}
                  alt="Harshu Tour and Travels gallery"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.style.display = "none";
                  }}
                />

                <div className="gallery-image-overlay">
                  <span>+</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty Gallery */}
        {!loading && images.length === 0 && (
          <div className="gallery-message">
            <h3>Gallery Coming Soon!</h3>
            <p>Our travel memories will be available here soon.</p>
          </div>
        )}

      </div>

      {/* Image Preview */}
      {selectedImage && (
        <div
          className="gallery-lightbox"
          onClick={() => setSelectedImage(null)}
        >
          <button
            className="gallery-close"
            onClick={() => setSelectedImage(null)}
            aria-label="Close image"
          >
            ×
          </button>

          <button
            className="gallery-prev"
            onClick={(e) => {
              e.stopPropagation();

              const index = images.findIndex(
                (item) => item.id === selectedImage.id
              );

              const previousIndex =
                (index - 1 + images.length) % images.length;

              setSelectedImage(images[previousIndex]);
            }}
            aria-label="Previous image"
          >
            ‹
          </button>

          <img
            src={getImageUrl(selectedImage.image_path)}
            alt="Gallery preview"
            onClick={(e) => e.stopPropagation()}
          />

          <button
            className="gallery-next"
            onClick={(e) => {
              e.stopPropagation();

              const index = images.findIndex(
                (item) => item.id === selectedImage.id
              );

              const nextIndex = (index + 1) % images.length;

              setSelectedImage(images[nextIndex]);
            }}
            aria-label="Next image"
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}
