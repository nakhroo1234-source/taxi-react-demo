
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { API_URL } from "../config";
import "./OurRoutespage.css";

// const API_URL = "http://localhost:5000";

const getImageUrl = (imagePath) => {
  if (!imagePath) return "/images/default-route.jpg";

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  return `${API_URL}/${imagePath.replace(/^\/+/, "")}`;
};

const OurRoutespage = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const response = await fetch(`${API_URL}/api/routes`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load routes");
        }

        setRoutes(Array.isArray(data.routes) ? data.routes : []);
      } catch (err) {
        console.error("Routes fetch error:", err);
        setError("Routes load nahi ho paaye. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchRoutes();
  }, []);

  return (
    <div className="routes-page">
      {/* Page Header */}
      <section className="page-header">
        <div className="container">
          <div className="page-header-box">
            <h1>Our Routes</h1>

            <div className="breadcrumb">
              <Link to="/">Home</Link>
              <span>/</span>
              <span>Our Routes</span>
            </div>
          </div>
        </div>
      </section>

      {/* Routes Section */}
      <section className="our-blog routes-list-section">
        <div className="container">
          <div className="taxi-routes-heading">
            <span className="taxi-routes-tag">Explore Our Routes</span>
            <h2>Popular Travel Routes</h2>
            <p>
              Discover our popular travel routes and enjoy a comfortable,
              safe and hassle-free journey with Harshu Tour and Travels.
            </p>
          </div>

          {loading && (
            <div className="routes-page-message">
              Loading routes...
            </div>
          )}

          {!loading && error && (
            <div className="routes-page-message routes-page-error">
              {error}
            </div>
          )}

          {!loading && !error && routes.length === 0 && (
            <div className="routes-page-empty">
              <h3>No Routes Available</h3>
              <p>Our travel routes will be available soon.</p>
            </div>
          )}

          {!loading && !error && routes.length > 0 && (
            <div className="routes-page-grid">
              {routes.map((route) => (
                <div className="routes-page-card" key={route.id}>
                  <Link
                    to={`/routes/${route.slug}`}
                    className="routes-page-image"
                  >
                    <img
                      src={getImageUrl(route.image_path)}
                      alt={route.title}
                      onError={(e) => {
                        e.currentTarget.src = "/images/default-route.jpg";
                      }}
                    />
                  </Link>

                  <div className="routes-page-content">
                    <h3>
                      <Link to={`/routes/${route.slug}`}>
                        {route.title}
                      </Link>
                    </h3>

                    <p>
                      {route.description
                        ? route.description.length > 120
                          ? `${route.description.slice(0, 120)}...`
                          : route.description
                        : "Explore this route with our comfortable travel services."}
                    </p>

                    <Link
                      to={`/routes/${route.slug}`}
                      className="routes-page-btn"
                    >
                      Read More <ArrowRight size={17} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default OurRoutespage;
