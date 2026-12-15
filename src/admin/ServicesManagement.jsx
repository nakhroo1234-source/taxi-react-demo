
import { useEffect, useState } from "react";
import "./ServicesManagement.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

const emptyService = {
  title: "",
  description: "",
  image: "",
  link: "/booking",
  button_text: "Book Now",
};

export default function ServicesManagement() {
  const [services, setServices] = useState([]);

  const [sectionHeading, setSectionHeading] = useState("");
  const [sectionDescription, setSectionDescription] = useState("");

  const [form, setForm] = useState(emptyService);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingHeading, setSavingHeading] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getToken = () => sessionStorage.getItem("adminToken");

  const getImageUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    if (path.startsWith("/uploads/")) return `${API_URL}${path}`;
    return path;
  };

  // Load services
  const loadServices = async () => {
    setLoading(true);
    setError("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please log in to the Admin Panel again.");
      }

      const response = await fetch(`${API_URL}/api/admin/services`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Services load nahi hui.");
      }

      setServices(Array.isArray(data.services) ? data.services : []);
      setSectionHeading(data.section_heading || "");
      setSectionDescription(data.section_description || "");

    } catch (err) {
      setError(err.message || "Server connection error.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  // Form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Image upload
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setError("");
    setMessage("");
  };

  // Reset form
  const resetForm = () => {
    setForm(emptyService);
    setEditingId(null);
    setImageFile(null);
    setPreview("");
    setError("");
    setMessage("");
  };

  // Edit service
  const handleEdit = (service) => {
    setForm({
      title: service.title || "",
      description: service.description || "",
      image: service.image || "",
      link: service.link || "/booking",
      button_text: service.button_text || "Book Now",
    });

    setEditingId(service.id);
    setImageFile(null);
    setPreview("");
    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Save section heading
  const saveSectionHeading = async () => {
    setSavingHeading(true);
    setError("");
    setMessage("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/api/admin/services/heading`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            section_heading: sectionHeading,
            section_description: sectionDescription,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Heading save failed.");
      }

      setSectionHeading(data.settings.section_heading || "");
      setSectionDescription(data.settings.section_description || "");

      setMessage("Services section content updated successfully!");

    } catch (err) {
      setError(err.message);
    } finally {
      setSavingHeading(false);
    }
  };

  // Add / Update service
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      let imagePath = form.image;

      if (imageFile) {
        const uploadForm = new FormData();
        uploadForm.append("image", imageFile);

        const uploadResponse = await fetch(
          `${API_URL}/api/admin/banners/upload`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: uploadForm,
          }
        );

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadData.success) {
          throw new Error(uploadData.message || "Image upload failed.");
        }

        imagePath = uploadData.image_path;
      }

      const payload = {
        ...form,
        image: imagePath,
      };

      const url = editingId
        ? `${API_URL}/api/admin/services/${editingId}`
        : `${API_URL}/api/admin/services`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Service save failed.");
      }

      setMessage(
        editingId
          ? "Service updated successfully!"
          : "New service added successfully!"
      );

      setForm(emptyService);
      setEditingId(null);
      setImageFile(null);
      setPreview("");

      await loadServices();

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // Delete service
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/api/admin/services/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Delete failed.");
      }

      if (editingId === id) resetForm();

      setMessage("Service deleted successfully!");

      await loadServices();

    } catch (err) {
      setError(err.message);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="sm-loading">
        <div className="sm-spinner"></div>
        <p>Loading services...</p>
      </div>
    );
  }

  return (
    <div className="sm-container">

      {/* Page Header */}
      <div className="sm-page-header">
        <div>
          <span className="sm-eyebrow">CONTENT MANAGEMENT</span>
          <h2>Our Services</h2>
          <p>Manage your travel services and website content.</p>
        </div>

        <div className="sm-header-right">
          <span className="sm-online-dot"></span>
          Admin Portal
        </div>
      </div>

      {/* Messages */}
      {message && (
        <div className="sm-alert sm-success">
          <span>✓</span>
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {error && (
        <div className="sm-alert sm-error">
          <span>!</span>
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {/* Statistics */}
      <div className="sm-stats-grid">

        <div className="sm-stat-card">
          <div className="sm-stat-icon purple">▤</div>
          <div>
            <span>Total Services</span>
            <h3>{services.length}</h3>
          </div>
        </div>

        <div className="sm-stat-card">
          <div className="sm-stat-icon green">✓</div>
          <div>
            <span>Active Services</span>
            <h3>{services.length}</h3>
          </div>
        </div>

        <div className="sm-stat-card">
          <div className="sm-stat-icon orange">✎</div>
          <div>
            <span>Content Sections</span>
            <h3>1</h3>
          </div>
        </div>

      </div>

      {/* Section Content */}
      <div className="sm-card">

        <div className="sm-card-header">
          <div className="sm-card-title-icon">✦</div>
          <div>
            <h3>Services Section Content</h3>
            <p>Manage your website services heading and description.</p>
          </div>
        </div>

        <div className="sm-card-body">

          <div className="sm-form-group">
            <label>Main Heading</label>

            <input
              type="text"
              value={sectionHeading}
              onChange={(e) => setSectionHeading(e.target.value)}
              maxLength={255}
              placeholder="Enter services main heading"
            />
          </div>

          <div className="sm-form-group">
            <label>Section Description</label>

            <textarea
              rows="4"
              value={sectionDescription}
              onChange={(e) => setSectionDescription(e.target.value)}
              placeholder="Enter section description"
            />
          </div>

          <button
            type="button"
            className="sm-btn sm-btn-primary"
            onClick={saveSectionHeading}
            disabled={savingHeading}
          >
            {savingHeading ? "Saving..." : "✓ Save Section Content"}
          </button>

        </div>
      </div>

      {/* Add / Edit Service */}
      <div className="sm-card">

        <div className="sm-card-header">
          <div className="sm-card-title-icon">
            {editingId ? "✎" : "+"}
          </div>

          <div>
            <h3>{editingId ? "Edit Service" : "Add New Service"}</h3>
            <p>
              {editingId
                ? "Update your existing service details."
                : "Create a new service for your website."}
            </p>
          </div>

          {editingId && (
            <span className="sm-edit-badge">Editing</span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="sm-card-body">

          <div className="sm-form-grid">

            <div className="sm-form-group sm-full">
              <label>Service Title <span>*</span></label>

              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                maxLength={255}
                placeholder="Enter service title"
                required
              />
            </div>

            <div className="sm-form-group sm-full">
              <label>Service Description</label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="5"
                placeholder="Write service description..."
              />
            </div>

            <div className="sm-form-group sm-full">
              <label>Upload Service Image</label>

              <label className="sm-upload-box">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                />

                <span className="sm-upload-icon">↑</span>
                <strong>Click to upload image</strong>
                <small>JPG, PNG or WEBP (Maximum 5 MB)</small>
              </label>

              {(preview || form.image) && (
                <div className="sm-preview">
                  <img
                    src={preview || getImageUrl(form.image)}
                    alt="Service preview"
                  />

                  <div>
                    <strong>Image Preview</strong>
                    <small>{imageFile ? imageFile.name : "Current image"}</small>
                  </div>
                </div>
              )}
            </div>

            <div className="sm-form-group">
              <label>Service Link</label>

              <input
                type="text"
                name="link"
                value={form.link}
                onChange={handleChange}
                maxLength={300}
                placeholder="/booking"
              />
            </div>

            <div className="sm-form-group">
              <label>Button Text</label>

              <input
                type="text"
                name="button_text"
                value={form.button_text}
                onChange={handleChange}
                maxLength={100}
                placeholder="Book Now"
              />
            </div>

          </div>

          <div className="sm-form-actions">

            <button
              type="submit"
              className="sm-btn sm-btn-primary"
              disabled={saving}
            >
              {saving
                ? "Please wait..."
                : editingId
                  ? "✓ Update Service"
                  : "+ Add New Service"}
            </button>

            {editingId && (
              <button
                type="button"
                className="sm-btn sm-btn-light"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}

          </div>

        </form>
      </div>

      {/* Existing Services */}
      <div className="sm-existing-header">
        <div>
          <h3>Existing Services</h3>
          <p>View and manage all your available services.</p>
        </div>

        <span className="sm-count-badge">
          {services.length} Services
        </span>
      </div>

      {services.length === 0 ? (

        <div className="sm-empty">
          <div>▤</div>
          <h3>No Services Found</h3>
          <p>Add your first service using the form above.</p>
        </div>

      ) : (

        <div className="sm-services-grid">

          {services.map((service) => (

            <div className="sm-service-card" key={service.id}>

              <div className="sm-service-image">

                {service.image ? (
                  <img
                    src={getImageUrl(service.image)}
                    alt={service.title}
                  />
                ) : (
                  <div className="sm-no-image">
                    No Image Available
                  </div>
                )}

                <span className="sm-service-status">
                  <span></span> Active
                </span>

              </div>

              <div className="sm-service-content">

                <h4>{service.title}</h4>

                <p className="sm-service-description">
                  {service.description || "No description added."}
                </p>

                <div className="sm-service-link">
                  <span>Service Link</span>
                  <strong>{service.link || "/booking"}</strong>
                </div>

                <div className="sm-service-button-text">
                  Button: {service.button_text || "Book Now"}
                </div>

                <div className="sm-service-actions">

                  <button
                    type="button"
                    className="sm-btn sm-btn-edit"
                    onClick={() => handleEdit(service)}
                  >
                    ✎ Edit
                  </button>

                  <button
                    type="button"
                    className="sm-btn sm-btn-delete"
                    onClick={() => handleDelete(service.id)}
                  >
                    × Delete
                  </button>

                </div>

              </div>
            </div>

          ))}

        </div>
      )}

    </div>
  );
}
