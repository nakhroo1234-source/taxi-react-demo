
import { useEffect, useState } from "react";
import "./TaxisManagement.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

const emptyTaxi = {
  name: "",
  category: "",
  description: "",
  image: "",
  link: "/booking",
  button_text: "Book This Taxi",
  one_way_price: "",
  round_trip_price: "",
  driver_charge: "",
  vehicle_type: "AC",
  seat_capacity: "",
};

export default function TaxisManagement() {
  const [taxis, setTaxis] = useState([]);
  const [form, setForm] = useState(emptyTaxi);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getToken = () => sessionStorage.getItem("adminToken");

  const getImageUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    if (path.startsWith("/uploads/")) return `${API_URL}${path}`;
    return path;
  };

  // Load taxis
  const loadTaxis = async () => {
    setLoading(true);
    setError("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please log in to the Admin Panel again.");
      }

      const response = await fetch(`${API_URL}/api/admin/taxis`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Taxis load nahi hui.");
      }

      setTaxis(Array.isArray(data.taxis) ? data.taxis : []);

    } catch (err) {
      setError(err.message || "Backend se connect nahi ho paya.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTaxis();
  }, []);

  // Form changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Image selection
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Sirf JPG, PNG ya WEBP image select karein.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image ka size 5 MB se kam hona chahiye.");
      event.target.value = "";
      return;
    }

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setError("");
    setMessage("");
  };

  // Reset form
  const resetForm = () => {
    setForm(emptyTaxi);
    setEditingId(null);
    setImageFile(null);
    setPreview("");
    setError("");
    setMessage("");

    const fileInput = document.getElementById("taxi-image");
    if (fileInput) fileInput.value = "";
  };

  // Edit taxi
  const handleEdit = (taxi) => {
    setForm({
      name: taxi.name || "",
      category: taxi.category || "",
      description: taxi.description || "",
      image: taxi.image || "",
      link: taxi.link || "/booking",
      button_text: taxi.button_text || "Book This Taxi",
      one_way_price: taxi.one_way_price ?? "",
      round_trip_price: taxi.round_trip_price ?? "",
      driver_charge: taxi.driver_charge ?? "",
      vehicle_type: taxi.vehicle_type || "AC",
      seat_capacity: taxi.seat_capacity || "",
    });

    setEditingId(taxi.id);
    setImageFile(null);
    setPreview("");
    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Add / Update taxi
  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please log in to the Admin Panel again.");
      }

      let imagePath = form.image;

      // Upload image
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
          throw new Error(
            uploadData.message || "Image upload nahi ho payi."
          );
        }

        imagePath = uploadData.image_path;
      }

      const payload = {
        ...form,
        image: imagePath,
        one_way_price:
          form.one_way_price === "" ? 0 : Number(form.one_way_price),
        round_trip_price:
          form.round_trip_price === "" ? 0 : Number(form.round_trip_price),
        driver_charge:
          form.driver_charge === "" ? 0 : Number(form.driver_charge),
        seat_capacity: form.seat_capacity.trim(),
      };

      const url = editingId
        ? `${API_URL}/api/admin/taxis/${editingId}`
        : `${API_URL}/api/admin/taxis`;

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
        throw new Error(data.message || "Taxi save nahi hui.");
      }

      setMessage(
        editingId
          ? "Taxi successfully update ho gayi!"
          : "Taxi successfully add ho gayi!"
      );

      resetForm();
      await loadTaxis();

    } catch (err) {
      setError(err.message || "Kuch problem aayi.");
    } finally {
      setSaving(false);
    }
  };

  // Delete taxi
  const handleDelete = async (id) => {
    if (!window.confirm("Kya aap ye taxi delete karna chahte hain?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please log in to the Admin Panel again.");
      }

      const response = await fetch(
        `${API_URL}/api/admin/taxis/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Taxi delete nahi hui.");
      }

      if (editingId === id) {
        resetForm();
      }

      setMessage("Taxi successfully delete ho gayi!");

      await loadTaxis();

    } catch (err) {
      setError(err.message || "Taxi delete nahi ho payi.");
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="tm-loading">
        <div className="tm-spinner"></div>
        <p>Loading taxis...</p>
      </div>
    );
  }

  return (
    <div className="tm-container">

      {/* Page Header */}
      <div className="tm-page-header">
        <div>
          <span className="tm-eyebrow">VEHICLE MANAGEMENT</span>
          <h2>Our Taxis</h2>
          <p>Manage your taxi fleet, pricing and vehicle details.</p>
        </div>

        <div className="tm-header-right">
          <span className="tm-online-dot"></span>
          Admin Portal
        </div>
      </div>

      {/* Messages */}
      {message && (
        <div className="tm-alert tm-success" role="status">
          <span>✓</span>
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {error && (
        <div className="tm-alert tm-error" role="alert">
          <span>!</span>
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {/* Statistics */}
      <div className="tm-stats-grid">

        <div className="tm-stat-card">
          <div className="tm-stat-icon purple">🚕</div>
          <div>
            <span>Total Taxis</span>
            <h3>{taxis.length}</h3>
          </div>
        </div>

        <div className="tm-stat-card">
          <div className="tm-stat-icon green">✓</div>
          <div>
            <span>Available Listings</span>
            <h3>{taxis.length}</h3>
          </div>
        </div>

        <div className="tm-stat-card">
          <div className="tm-stat-icon orange">₹</div>
          <div>
            <span>Pricing Managed</span>
            <h3>{taxis.length}</h3>
          </div>
        </div>

      </div>

      {/* Taxi Form */}
      <div className="tm-card">

        <div className="tm-card-header">
          <div className="tm-card-title-icon">
            {editingId ? "✎" : "+"}
          </div>

          <div>
            <h3>{editingId ? "Edit Taxi" : "Add New Taxi"}</h3>
            <p>
              {editingId
                ? "Update your existing taxi information."
                : "Add a new vehicle to your taxi fleet."}
            </p>
          </div>

          {editingId && (
            <span className="tm-edit-badge">Editing</span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="tm-card-body">

          {/* Basic Information */}
          <div className="tm-section-heading">
            <span>01</span>
            <div>
              <h4>Basic Information</h4>
              <p>Enter vehicle name and description.</p>
            </div>
          </div>

          <div className="tm-form-grid">

            <div className="tm-form-group">
              <label>Taxi Name <span>*</span></label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                maxLength={255}
                placeholder="Enter taxi name"
              />
            </div>

            <div className="tm-form-group">
              <label>Category</label>

              <input
                type="text"
                name="category"
                value={form.category}
                onChange={handleChange}
                maxLength={150}
                placeholder="e.g. Airport Transfer"
              />
            </div>

            <div className="tm-form-group tm-full">
              <label>Description</label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Enter taxi description..."
              />
            </div>

          </div>

          {/* Pricing */}
          <div className="tm-section-heading tm-section-gap">
            <span>02</span>
            <div>
              <h4>Taxi Pricing Details</h4>
              <p>Set your taxi fare and driver charges.</p>
            </div>
          </div>

          <div className="tm-form-grid">

            <div className="tm-form-group">
              <label>One Way Price (₹/km)</label>

              <div className="tm-input-prefix">
                <span>₹</span>
                <input
                  type="number"
                  name="one_way_price"
                  value={form.one_way_price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="e.g. 18"
                />
              </div>
            </div>

            <div className="tm-form-group">
              <label>Round Trip Price (₹/km)</label>

              <div className="tm-input-prefix">
                <span>₹</span>
                <input
                  type="number"
                  name="round_trip_price"
                  value={form.round_trip_price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="e.g. 15"
                />
              </div>
            </div>

            <div className="tm-form-group">
              <label>Driver Charge (₹/day)</label>

              <div className="tm-input-prefix">
                <span>₹</span>
                <input
                  type="number"
                  name="driver_charge"
                  value={form.driver_charge}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="e.g. 300"
                />
              </div>
            </div>

            <div className="tm-form-group">
              <label>Vehicle Type</label>

              <select
                name="vehicle_type"
                value={form.vehicle_type}
                onChange={handleChange}
              >
                <option value="AC">AC</option>
                <option value="Non AC">Non AC</option>
              </select>
            </div>

            <div className="tm-form-group">
              <label>Seat Capacity</label>

              <input
                type="text"
                name="seat_capacity"
                value={form.seat_capacity}
                onChange={handleChange}
                placeholder="Example: 5+1"
              />
            </div>

          </div>

          {/* Image */}
          <div className="tm-section-heading tm-section-gap">
            <span>03</span>
            <div>
              <h4>Taxi Image</h4>
              <p>Upload a clear vehicle image.</p>
            </div>
          </div>

          <div className="tm-form-group">

            <label className="tm-upload-box">
              <input
                id="taxi-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />

              <span className="tm-upload-icon">↑</span>
              <strong>Click to upload taxi image</strong>
              <small>JPG, PNG or WEBP · Maximum 5 MB</small>
            </label>

            {(preview || form.image) && (
              <div className="tm-preview">
                <img
                  src={preview || getImageUrl(form.image)}
                  alt="Taxi preview"
                />

                <div>
                  <strong>Image Preview</strong>
                  <small>
                    {imageFile ? imageFile.name : "Current taxi image"}
                  </small>
                </div>
              </div>
            )}

          </div>

          {/* Booking Settings */}
          <div className="tm-section-heading tm-section-gap">
            <span>04</span>
            <div>
              <h4>Booking Settings</h4>
              <p>Configure booking link and button text.</p>
            </div>
          </div>

          <div className="tm-form-grid">

            <div className="tm-form-group">
              <label>Booking Link</label>

              <input
                type="text"
                name="link"
                value={form.link}
                onChange={handleChange}
                maxLength={300}
                placeholder="/booking"
              />
            </div>

            <div className="tm-form-group">
              <label>Button Text</label>

              <input
                type="text"
                name="button_text"
                value={form.button_text}
                onChange={handleChange}
                maxLength={100}
                placeholder="Book This Taxi"
              />
            </div>

          </div>

          {/* Actions */}
          <div className="tm-form-actions">

            <button
              type="submit"
              className="tm-btn tm-btn-primary"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "✓ Update Taxi"
                  : "+ Add New Taxi"}
            </button>

            {editingId && (
              <button
                type="button"
                className="tm-btn tm-btn-light"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}

          </div>

        </form>
      </div>

      {/* Existing Taxis */}
      <div className="tm-existing-header">
        <div>
          <h3>Existing Taxis</h3>
          <p>View and manage all your registered vehicles.</p>
        </div>

        <span className="tm-count-badge">
          {taxis.length} Taxis
        </span>
      </div>

      {taxis.length === 0 ? (

        <div className="tm-empty">
          <div>🚕</div>
          <h3>No Taxis Found</h3>
          <p>Add your first taxi using the form above.</p>
        </div>

      ) : (

        <div className="tm-taxis-grid">

          {taxis.map((taxi) => (

            <article className="tm-taxi-card" key={taxi.id}>

              <div className="tm-taxi-image">

                {taxi.image ? (
                  <img
                    src={getImageUrl(taxi.image)}
                    alt={taxi.name}
                  />
                ) : (
                  <div className="tm-no-image">
                    🚕 No Image Available
                  </div>
                )}

                <span className="tm-taxi-type">
                  {taxi.vehicle_type || "AC"}
                </span>

              </div>

              <div className="tm-taxi-content">

                <div className="tm-taxi-title-row">
                  <div>
                    <h4>{taxi.name}</h4>
                    <span className="tm-category">
                      {taxi.category || "Taxi Service"}
                    </span>
                  </div>
                </div>

                <p className="tm-taxi-description">
                  {taxi.description || "No description added."}
                </p>

                <div className="tm-taxi-features">
                  <div>
                    <span>Seats</span>
                    <strong>♙ {taxi.seat_capacity || "N/A"}</strong>
                  </div>

                  <div>
                    <span>Vehicle</span>
                    <strong>{taxi.vehicle_type || "AC"}</strong>
                  </div>
                </div>

                <div className="tm-price-details">

                  <div>
                    <span>One Way</span>
                    <strong>₹{taxi.one_way_price ?? 0}/km</strong>
                  </div>

                  <div>
                    <span>Round Trip</span>
                    <strong>₹{taxi.round_trip_price ?? 0}/km</strong>
                  </div>

                  <div>
                    <span>Driver Charge</span>
                    <strong>₹{taxi.driver_charge ?? 0}/day</strong>
                  </div>

                </div>

                <div className="tm-taxi-actions">

                  <button
                    type="button"
                    className="tm-btn tm-btn-edit"
                    onClick={() => handleEdit(taxi)}
                  >
                    ✎ Edit
                  </button>

                  <button
                    type="button"
                    className="tm-btn tm-btn-delete"
                    onClick={() => handleDelete(taxi.id)}
                  >
                    × Delete
                  </button>

                </div>

              </div>

            </article>

          ))}

        </div>
      )}

    </div>
  );
}
