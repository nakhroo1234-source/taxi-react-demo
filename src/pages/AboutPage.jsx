
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./AboutPage.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

export default function AboutPage() {
  const [about, setAbout] = useState({
    heading: "",
    description: "",
    image_path: "",
    button_text: "Contact Us Now",
    button_link: "/contact",
  });

  useEffect(() => {
    async function fetchAbout() {
      try {
        const response = await fetch(`${API_URL}/api/about`);
        const data = await response.json();

        if (response.ok && data.success && data.about) {
          setAbout((previous) => ({
            ...previous,
            ...data.about,
          }));
        }
      } catch (error) {
        console.error("Unable to load About Us content:", error);
      }
    }

    fetchAbout();
  }, []);

  const getImageUrl = (path) => {
    if (!path) return "/images/about-us-image.jpg";
    if (path.startsWith("http")) return path;
    if (path.startsWith("/uploads/")) return `${API_URL}${path}`;
    return path;
  };

  return (
    <main className="about-page">

      {/* PAGE HEADER */}
      <section className="page-header">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="page-header-box">
                <h1>About Us</h1>
                <nav>
                  <ol className="breadcrumb">
                    <li className="breadcrumb-item">
                      <Link to="/">Home</Link>
                    </li>
                    <li className="breadcrumb-item active">
                      About Us
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT CONTENT */}
      <section className="about-page-content">
        <div className="container">
          <div className="row align-items-center">

            <div className="col-xl-6 col-lg-6">
              <div className="about-page-image-box">
                <img
                  src={getImageUrl(about.image_path)}
                  alt="RentGo car rental service"
                  onError={(e) => {
                    e.currentTarget.src = "/images/about-us-image.jpg";
                  }}
                />
                <div className="about-page-image-label">
                  <span>RENTGO</span>
                  <strong>Your Journey, Our Priority</strong>
                </div>
              </div>
            </div>

            <div className="col-xl-6 col-lg-6">
              <div className="about-page-text">

                <span className="about-page-tag">
                  <span></span> ABOUT US
                </span>

                <h2>{about.heading}</h2>

                <p>{about.description}</p>

                <Link
                  to={about.button_link || "/contact"}
                  className="about-page-btn"
                >
                  {about.button_text || "Contact Us Now"}
                  <span>→</span>
                </Link>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* WHY CHOOSE RENTGO */}
      <section className="about-page-why">
        <div className="container">

          <div className="about-page-why-heading">
            <span className="about-page-tag">
              <span></span> WHY RENTGO
            </span>

            <h2>Making Every Journey Better</h2>

            <p>
              We aim to make every ride simple, convenient, and
              comfortable with service that puts your travel needs first.
            </p>
          </div>

          <div className="about-page-why-grid">

            <div className="about-page-feature">
              <div className="about-page-feature-icon">✦</div>
              <h3>Comfortable Travel</h3>
              <p>
                Enjoy a pleasant journey with suitable vehicles for
                different travel requirements.
              </p>
            </div>

            <div className="about-page-feature">
              <div className="about-page-feature-icon">✓</div>
              <h3>Dependable Service</h3>
              <p>
                Plan your trips with convenient booking and reliable
                travel support.
              </p>
            </div>

            <div className="about-page-feature">
              <div className="about-page-feature-icon">↗</div>
              <h3>Easy Booking</h3>
              <p>
                Find a suitable ride for your everyday travel, airport
                transfer, or special journey.
              </p>
            </div>

          </div>
        </div>
      </section>

    </main>
  );
}
