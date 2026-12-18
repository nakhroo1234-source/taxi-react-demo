
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config";
import {
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Plane,
  MapPin,
  Navigation,
  CarFront,
  Route,
} from "lucide-react";

import "./Admin.css";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [company, setCompany] = useState({
    company_name: "Harshu Tour and Travels",
    logo: "",
  });

  // LOAD COMPANY DETAILS
  useEffect(() => {
    async function fetchCompany() {
      try {
        const response = await fetch(`${API_URL}/api/contact`);

        const responseText = await response.text();

        let data = {};

        try {
          data = JSON.parse(responseText);
        } catch {
          console.error("Invalid contact API response:", responseText);
          return;
        }

        if (response.ok && data.success && data.contact) {
          setCompany((previous) => ({
            ...previous,
            ...data.contact,
          }));
        }
      } catch (err) {
        console.error("Company details loading error:", err);
      }
    }

    fetchCompany();
  }, []);

  // LOGO URL
  const getLogoUrl = (path) => {
    if (!path) return "";

    if (path.startsWith("http")) return path;

    if (path.startsWith("/uploads/")) {
      return `${API_URL}${path}`;
    }

    return path;
  };

  const companyName =
    company.company_name || "Harshu Tour and Travels";

  // ADMIN LOGIN
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const responseText = await response.text();

      let data = {};

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          responseText || "Server returned an invalid response."
        );
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Login failed. Please try again."
        );
      }

      if (!data.token) {
        throw new Error(
          "Login API did not return an authentication token."
        );
      }

      sessionStorage.setItem("adminToken", data.token);

      navigate("/admin/dashboard", {
        replace: true,
      });

    } catch (err) {
      console.error("Admin login error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Server se connection nahi ho raha. Backend check karein."
          : err.message
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="travel-login-page">

      {/* LEFT TRAVEL SECTION */}
      <section className="travel-login-left">

        <div className="travel-left-decoration travel-circle-one" />
        <div className="travel-left-decoration travel-circle-two" />

        {/* BRAND */}
        <div className="travel-login-brand">

          <div className="travel-brand-logo">
            {company.logo ? (
              <img
                src={getLogoUrl(company.logo)}
                alt={companyName}
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <CarFront size={27} />
            )}
          </div>

          <div>
            <h2>{companyName}</h2>
            <span>TRAVEL & TOUR MANAGEMENT</span>
          </div>

        </div>

        {/* HERO CONTENT */}
        <div className="travel-login-hero">

          <span className="travel-hero-label">
            <span className="travel-hero-dot" />
            YOUR JOURNEY, OUR PRIORITY
          </span>

          <h1>
            Manage Your
            <span> Travel Business </span>
            With Confidence.
          </h1>

          <p>
            Your all-in-one management portal to manage bookings,
            vehicles, services and your travel website.
          </p>

          {/* TRAVEL GRAPHIC */}
          <div className="travel-graphic">

            <div className="travel-graphic-sun" />

            <div className="travel-route-line" />

            <div className="travel-route-point point-start">
              <MapPin size={20} />
            </div>

            <div className="travel-route-point point-end">
              <Navigation size={20} />
            </div>

            <div className="travel-plane">
              <Plane size={36} />
            </div>

            <div className="travel-graphic-bottom">

              <div className="travel-graphic-car">
                <CarFront size={48} />
              </div>

              <div className="travel-graphic-road" />

            </div>

            <div className="travel-floating-card">

              <div className="travel-floating-icon">
                <Route size={19} />
              </div>

              <div>
                <strong>Every Journey</strong>
                <span>Managed in one place</span>
              </div>

            </div>

          </div>

          {/* FEATURES */}
          <div className="travel-login-features">

            <div>
              <ShieldCheck size={17} />
              <span>Secure Access</span>
            </div>

            <div>
              <CarFront size={17} />
              <span>Easy Management</span>
            </div>

            <div>
              <Route size={17} />
              <span>Smart Operations</span>
            </div>

          </div>

        </div>

        <div className="travel-left-footer">
          <span>© {new Date().getFullYear()} {companyName}</span>
          <span>Made for better journeys.</span>
        </div>

      </section>

      {/* RIGHT LOGIN SECTION */}
      <section className="travel-login-right">

        <div className="travel-login-form-container">

          <div className="travel-form-top">
            <span className="travel-form-badge">
              <LockKeyhole size={14} />
              ADMINISTRATOR ACCESS
            </span>
          </div>

          <div className="travel-form-heading">
            <h2>Welcome Back!</h2>

            <p>
              Please enter your account details to access
              your admin dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            {/* EMAIL */}
            <div className="travel-form-field">

              <label htmlFor="admin-email">
                Email Address
              </label>

              <div className="travel-form-input">

                <Mail size={19} />

                <input
                  id="admin-email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  required
                />

              </div>

            </div>

            {/* PASSWORD */}
            <div className="travel-form-field">

              <label htmlFor="admin-password">
                Password
              </label>

              <div className="travel-form-input">

                <LockKeyhole size={19} />

                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="travel-password-toggle"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

            </div>

            {/* ERROR */}
            {error && (
              <div className="travel-login-error" role="alert">
                <ShieldCheck size={17} />
                <span>{error}</span>
              </div>
            )}

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              className="travel-login-submit"
              disabled={loading}
            >
              <span>
                {loading
                  ? "Signing In..."
                  : "Sign In to Dashboard"}
              </span>

              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          {/* SECURITY */}
          <div className="travel-login-secure">

            <ShieldCheck size={18} />

            <div>
              <strong>Secure Login</strong>
              <span>Authorized administrators only</span>
            </div>

          </div>

          <div className="travel-login-bottom">
            <span>
              Need access? Contact your system administrator.
            </span>
          </div>

        </div>

        <div className="travel-right-footer">
          © {new Date().getFullYear()} {companyName}. All Rights Reserved.
        </div>

      </section>

    </main>
  );
}
