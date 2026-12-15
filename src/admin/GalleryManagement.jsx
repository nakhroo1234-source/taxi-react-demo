
import { useEffect, useState } from "react";
import {
  Images,
  Upload,
  Trash2,
  RefreshCw,
  Eye,
  X,
  CheckCircle,
  AlertCircle,
  ImagePlus,
} from "lucide-react";

import "./GalleryManagement.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

export default function GalleryManagement() {
  const [gallery, setGallery] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [viewImage, setViewImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("adminToken");

  const getImageUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  };

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  // Fetch gallery images
  const fetchGallery = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/admin/gallery`, {
        headers: authHeaders,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load gallery.");
      }

      setGallery(Array.isArray(data.gallery) ? data.gallery : []);
    } catch (err) {
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  // Select image
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setMessage("");
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  // Upload image
  const handleUpload = async (event) => {
    event.preventDefault();

    if (!selectedFile) {
      setError("Please select an image first.");
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);
      formData.append("is_active", "true");

      const response = await fetch(`${API_URL}/api/admin/gallery`, {
        method: "POST",
        headers: authHeaders,
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image upload failed.");
      }

      setMessage("Gallery image uploaded successfully!");
      setSelectedFile(null);
      setPreview("");
      event.target.reset();

      await fetchGallery();
    } catch (err) {
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  // Active / Inactive
  const handleStatusChange = async (item) => {
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/admin/gallery/${item.id}`,
        {
          method: "PUT",
          headers: {
            ...authHeaders,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            is_active: !item.is_active,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed.");
      }

      setMessage("Gallery status updated successfully!");
      await fetchGallery();
    } catch (err) {
      setError(err.message || "Status update failed.");
    }
  };

  // Delete image
  const handleDelete = async (item) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this image?"
    );

    if (!confirmDelete) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/admin/gallery/${item.id}`,
        {
          method: "DELETE",
          headers: authHeaders,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image delete failed.");
      }

      setMessage("Gallery image deleted successfully!");
      await fetchGallery();
    } catch (err) {
      setError(err.message || "Image delete failed.");
    }
  };

  // Clear preview URL
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const activeCount = gallery.filter(
    (item) => item.is_active === true
  ).length;

  return (
    <div className="gm-container">

      {/* PAGE HEADER */}
      <div className="gm-page-header">
        <div>
          <span className="gm-eyebrow">WEBSITE MANAGEMENT</span>
          <h2>Gallery Management</h2>
          <p>Upload and manage your website gallery images.</p>
        </div>

        <div className="gm-header-right">
          <span className="gm-online-dot"></span>
          Gallery Manager
        </div>
      </div>

      {/* ALERTS */}
      {message && (
        <div className="gm-alert gm-success">
          <CheckCircle size={18} />
          {message}
          <button type="button" onClick={() => setMessage("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {error && (
        <div className="gm-alert gm-error">
          <AlertCircle size={18} />
          {error}
          <button type="button" onClick={() => setError("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <div className="gm-stats-grid">
        <div className="gm-stat-card">
          <div className="gm-stat-icon purple">
            <Images size={23} />
          </div>
          <div>
            <span>Total Images</span>
            <h3>{gallery.length}</h3>
          </div>
        </div>

        <div className="gm-stat-card">
          <div className="gm-stat-icon green">
            <CheckCircle size={23} />
          </div>
          <div>
            <span>Active Images</span>
            <h3>{activeCount}</h3>
          </div>
        </div>

        <div className="gm-stat-card">
          <div className="gm-stat-icon orange">
            <ImagePlus size={23} />
          </div>
          <div>
            <span>Inactive Images</span>
            <h3>{gallery.length - activeCount}</h3>
          </div>
        </div>
      </div>

      {/* UPLOAD IMAGE */}
      <section className="gm-card">
        <div className="gm-card-header">
          <div className="gm-card-title-icon">
            <Upload size={21} />
          </div>

          <div>
            <h3>Upload New Image</h3>
            <p>Add a new image to your website gallery.</p>
          </div>
        </div>

        <div className="gm-card-body">
          <form onSubmit={handleUpload}>
            <label className="gm-upload-box">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />

              {preview ? (
                <>
                  <img
                    src={preview}
                    alt="Selected preview"
                    className="gm-upload-preview"
                  />
                  <strong>Click to change image</strong>
                </>
              ) : (
                <>
                  <span className="gm-upload-icon">
                    <Upload size={23} />
                  </span>
                  <strong>Click here to select an image</strong>
                  <small>JPG, PNG or WEBP · Maximum 5MB</small>
                </>
              )}
            </label>

            {selectedFile && (
              <div className="gm-preview">
                <img src={preview} alt="Preview" />
                <div>
                  <strong>Selected Image</strong>
                  <small>{selectedFile.name}</small>
                </div>
              </div>
            )}

            <div className="gm-form-actions">
              <button
                type="submit"
                className="gm-btn gm-btn-primary"
                disabled={!selectedFile || uploading}
              >
                <Upload size={16} />
                {uploading ? "Uploading..." : "Upload Image"}
              </button>

              {selectedFile && (
                <button
                  type="button"
                  className="gm-btn gm-btn-light"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreview("");
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* EXISTING GALLERY */}
      <div className="gm-existing-header">
        <div>
          <h3>All Gallery Images</h3>
          <p>Manage your uploaded website images.</p>
        </div>

        <div className="gm-existing-actions">
          <span className="gm-count-badge">
            {gallery.length} Images
          </span>

          <button
            type="button"
            className="gm-btn gm-btn-primary"
            onClick={fetchGallery}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="gm-loading">
          <div className="gm-spinner"></div>
          <p>Loading gallery images...</p>
        </div>
      ) : gallery.length === 0 ? (
        <div className="gm-empty">
          <div>
            <Images size={38} />
          </div>
          <h3>No Gallery Images Found</h3>
          <p>Upload your first image to display it here.</p>
        </div>
      ) : (
        <div className="gm-gallery-grid">
          {gallery.map((item) => (
            <article className="gm-gallery-card" key={item.id}>
              <div className="gm-gallery-image">
                <img
                  src={getImageUrl(item.image_path)}
                  alt="Gallery"
                  onError={(event) => {
                    event.currentTarget.style.opacity = "0.25";
                  }}
                />

                <button
                  type="button"
                  className="gm-view-btn"
                  onClick={() =>
                    setViewImage(getImageUrl(item.image_path))
                  }
                  title="View image"
                >
                  <Eye size={18} />
                </button>
              </div>

              <div className="gm-gallery-footer">
                <span
                  className={`gm-status ${
                    item.is_active ? "active" : "inactive"
                  }`}
                >
                  {item.is_active ? "Active" : "Inactive"}
                </span>

                <div className="gm-gallery-actions">
                  <button
                    type="button"
                    className="gm-status-btn"
                    onClick={() => handleStatusChange(item)}
                  >
                    {item.is_active ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    type="button"
                    className="gm-delete-btn"
                    onClick={() => handleDelete(item)}
                    title="Delete image"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* IMAGE LIGHTBOX */}
      {viewImage && (
        <div
          className="gm-lightbox"
          onClick={() => setViewImage("")}
        >
          <button
            type="button"
            className="gm-lightbox-close"
            onClick={() => setViewImage("")}
          >
            <X size={25} />
          </button>

          <img
            src={viewImage}
            alt="Gallery full preview"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
