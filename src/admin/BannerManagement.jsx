
import { useEffect, useState } from "react";
import "./BannerManagement.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

const emptyBanner = {
  title: "",
  subtitle: "",
  description: "",
  image_path: "",
  button_text: "Contact Us",
  button_link: "/contact",
  is_active: true,
};

export default function BannerManagement() {
  const token = sessionStorage.getItem("adminToken");

  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState(emptyBanner);
  const [editingId, setEditingId] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  async function request(url, options = {}) {
    const response = await fetch(`${API_URL}${url}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.body && !(options.body instanceof FormData)
          ? { "Content-Type": "application/json" }
          : {}),
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Request failed.");
    }

    return data;
  }

  async function loadBanners() {
    setLoading(true);

    try {
      const data = await request("/api/admin/banners");
      setBanners(data.banners || []);
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBanners();
  }, []);

  function showMessage(text, type = "success") {
    setMessage(text);
    setMessageType(type);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      showMessage("Only JPG, PNG and WEBP images are allowed.", "error");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showMessage("Image size must be 5 MB or less.", "error");
      event.target.value = "";
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    showMessage("");
  }

  function resetForm() {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setForm({ ...emptyBanner });
    setEditingId(null);
    setSelectedImage(null);
    setImagePreview("");
  }

  async function uploadImage() {
    if (!selectedImage) {
      return form.image_path;
    }

    setUploading(true);

    try {
      const uploadData = new FormData();
      uploadData.append("image", selectedImage);

      const result = await request("/api/admin/banners/upload", {
        method: "POST",
        body: uploadData,
      });

      return result.image_path;
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    showMessage("");

    try {
      if (!form.image_path && !selectedImage) {
        throw new Error("Please select a banner image.");
      }

      const imagePath = await uploadImage();

      const existingBanner = banners.find(
        (item) => item.id === editingId
      );

      const payload = {
        ...form,
        image_path: imagePath,
        is_active: editingId
          ? Boolean(existingBanner?.is_active)
          : true,
      };

      const result = await request(
        editingId
          ? `/api/admin/banners/${editingId}`
          : "/api/admin/banners",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }
      );

      showMessage(
        result.message || "Banner saved successfully.",
        "success"
      );

      resetForm();
      await loadBanners();
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setSaving(false);
    }
  }

  function editBanner(banner) {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setEditingId(banner.id);
    setSelectedImage(null);
    setImagePreview("");

    setForm({
      title: banner.title || "",
      subtitle: banner.subtitle || "",
      description: banner.description || "",
      image_path: banner.image_path || "",
      button_text: banner.button_text || "Contact Us",
      button_link: banner.button_link || "/contact",
      is_active: Boolean(banner.is_active),
    });

    showMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function activateBanner(banner) {
    showMessage("");

    try {
      await request(`/api/admin/banners/${banner.id}`, {
        method: "PUT",
        body: JSON.stringify({
          title: banner.title,
          subtitle: banner.subtitle || "",
          description: banner.description || "",
          image_path: banner.image_path,
          button_text: banner.button_text || "Contact Us",
          button_link: banner.button_link || "/contact",
          is_active: true,
        }),
      });

      showMessage("Banner activated successfully!", "success");
      await loadBanners();
    } catch (error) {
      showMessage(error.message, "error");
    }
  }

  async function deactivateBanner(banner) {
    showMessage("");

    try {
      await request(`/api/admin/banners/${banner.id}`, {
        method: "PUT",
        body: JSON.stringify({
          title: banner.title,
          subtitle: banner.subtitle || "",
          description: banner.description || "",
          image_path: banner.image_path,
          button_text: banner.button_text || "Contact Us",
          button_link: banner.button_link || "/contact",
          is_active: false,
        }),
      });

      showMessage("Banner deactivated successfully!", "success");
      await loadBanners();
    } catch (error) {
      showMessage(error.message, "error");
    }
  }

  async function deleteBanner(banner) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${banner.title}"?`
    );

    if (!confirmed) return;

    try {
      const result = await request(
        `/api/admin/banners/${banner.id}`,
        { method: "DELETE" }
      );

      showMessage(result.message || "Banner deleted.", "success");

      if (editingId === banner.id) {
        resetForm();
      }

      await loadBanners();
    } catch (error) {
      showMessage(error.message, "error");
    }
  }

  function getImageUrl(imagePath) {
    if (!imagePath) return "";

    if (
      imagePath.startsWith("http://") ||
      imagePath.startsWith("https://") ||
      imagePath.startsWith("blob:")
    ) {
      return imagePath;
    }

    return `${API_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
  }

  const activeCount = banners.filter((banner) => banner.is_active).length;
  const inactiveCount = banners.length - activeCount;

  return (
    <div className="bm-page">
      <div className="bm-page-header">
        <div>
          <span className="bm-eyebrow">WEBSITE CONTENT</span>
          <h1>Banner Management</h1>
          <p>Manage your website banners, images and promotional content.</p>
        </div>

        <button
          type="button"
          className="bm-refresh-btn"
          onClick={loadBanners}
          disabled={loading}
        >
          <span className={loading ? "bm-spin" : ""}>↻</span>
          Refresh
        </button>
      </div>

      <div className="bm-stats-grid">
        <div className="bm-stat-card">
          <div className="bm-stat-icon bm-icon-purple">▣</div>
          <div>
            <span>Total Banners</span>
            <h2>{banners.length}</h2>
            <small>All website banners</small>
          </div>
        </div>

        <div className="bm-stat-card">
          <div className="bm-stat-icon bm-icon-green">✓</div>
          <div>
            <span>Active Banners</span>
            <h2>{activeCount}</h2>
            <small>Currently active</small>
          </div>
        </div>

        <div className="bm-stat-card">
          <div className="bm-stat-icon bm-icon-orange">◷</div>
          <div>
            <span>Inactive Banners</span>
            <h2>{inactiveCount}</h2>
            <small>Currently inactive</small>
          </div>
        </div>
      </div>

      {message && (
        <div
          className={`bm-alert ${messageType === "error" ? "bm-alert-error" : "bm-alert-success"}`}
          role="status"
        >
          <span>{messageType === "error" ? "!" : "✓"}</span>
          {message}
          <button type="button" onClick={() => setMessage("")}>×</button>
        </div>
      )}

      <section className="bm-panel bm-form-panel">
        <div className="bm-panel-heading">
          <div className="bm-heading-icon">✎</div>
          <div>
            <h2>{editingId ? "Edit Banner" : "Create New Banner"}</h2>
            <p>
              {editingId
                ? "Update your existing banner details."
                : "Add a new promotional banner to your website."}
            </p>
          </div>
          {editingId && <span className="bm-edit-tag">EDITING</span>}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="bm-form-grid">
            <label className="bm-field">
              <span>Banner Title <b>*</b></span>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter banner title"
                required
                maxLength={300}
              />
            </label>

            <label className="bm-field">
              <span>Subtitle</span>
              <input
                name="subtitle"
                value={form.subtitle}
                onChange={handleChange}
                placeholder="Enter banner subtitle"
                maxLength={200}
              />
            </label>

            <label className="bm-field bm-full-field">
              <span>Description</span>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Write a short banner description..."
                rows={4}
              />
            </label>

            <div className="bm-field bm-full-field">
              <span>Banner Image <b>*</b></span>
              <label className="bm-upload-box">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  required={!form.image_path}
                />
                <span className="bm-upload-icon">↑</span>
                <strong>Click to upload banner image</strong>
                <small>JPG, PNG or WEBP · Maximum 5 MB</small>
              </label>

              {(imagePreview || form.image_path) && (
                <div className="bm-preview-wrap">
                  <div className="bm-preview-heading">
                    <strong>Image Preview</strong>
                    <span>Banner preview</span>
                  </div>
                  <img
                    className="bm-image-preview"
                    src={imagePreview || getImageUrl(form.image_path)}
                    alt="Banner preview"
                  />
                </div>
              )}
            </div>

            <label className="bm-field">
              <span>Button Text</span>
              <input
                name="button_text"
                value={form.button_text}
                onChange={handleChange}
                placeholder="Contact Us"
                maxLength={100}
              />
            </label>

            <label className="bm-field">
              <span>Button Link</span>
              <input
                name="button_link"
                value={form.button_link}
                onChange={handleChange}
                placeholder="/contact"
                maxLength={300}
              />
              <small>Example: /contact</small>
            </label>
          </div>

          <div className="bm-form-actions">
            <button
              type="submit"
              className="bm-primary-btn"
              disabled={saving || uploading}
            >
              {uploading
                ? "Uploading Image..."
                : saving
                  ? "Saving..."
                  : editingId
                    ? "✓ Update Banner"
                    : "+ Create Banner"}
            </button>

            {editingId && (
              <button
                type="button"
                className="bm-cancel-btn"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="bm-panel bm-list-panel">
        <div className="bm-panel-heading bm-list-heading">
          <div className="bm-heading-icon">▤</div>
          <div>
            <h2>All Banners</h2>
            <p>View and manage all your website banners.</p>
          </div>
          <span className="bm-count-pill">{banners.length} Banners</span>
        </div>

        {loading ? (
          <div className="bm-loading">
            <span className="bm-loader"></span>
            <p>Loading banners...</p>
          </div>
        ) : banners.length === 0 ? (
          <div className="bm-empty">
            <div className="bm-empty-icon">▧</div>
            <h3>No banners found</h3>
            <p>Create your first banner using the form above.</p>
          </div>
        ) : (
          <div className="bm-banner-grid">
            {banners.map((banner) => (
              <article className="bm-banner-card" key={banner.id}>
                <div className="bm-card-image-wrap">
                  {banner.image_path ? (
                    <img
                      src={getImageUrl(banner.image_path)}
                      alt={banner.title || "Banner"}
                      className="bm-card-image"
                    />
                  ) : (
                    <div className="bm-no-image">No Image</div>
                  )}

                  <span
                    className={`bm-status ${banner.is_active ? "bm-status-active" : "bm-status-inactive"}`}
                  >
                    <span></span>
                    {banner.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="bm-card-content">
                  <h3>{banner.title || "Untitled Banner"}</h3>
                  <p className="bm-card-subtitle">
                    {banner.subtitle || "No subtitle added"}
                  </p>
                  <p className="bm-card-description">
                    {banner.description || "No description available."}
                  </p>

                  <div className="bm-card-link">
                    <span>Button:</span>
                    <strong>{banner.button_text || "Contact Us"}</strong>
                  </div>

                  <div className="bm-card-actions">
                    {!banner.is_active ? (
                      <button
                        type="button"
                        className="bm-action-activate"
                        onClick={() => activateBanner(banner)}
                      >
                        ✓ Set Active
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="bm-action-deactivate"
                        onClick={() => deactivateBanner(banner)}
                      >
                        ◷ Deactivate
                      </button>
                    )}

                    <button
                      type="button"
                      className="bm-action-edit"
                      onClick={() => editBanner(banner)}
                    >
                      ✎ Edit
                    </button>

                    <button
                      type="button"
                      className="bm-action-delete"
                      onClick={() => deleteBanner(banner)}
                    >
                      ♲ Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
