
import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
  MapPin,
  Eye,
  EyeOff,
  RefreshCw,
  Image as ImageIcon,
} from "lucide-react";

import "./RoutesManagement.css";
import { API_URL } from "../config";
// const API = "http://localhost:5000";

const emptyForm = {
  title: "",
  slug: "",
  image_path: "",
  description: "",
  is_active: true,
};

const getImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http")) return image;
  return `${API}${image.startsWith("/") ? "" : "/"}${image}`;
};

const makeSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function RoutesManagement() {
  const [routes, setRoutes] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState("");
  const [search, setSearch] = useState("");

  const token = sessionStorage.getItem("adminToken");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  const fetchRoutes = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/api/admin/routes`, {
        headers: authHeaders,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load routes");
      }

      setRoutes(data.routes || []);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setPreview("");
    setShowForm(true);
  };

  const openEditForm = (route) => {
    setEditingId(route.id);

    setForm({
      title: route.title || "",
      slug: route.slug || "",
      image_path: route.image_path || "",
      description: route.description || "",
      is_active: route.is_active,
    });

    setPreview(route.image_path ? getImageUrl(route.image_path) : "");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setPreview("");
  };

  const handleTitleChange = (value) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: editingId ? prev.slug : makeSlug(value),
    }));
  };

  const handleImageUpload = async (file) => {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Only JPG, PNG and WEBP images are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB.");
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(`${API}/api/admin/routes/upload`, {
        method: "POST",
        headers: authHeaders,
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image upload failed");
      }

      setForm((prev) => ({
        ...prev,
        image_path: data.image_path,
      }));
    } catch (error) {
      setPreview(form.image_path ? getImageUrl(form.image_path) : "");
      alert(error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.slug.trim() || !form.image_path) {
      alert("Please enter title, slug and upload an image.");
      return;
    }

    try {
      setSaving(true);

      const url = editingId
        ? `${API}/api/admin/routes/${editingId}`
        : `${API}/api/admin/routes`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save route");
      }

      alert(data.message || "Route saved successfully.");

      closeForm();
      fetchRoutes();
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (route) => {
    try {
      const response = await fetch(
        `${API}/api/admin/routes/${route.id}`,
        {
          method: "PUT",
          headers: {
            ...authHeaders,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...route,
            is_active: !route.is_active,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      fetchRoutes();
    } catch (error) {
      alert(error.message);
    }
  };

  const deleteRoute = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this route?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API}/api/admin/routes/${id}`, {
        method: "DELETE",
        headers: authHeaders,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      alert(data.message);
      fetchRoutes();
    } catch (error) {
      alert(error.message);
    }
  };

  const filteredRoutes = routes.filter((route) =>
    route.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rm-container">
      <div className="rm-header">
        <div>
          <span className="rm-eyebrow">WEBSITE MANAGEMENT</span>
          <h2>Our Routes</h2>
          <p>Manage your travel routes and their details pages.</p>
        </div>

        <button className="rm-add-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add New Route
        </button>
      </div>

      <div className="rm-stats">
        <div className="rm-stat-card">
          <span>Total Routes</span>
          <strong>{routes.length}</strong>
        </div>

        <div className="rm-stat-card">
          <span>Active Routes</span>
          <strong>{routes.filter((r) => r.is_active).length}</strong>
        </div>

        <div className="rm-stat-card">
          <span>Inactive Routes</span>
          <strong>{routes.filter((r) => !r.is_active).length}</strong>
        </div>
      </div>

      <div className="rm-toolbar">
        <input
          type="text"
          placeholder="Search routes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button className="rm-refresh-btn" onClick={fetchRoutes}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="rm-empty">Loading routes...</div>
      ) : filteredRoutes.length === 0 ? (
        <div className="rm-empty">
          <MapPin size={40} />
          <h3>No routes found</h3>
          <p>Add your first travel route to get started.</p>
        </div>
      ) : (
        <div className="rm-grid">
          {filteredRoutes.map((route) => (
            <div className="rm-card" key={route.id}>
              <div className="rm-image">
                {route.image_path ? (
                  <img
                    src={getImageUrl(route.image_path)}
                    alt={route.title}
                  />
                ) : (
                  <ImageIcon size={40} />
                )}

                <span
                  className={
                    route.is_active
                      ? "rm-status active"
                      : "rm-status inactive"
                  }
                >
                  {route.is_active ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="rm-card-body">
                <h3>{route.title}</h3>

                <p className="rm-slug">/routes/{route.slug}</p>

                <p className="rm-description">
                  {route.description || "No description added."}
                </p>

                <div className="rm-card-actions">
                  <button
                    className="rm-edit-btn"
                    onClick={() => openEditForm(route)}
                    title="Edit route"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="rm-toggle-btn"
                    onClick={() => toggleStatus(route)}
                    title="Change status"
                  >
                    {route.is_active ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>

                  <button
                    className="rm-delete-btn"
                    onClick={() => deleteRoute(route.id)}
                    title="Delete route"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="rm-modal-overlay">
          <div className="rm-modal">
            <div className="rm-modal-header">
              <div>
                <h3>{editingId ? "Edit Route" : "Add New Route"}</h3>
                <p>Enter route information below.</p>
              </div>

              <button className="rm-close-btn" onClick={closeForm}>
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="rm-form-group">
                <label>Route Title *</label>
                <input
                  type="text"
                  placeholder="Example: Delhi to Manali"
                  value={form.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  required
                />
              </div>

              <div className="rm-form-group">
                <label>Route URL (Slug) *</label>
                <input
                  type="text"
                  placeholder="delhi-to-manali"
                  value={form.slug}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      slug: makeSlug(e.target.value),
                    }))
                  }
                  required
                />
                <small>Details page: /routes/{form.slug}</small>
              </div>

              <div className="rm-form-group">
                <label>Route Image *</label>

                <label className="rm-upload-box">
                  <Upload size={22} />
                  <span>
                    {uploading
                      ? "Uploading..."
                      : "Click to upload route image"}
                  </span>
                  <small>JPG, PNG, WEBP (Maximum 5MB)</small>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) =>
                      handleImageUpload(e.target.files?.[0])
                    }
                    disabled={uploading}
                    hidden
                  />
                </label>

                {preview && (
                  <div className="rm-preview">
                    <img src={preview} alt="Route preview" />
                    <button
                      type="button"
                      onClick={() => {
                        setPreview("");
                        setForm((prev) => ({
                          ...prev,
                          image_path: "",
                        }));
                      }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>

              <div className="rm-form-group">
                <label>Route Description *</label>
                <textarea
                  rows="5"
                  placeholder="Write complete route details..."
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="rm-form-group">
                <label>Route Status</label>
                <select
                  value={String(form.is_active)}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      is_active: e.target.value === "true",
                    }))
                  }
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>

              <div className="rm-modal-actions">
                <button
                  type="button"
                  className="rm-cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rm-save-btn"
                  disabled={saving || uploading}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Route"
                    : "Save Route"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
