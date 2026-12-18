
import { useEffect, useState } from "react";
import "./Services.css";
import { Link } from "react-router-dom";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

export default function Services() {
  const [services, setServices] = useState([]);
  const [heading, setHeading] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadServices() {
      try {
        const response = await fetch(`${API_URL}/api/services`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Services could not be loaded");
        }

        setServices(
          Array.isArray(data.services) ? data.services : []
        );

        setHeading(data.section_heading || "");
        setDescription(data.section_description || "");
      } catch (error) {
        console.error("Services loading error:", error);
      } finally {
        setLoading(false);
      }
    }

    loadServices();
  }, []);

  const getImageUrl = (path) => {
    if (!path) return "";

    if (path.startsWith("http")) return path;

    if (path.startsWith("/uploads/")) {
      return `${API_URL}${path}`;
    }

    return path;
  };

  if (loading) {
    return (
      <section className="taxi-services-section">
        <div className="taxi-services-container">
          <p>Loading services...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="taxi-services-section">
      <div className="taxi-services-container">

       <div className="taxi-services-heading">
 <span className="taxi-services-tag">
  TRAVEL WITH COMFORT
</span>

<h2>Our Services</h2>

<p>
  Discover reliable and affordable taxi services with Harshu Tour and Travels.
  From local city rides and outstation trips to airport transfers and
  one-way journeys, we make every trip safe, comfortable and hassle-free.
</p>
</div>

        <div className="taxi-services-grid">

          {services.length > 0 ? (
            services.map((service) => (
              <div
                className="taxi-vehicle-card"
                key={service.id}
              >
                {service.image && (
                  <div className="taxi-vehicle-image">
                    <img
                      src={getImageUrl(service.image)}
                      alt={service.title || "Taxi service"}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                )}

                <div className="taxi-vehicle-content">
                  <h3>{service.title}</h3>

                  {/* {service.description && (
                    <p>{service.description}</p>
                  )} */}

                 <Link
  to={`/services/${service.id}`}
  className="taxi-vehicle-btn"
>
  {service.button_text || "Book Now"}
</Link>
                </div>
              </div>
            ))
          ) : (
            <div className="services-empty">
              <h3>Our Services Are Coming Soon!</h3>
              <p>
                We are preparing exciting travel options for you.
                Please visit us again soon.
              </p>
            </div>
          )}

        </div>
      </div>
    </section>
  );
}
