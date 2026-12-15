
import { useEffect, useState } from "react";
import "./AboutManagement.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

const initialForm = {
  heading: "",
  description: "",
  image_path: "/images/about-us-image.jpg",
  button_text: "More About",
  button_link: "/about",
};

export default function AboutManagement() {
  const [form, setForm] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getToken = () => sessionStorage.getItem("adminToken");

  const getImageUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;

    if (path.startsWith("/uploads/")) {
      return `${API_URL}${path}`;
    }

    return path;
  };

  useEffect(() => {
    const loadAbout = async () => {
      try {
        const token = getToken();

        if (!token) {
          setError("Please log in to the Admin Panel again.");
          return;
        }

        const response = await fetch(`${API_URL}/api/admin/about`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "About details load nahi ho sake.");
        }

        if (data.about) {
          setForm((previous) => ({
            ...previous,
            ...data.about,
          }));
        }
      } catch (err) {
        setError(err.message || "Server se connect nahi ho paya.");
      } finally {
        setLoading(false);
      }
    };

    loadAbout();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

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

    setError("");
    setMessage("");
    setImageFile(file);
  };

  const handleSave = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please log in to the Admin Panel again.");
      }

      let imagePath = form.image_path;

      if (imageFile) {
        const uploadData = new FormData();
        uploadData.append("image", imageFile);

        const uploadResponse = await fetch(
          `${API_URL}/api/admin/banners/upload`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: uploadData,
          }
        );

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadResult.success) {
          throw new Error(
            uploadResult.message || "Image upload nahi ho payi."
          );
        }

        imagePath = uploadResult.image_path;
      }

      const response = await fetch(`${API_URL}/api/admin/about`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          heading: form.heading,
          description: form.description,
          image_path: imagePath,
          button_text: form.button_text,
          button_link: form.button_link,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "About details save nahi ho sake."
        );
      }

      setForm((previous) => ({
        ...previous,
        image_path: imagePath,
      }));

      setImageFile(null);
      setMessage("About Us details successfully save ho gayi!");
    } catch (err) {
      setError(err.message || "Kuch problem aayi. Dobara try karein.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="am-page">
        <div className="am-loading">
          <span className="am-loader"></span>
          <p>Loading About Us details...</p>
        </div>
      </div>
    );
  }

  const previewImage = imageFile
    ? URL.createObjectURL(imageFile)
    : getImageUrl(form.image_path);

  return (
    <div className="am-page">
      <div className="am-page-header">
        <div>
          <span className="am-eyebrow">WEBSITE CONTENT</span>
          <h1>About Us Management</h1>
          <p>Manage your website's About Us section and image.</p>
        </div>

        <div className="am-header-icon">✎</div>
      </div>

      {message && (
        <div className="am-alert am-success-alert" role="status">
          <span>✓</span>
          {message}
          <button type="button" onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {error && (
        <div className="am-alert am-error-alert" role="alert">
          <span>!</span>
          {error}
          <button type="button" onClick={() => setError("")}>×</button>
        </div>
      )}

      <div className="am-layout">
        <section className="am-panel am-form-panel">
          <div className="am-panel-heading">
            <div className="am-heading-icon">✎</div>
            <div>
              <h2>Edit About Us Content</h2>
              <p>Update the information displayed on your website.</p>
            </div>
          </div>

          <form onSubmit={handleSave}>
            <div className="am-form-grid">
              <label className="am-field am-full-field">
                <span>About Us Heading <b>*</b></span>
                <input
                  type="text"
                  name="heading"
                  value={form.heading}
                  onChange={handleChange}
                  placeholder="Enter About Us heading"
                  required
                  maxLength={300}
                />
              </label>

              <label className="am-field am-full-field">
                <span>About Us Description</span>
                <textarea
                  name="description"
                  value={form.description || ""}
                  onChange={handleChange}
                  rows={7}
                  placeholder="Write your company introduction..."
                />
                <small>Enter the description displayed in the About Us section.</small>
              </label>

              <div className="am-field am-full-field">
                <span>About Us Image</span>

                <label className="am-upload-box">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                  />
                  <span className="am-upload-icon">↑</span>
                  <strong>
                    {imageFile ? imageFile.name : "Click to upload image"}
                  </strong>
                  <small>JPG, PNG or WEBP · Maximum 5 MB</small>
                </label>
              </div>

              <label className="am-field">
                <span>Button Text</span>
                <input
                  type="text"
                  name="button_text"
                  value={form.button_text}
                  onChange={handleChange}
                  placeholder="More About"
                  maxLength={100}
                />
              </label>

              <label className="am-field">
                <span>Button Link</span>
                <input
                  type="text"
                  name="button_link"
                  value={form.button_link}
                  onChange={handleChange}
                  placeholder="/about"
                  maxLength={300}
                />
              </label>
            </div>

            <div className="am-form-actions">
              <button
                type="submit"
                className="am-primary-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : "✓ Save About Us"}
              </button>
            </div>
          </form>
        </section>

        <aside className="am-preview-panel">
          <div className="am-preview-heading">
            <div className="am-heading-icon">▧</div>
            <div>
              <h2>Live Preview</h2>
              <p>Preview your About Us content.</p>
            </div>
          </div>

          <div className="am-preview-image-wrap">
            {previewImage ? (
              <img
                src={previewImage}
                alt="About Us preview"
                className="am-preview-image"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="am-no-image">No image selected</div>
            )}
          </div>

          <div className="am-preview-content">
            <span className="am-preview-label">ABOUT OUR COMPANY</span>
            <h3>{form.heading || "Your About Us Heading"}</h3>
            <p>
              {form.description || "Your company description will appear here."}
            </p>

            <button type="button" className="am-preview-button">
              {form.button_text || "More About"} <span>→</span>
            </button>
          </div>

          <div className="am-preview-note">
            <span>ⓘ</span>
            This is an admin-side preview of your content.
          </div>
        </aside>
      </div>
    </div>
  );
}
