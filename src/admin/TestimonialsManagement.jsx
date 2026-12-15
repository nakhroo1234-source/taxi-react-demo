
import { useEffect, useState } from "react";
import "./TestimonialsManagement.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

const emptyForm = {
  name: "",
  location: "",
  review: "",
  image: "",
  rating: 5,
};

export default function TestimonialsManagement() {
  const [testimonials, setTestimonials] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("adminToken");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http://") || image.startsWith("https://")) {
      return image;
    }

    if (image.startsWith("/uploads/")) {
      return `${API_URL}${image}`;
    }

    return image;
  };

  const loadTestimonials = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/admin/testimonials`, {
        headers: authHeaders,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load testimonials.");
      }

      setTestimonials(
        Array.isArray(data.testimonials) ? data.testimonials : []
      );
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTestimonials();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "rating" ? Number(value) : value,
    }));
  };

  const resetForm = () => {
    setForm({ ...emptyForm });
    setEditingId(null);
    setMessage("");
    setError("");
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setMessage("");
    setError("");

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setUploading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/admin/banners/upload`,
        {
          method: "POST",
          headers: authHeaders,
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image upload failed.");
      }

      setForm((previous) => ({
        ...previous,
        image: data.image_path,
      }));

      setMessage("Image uploaded successfully.");
    } catch (err) {
      setError(err.message || "Unable to upload image.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!form.name.trim() || !form.review.trim()) {
      setError("Please enter the customer name and review.");
      return;
    }

    setSaving(true);

    try {
      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing
          ? `${API_URL}/api/admin/testimonials/${editingId}`
          : `${API_URL}/api/admin/testimonials`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            ...authHeaders,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save testimonial.");
      }

      setMessage(
        isEditing
          ? "Testimonial updated successfully."
          : "Testimonial added successfully."
      );

      setForm({ ...emptyForm });
      setEditingId(null);

      await loadTestimonials();
    } catch (err) {
      setError(err.message || "Unable to save testimonial.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (testimonial) => {
    setEditingId(testimonial.id);

    setForm({
      name: testimonial.name || "",
      location: testimonial.location || "",
      review: testimonial.review || "",
      image: testimonial.image || "",
      rating: Number(testimonial.rating) || 5,
    });

    setMessage("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this testimonial?"
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/admin/testimonials/${id}`,
        {
          method: "DELETE",
          headers: authHeaders,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete testimonial.");
      }

      setTestimonials((previous) =>
        previous.filter((item) => item.id !== id)
      );

      if (editingId === id) {
        setForm({ ...emptyForm });
        setEditingId(null);
      }

      setMessage("Testimonial deleted successfully.");
    } catch (err) {
      setError(err.message || "Unable to delete testimonial.");
    }
  };

  const averageRating = testimonials.length
    ? (
        testimonials.reduce(
          (total, item) => total + (Number(item.rating) || 0),
          0
        ) / testimonials.length
      ).toFixed(1)
    : "0.0";

  const fiveStarCount = testimonials.filter(
    (item) => Number(item.rating) === 5
  ).length;

  return (
    <div className="tm-page">
      <div className="tm-page-header">
        <div>
          <span className="tm-eyebrow">CUSTOMER EXPERIENCE</span>
          <h1>Testimonials Management</h1>
          <p>Manage customer feedback, reviews, photos and ratings.</p>
        </div>

        <button
          type="button"
          className="tm-refresh-btn"
          onClick={loadTestimonials}
          disabled={loading}
        >
          <span>↻</span> Refresh
        </button>
      </div>

      <div className="tm-stats-grid">
        <div className="tm-stat-card">
          <div className="tm-stat-icon tm-purple-icon">♧</div>
          <div>
            <span>Total Reviews</span>
            <h2>{testimonials.length}</h2>
            <small>Customer testimonials</small>
          </div>
        </div>

        <div className="tm-stat-card">
          <div className="tm-stat-icon tm-yellow-icon">★</div>
          <div>
            <span>Average Rating</span>
            <h2>{averageRating}<small className="tm-out-of"> / 5</small></h2>
            <small>Overall customer rating</small>
          </div>
        </div>

        <div className="tm-stat-card">
          <div className="tm-stat-icon tm-green-icon">✦</div>
          <div>
            <span>5 Star Reviews</span>
            <h2>{fiveStarCount}</h2>
            <small>Highest rated feedback</small>
          </div>
        </div>
      </div>

      {message && (
        <div className="tm-alert tm-success-alert" role="status">
          <span>✓</span>
          {message}
          <button type="button" onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {error && (
        <div className="tm-alert tm-error-alert" role="alert">
          <span>!</span>
          {error}
          <button type="button" onClick={() => setError("")}>×</button>
        </div>
      )}

      <section className="tm-panel">
        <div className="tm-panel-heading">
          <div className="tm-heading-icon">✎</div>
          <div>
            <h2>{editingId !== null ? "Edit Testimonial" : "Add New Testimonial"}</h2>
            <p>
              {editingId !== null
                ? "Update customer testimonial details."
                : "Add a new customer review to your website."}
            </p>
          </div>

          {editingId !== null && (
            <span className="tm-edit-badge">EDITING</span>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="tm-form-grid">
            <label className="tm-field">
              <span>Customer Name <b>*</b></span>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter customer name"
                required
              />
            </label>

            <label className="tm-field">
              <span>Customer Location</span>
              <input
                type="text"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Delhi, Noida"
              />
            </label>

            <label className="tm-field">
              <span>Customer Rating <b>*</b></span>
              <select
                name="rating"
                value={form.rating}
                onChange={handleChange}
                required
              >
                <option value={5}>★★★★★ - 5 Stars</option>
                <option value={4}>★★★★☆ - 4 Stars</option>
                <option value={3}>★★★☆☆ - 3 Stars</option>
                <option value={2}>★★☆☆☆ - 2 Stars</option>
                <option value={1}>★☆☆☆☆ - 1 Star</option>
              </select>
            </label>

            <div className="tm-field">
              <span>Customer Photo</span>
              <label className="tm-upload-box">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
                <span className="tm-upload-icon">↑</span>
                <strong>
                  {uploading ? "Uploading image..." : "Click to upload photo"}
                </strong>
                <small>JPG, PNG or WEBP · Maximum 5 MB</small>
              </label>
            </div>

            <label className="tm-field tm-full-field">
              <span>Customer Review <b>*</b></span>
              <textarea
                name="review"
                value={form.review}
                onChange={handleChange}
                placeholder="Enter customer feedback..."
                rows={5}
                required
              />
            </label>
          </div>

          {form.image && (
            <div className="tm-image-preview-box">
              <div>
                <strong>Customer Photo Preview</strong>
                <small>Selected customer image</small>
              </div>
              <img
                src={getImageUrl(form.image)}
                alt="Customer preview"
                className="tm-image-preview"
              />
            </div>
          )}

          <label className="tm-field tm-image-path">
            <span>Image Path</span>
            <input
              type="text"
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="/uploads/customer-image.webp"
            />
          </label>

          <div className="tm-form-actions">
            <button
              type="submit"
              className="tm-primary-btn"
              disabled={saving || uploading}
            >
              {uploading
                ? "Uploading image..."
                : saving
                  ? "Saving..."
                  : editingId !== null
                    ? "✓ Update Testimonial"
                    : "+ Add Testimonial"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="tm-cancel-btn"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="tm-panel tm-list-panel">
        <div className="tm-panel-heading">
          <div className="tm-heading-icon">▤</div>
          <div>
            <h2>Customer Testimonials</h2>
            <p>All customer reviews and feedback.</p>
          </div>
          <span className="tm-count-pill">
            {testimonials.length} Reviews
          </span>
        </div>

        {loading ? (
          <div className="tm-loading">
            <span className="tm-loader"></span>
            <p>Loading testimonials...</p>
          </div>
        ) : testimonials.length === 0 ? (
          <div className="tm-empty">
            <div className="tm-empty-icon">☆</div>
            <h3>No testimonials found</h3>
            <p>Add your first customer review using the form above.</p>
          </div>
        ) : (
          <div className="tm-testimonial-grid">
            {testimonials.map((testimonial) => {
              const rating = Math.min(
                5,
                Math.max(0, Number(testimonial.rating) || 0)
              );

              return (
                <article className="tm-testimonial-card" key={testimonial.id}>
                  <div className="tm-review-top">
                    <span className="tm-quote-mark">“</span>
                    <div className="tm-stars" aria-label={`${rating} out of 5 stars`}>
                      {"★".repeat(rating)}
                      {"☆".repeat(5 - rating)}
                    </div>
                  </div>

                  <p className="tm-review-text">
                    {testimonial.review}
                  </p>

                  <div className="tm-customer-info">
                    {testimonial.image ? (
                      <img
                        className="tm-avatar"
                        src={getImageUrl(testimonial.image)}
                        alt={testimonial.name}
                      />
                    ) : (
                      <div className="tm-avatar-placeholder">
                        {testimonial.name?.charAt(0)?.toUpperCase() || "C"}
                      </div>
                    )}

                    <div className="tm-customer-details">
                      <h3>{testimonial.name || "Customer"}</h3>
                      <p>
                        <span>⌖</span>
                        {testimonial.location || "Location not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="tm-card-actions">
                    <button
                      type="button"
                      className="tm-edit-btn"
                      onClick={() => handleEdit(testimonial)}
                    >
                      ✎ Edit
                    </button>

                    <button
                      type="button"
                      className="tm-delete-btn"
                      onClick={() => handleDelete(testimonial.id)}
                    >
                      ♲ Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
