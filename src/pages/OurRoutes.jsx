
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, ArrowRight } from "lucide-react";
import "./OurRoutes.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

const OurRoutes = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/routes`);

        if (!response.ok) {
          throw new Error("Routes load nahi ho paaye.");
        }

        const data = await response.json();

        // Backend response: { success: true, routes: [...] }
        if (data.success) {
          setRoutes(Array.isArray(data.routes) ? data.routes : []);
        } else {
          setRoutes([]);
          setError(data.message || "Routes load nahi ho paaye.");
        }
      } catch (err) {
        console.error("Routes fetch error:", err);
        setError("Routes load nahi ho paaye. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchRoutes();
  }, []);

  return (
    <section className="our-routes-section">
      <div className="container">

        {/* Section Heading */}
        <div className="routes-heading">
          <span className="routes-subtitle">
            <MapPin size={17} />
            EXPLORE OUR DESTINATIONS
          </span>

          <h2>
            Our Popular <span>Routes</span>
          </h2>

          <p>
            Explore our popular travel routes and enjoy a comfortable,
            safe and memorable journey with Harshu Tour and Travels.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="routes-message">
            Loading routes...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="routes-message">
            {error}
          </div>
        )}

        {/* No Routes */}
        {!loading && !error && routes.length === 0 && (
          <div className="routes-message">
            No routes available right now.
          </div>
        )}

        {/* Routes List */}
        {!loading && !error && routes.length > 0 && (
          <div className="routes-grid">

            {routes.map((route) => {
              const imageUrl = route.image_path
                ? route.image_path.startsWith("http")
                  ? route.image_path
                  : `${API_URL}${route.image_path}`
                : "";

              return (
                <div className="route-card" key={route.id}>

                  {/* Route Image */}
                  <div className="route-image">
                    {imageUrl && (
                      <img
                        src={imageUrl}
                        alt={route.title}
                        loading="lazy"
                      />
                    )}
                  </div>

                  {/* Route Content */}
                  <div className="route-content">
                    <h3>{route.title}</h3>

                    <p>
                      {route.description || "Explore this beautiful travel route with us."}
                    </p>

                    <Link
                      to={`/routes/${route.slug}`}
                      className="route-read-more"
                    >
                      Read More
                      <ArrowRight size={17} />
                    </Link>
                  </div>

                </div>
              );
            })}

          </div>
        )}

      </div>
    </section>
  );
};

export default OurRoutes;
