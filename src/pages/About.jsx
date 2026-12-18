
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./About.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

export default function About() {
  const [about, setAbout] = useState({
    heading: "",
    description: "",
    image_path: "",
    button_text: "More About",
    button_link: "/about",
  });

  useEffect(() => {
    const fetchAbout = async () => {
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
    };

    fetchAbout();
  }, []);

  const getImageUrl = (path) => {
    if (!path) return "/images/about-us-image.jpg";
    if (path.startsWith("http")) return path;

    if (path.startsWith("/uploads/")) {
      return `${API_URL}${path}`;
    }

    return path;
  };

  return (
    <section className="about-us">
      <div className="container">
        <div className="row align-items-center">

          {/* ABOUT IMAGE */}
          <div className="col-xl-6 col-lg-6">
            <div className="about-us-image-box">
              <div className="about-us-image">
                <img
                  src={getImageUrl(about.image_path)}
                  alt="About our taxi service"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = "/images/about-us-image.jpg";
                  }}
                />
              </div>
              <div className="about-image-decoration"></div>
            </div>
          </div>

          {/* ABOUT CONTENT */}
          <div className="col-xl-6 col-lg-6">
            <div className="about-us-content">

              <span className="about-us-tag">
                <span></span> ABOUT US
              </span>

              <h2>{about.heading}</h2>

              <p className="about-us-description">
                {about.description}
              </p>

              <div className="about-us-footer">
                <Link
                  to={about.button_link || "/about"}
                  className="about-us-btn"
                >
                  {about.button_text || "More About"}
                  <span>→</span>
                </Link>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
