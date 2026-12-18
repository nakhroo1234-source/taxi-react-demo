
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./ServicesPage.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [heading, setHeading] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchServices() {
      try {
        const response = await fetch(`${API_URL}/api/services`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load services");
        }

        setServices(
          Array.isArray(data.services) ? data.services : []
        );

        setHeading(data.section_heading || "Our Services");
        setDescription(data.section_description || "");
      } catch (error) {
        console.error("Unable to load services:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchServices();
  }, []);

  // Image URL
  const getImageUrl = (path) => {
    if (!path) return "/images/post-1.jpg";

    if (path.startsWith("http")) return path;

    if (path.startsWith("/uploads/")) {
      return `${API_URL}${path}`;
    }

    return path;
  };

  return (
    <main className="services-page">

      {/* PAGE HEADER */}
      <section className="page-header">
        <div className="container">
          <div className="page-header-box">

            <h1>Our Services</h1>

            <nav aria-label="Breadcrumb">
              <ol className="breadcrumb">
                <li className="breadcrumb-item">
                  <Link to="/">Home</Link>
                </li>

                <li
                  className="breadcrumb-item active"
                  aria-current="page"
                >
                  Our Services
                </li>
              </ol>
            </nav>

          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="our-blog our-services services-list-section">
        <div className="container">

          {/* SECTION HEADING */}
          <div className="row">
            <div className="col-lg-12">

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

            </div>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="services-page-message">
              <p>Loading services...</p>
            </div>
          ) : services.length === 0 ? (

            /* EMPTY SERVICES */
            <div className="services-page-empty">
              <h3>Our Services Are Coming Soon!</h3>

              <p>
                We are preparing exciting travel options for you.
                Please visit us again soon.
              </p>
            </div>

          ) : (

            /* SERVICES GRID */
            <div className="services-page-grid">

              {services.map((service, index) => (

                <article
                  className="services-page-card"
                  key={service.id ?? index}
                >

                  {/* IMAGE CLICK - DETAIL PAGE */}
                  <Link
                    to={`/services/${service.id}`}
                    className="services-page-image"
                  >
                    <img
                      src={getImageUrl(service.image)}
                      alt={service.title || "Taxi service"}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = "/images/post-1.jpg";
                      }}
                    />

                    <span className="services-image-overlay">
                      View Service →
                    </span>
                  </Link>

                  {/* CARD CONTENT */}
                  <div className="services-page-content">

                    {/* TITLE CLICK - DETAIL PAGE */}
                    <h3>
                      <Link to={`/services/${service.id}`}>
                        {service.title}
                      </Link>
                    </h3>

                    {/* DESCRIPTION */}
                    {/* {service.description && (
                      <p>{service.description}</p>
                    )} */}

                    {/* BUTTON CLICK - DETAIL PAGE */}
                    <Link
                      to={`/services/${service.id}`}
                      className="services-page-btn"
                    >
                      {service.button_text || "View Details"}
                      <span>→</span>
                    </Link>

                  </div>

                </article>

              ))}

            </div>

          )}

        </div>
      </section>

    </main>
  );
}
