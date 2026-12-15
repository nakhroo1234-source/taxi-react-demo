
import { useEffect, useState } from "react";
import "./ContactManagement.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

const initialForm = {
  company_name: "RentGo",
  company_description: "",
  phone1: "",
  phone2: "",
  email: "",
  address: "",
  google_map_url: "",
  facebook_url: "",
  instagram_url: "",
  youtube_url: "",
  linkedin_url: "",
  x_url: "",
  logo: "",
};

export default function ContactManagement() {
  const [form, setForm] = useState(initialForm);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("adminToken");

  useEffect(() => {
    const loadContact = async () => {
      try {
        if (!token) {
          throw new Error("Admin session expired. Please login again.");
        }

        const response = await fetch(`${API_URL}/api/admin/contact`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load contact details."
          );
        }

        if (data.contact) {
          const contactData = {
            ...initialForm,
            ...data.contact,
          };

          setForm(contactData);

          if (contactData.logo) {
            setLogoPreview(
              contactData.logo.startsWith("http")
                ? contactData.logo
                : `${API_URL}${contactData.logo}`
            );
          }
        }
      } catch (err) {
        console.error("Load Contact Error:", err);
        setError(err.message || "Unable to load contact details.");
      } finally {
        setLoading(false);
      }
    };

    loadContact();
  }, [token]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleLogoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Logo image must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    if (logoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(logoPreview);
    }

    setError("");
    setMessage("");
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const removeLogo = () => {
    if (logoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(logoPreview);
    }

    setLogoFile(null);
    setLogoPreview("");

    setForm((previous) => ({
      ...previous,
      logo: "",
    }));

    const input = document.getElementById("company-logo-upload");

    if (input) {
      input.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      if (!token) {
        throw new Error("Admin session expired. Please login again.");
      }

      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (key !== "logo") {
          formData.append(key, value ?? "");
        }
      });

      if (logoFile) {
        formData.append("logo", logoFile);
      } else if (!logoPreview) {
        formData.append("remove_logo", "true");
      }

      const response = await fetch(
        `${API_URL}/api/admin/contact`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to save contact details."
        );
      }

      if (data.contact) {
        const contactData = {
          ...initialForm,
          ...data.contact,
        };

        setForm(contactData);

        if (contactData.logo) {
          const newLogoUrl = contactData.logo.startsWith("http")
            ? contactData.logo
            : `${API_URL}${contactData.logo}`;

          if (logoPreview.startsWith("blob:")) {
            URL.revokeObjectURL(logoPreview);
          }

          setLogoPreview(newLogoUrl);
        } else {
          if (logoPreview.startsWith("blob:")) {
            URL.revokeObjectURL(logoPreview);
          }
          setLogoPreview("");
        }

        setLogoFile(null);

        const fileInput = document.getElementById(
          "company-logo-upload"
        );

        if (fileInput) {
          fileInput.value = "";
        }
      }

      setMessage("Contact details saved successfully.");
    } catch (err) {
      console.error("Contact Save Error:", err);
      setError(err.message || "Unable to save contact details.");
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    {
      name: "company_name",
      label: "Company Name",
      required: true,
      icon: "▣",
    },
    {
      name: "phone1",
      label: "Phone Number 1",
      type: "tel",
      icon: "☎",
    },
    {
      name: "phone2",
      label: "Phone Number 2",
      type: "tel",
      icon: "☎",
    },
    {
      name: "email",
      label: "Company Email",
      type: "email",
      icon: "✉",
    },
    {
      name: "address",
      label: "Company Address",
      full: true,
      icon: "⌖",
    },
    {
      name: "google_map_url",
      label: "Google Maps Link",
      full: true,
      icon: "◎",
    },
  ];

  const socialFields = [
    { name: "facebook_url", label: "Facebook URL", icon: "f" },
    { name: "instagram_url", label: "Instagram URL", icon: "◎" },
    { name: "youtube_url", label: "YouTube URL", icon: "▶" },
    { name: "linkedin_url", label: "LinkedIn URL", icon: "in" },
    { name: "x_url", label: "X (Twitter) URL", icon: "𝕏" },
  ];

  if (loading) {
    return (
      <div className="cm-page">
        <div className="cm-loading">
          <span className="cm-loader"></span>
          <p>Loading contact details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cm-page">
      <div className="cm-page-header">
        <div>
          <span className="cm-eyebrow">COMPANY SETTINGS</span>
          <h1>Contact Management</h1>
          <p>Manage your company information, contact details and social links.</p>
        </div>

        <div className="cm-header-icon">⚙</div>
      </div>

      {message && (
        <div className="cm-alert cm-success-alert" role="status">
          <span>✓</span>
          {message}
          <button type="button" onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {error && (
        <div className="cm-alert cm-error-alert" role="alert">
          <span>!</span>
          {error}
          <button type="button" onClick={() => setError("")}>×</button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Company Logo */}
        <section className="cm-panel">
          <div className="cm-panel-heading">
            <div className="cm-heading-icon">▣</div>
            <div>
              <h2>Company Branding</h2>
              <p>Upload and manage your company logo.</p>
            </div>
          </div>

          <div className="cm-logo-section">
            <div className="cm-logo-preview">
              {logoPreview ? (
                <img src={logoPreview} alt="Company Logo" />
              ) : (
                <div className="cm-logo-placeholder">
                  <span>LOGO</span>
                </div>
              )}
            </div>

            <div className="cm-logo-content">
              <h3>Company Logo</h3>
              <p>
                Upload your company logo to display across your website.
                Recommended: transparent PNG.
              </p>

              <div className="cm-logo-actions">
                <label
                  htmlFor="company-logo-upload"
                  className="cm-upload-btn"
                >
                  ↑ Upload Logo
                </label>

                {logoPreview && (
                  <button
                    type="button"
                    className="cm-remove-btn"
                    onClick={removeLogo}
                  >
                    × Remove Logo
                  </button>
                )}
              </div>

              <input
                type="file"
                id="company-logo-upload"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoChange}
                hidden
              />

              <small>PNG, JPG or WEBP · Maximum 5 MB</small>
            </div>
          </div>
        </section>

        {/* Basic Contact Details */}
        <section className="cm-panel">
          <div className="cm-panel-heading">
            <div className="cm-heading-icon">☎</div>
            <div>
              <h2>Company Contact Details</h2>
              <p>Update your company name, phone, email and address.</p>
            </div>
          </div>

          <div className="cm-form-grid">
            {fields.map((field) => (
              <label
                key={field.name}
                className={`cm-field ${field.full ? "cm-full-field" : ""}`}
              >
                <span>
                  {field.icon} {field.label}
                  {field.required && <b> *</b>}
                </span>

                {field.name === "address" ? (
                  <textarea
                    name={field.name}
                    value={form[field.name] || ""}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Enter company address"
                  />
                ) : (
                  <input
                    type={field.type || "text"}
                    name={field.name}
                    value={form[field.name] || ""}
                    onChange={handleChange}
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                    required={field.required || false}
                  />
                )}
              </label>
            ))}
          </div>
        </section>

        {/* Company Description */}
        <section className="cm-panel">
          <div className="cm-panel-heading">
            <div className="cm-heading-icon">☷</div>
            <div>
              <h2>About Company</h2>
              <p>Write a short introduction about your company.</p>
            </div>
          </div>

          <label className="cm-field cm-full-field">
            <span>Company Description</span>
            <textarea
              name="company_description"
              value={form.company_description || ""}
              onChange={handleChange}
              rows={5}
              placeholder="Tell customers about your company..."
            />
          </label>
        </section>

        {/* Social Media */}
        <section className="cm-panel">
          <div className="cm-panel-heading">
            <div className="cm-heading-icon">◎</div>
            <div>
              <h2>Social Media Links</h2>
              <p>Connect your website with your social media profiles.</p>
            </div>
          </div>

          <div className="cm-social-grid">
            {socialFields.map((field) => (
              <label className="cm-field" key={field.name}>
                <span>
                  <i className="cm-social-icon">{field.icon}</i>
                  {field.label}
                </span>

                <input
                  type="text"
                  name={field.name}
                  value={form[field.name] || ""}
                  onChange={handleChange}
                  placeholder={`Enter ${field.label}`}
                />
              </label>
            ))}
          </div>
        </section>

        {/* Save */}
        <div className="cm-save-section">
          <div>
            <strong>Save your company details</strong>
            <p>Changes will be saved to your website settings.</p>
          </div>

          <button
            type="submit"
            className="cm-save-btn"
            disabled={saving}
          >
            {saving ? "Saving..." : "✓ Save Contact Details"}
          </button>
        </div>
      </form>
    </div>
  );
}
