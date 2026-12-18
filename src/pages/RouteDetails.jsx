
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  MapPin,
  Phone,
  ArrowUpRight,
} from "lucide-react";
import "./RouteDetails.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

export default function RouteDetails() {
  const { slug } = useParams();

  const [routes, setRoutes] = useState([]);
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const [routesResponse, contactResponse] = await Promise.all([
          fetch(`${API_URL}/api/routes`),
          fetch(`${API_URL}/api/contact`).catch(() => null),
        ]);

        if (!routesResponse.ok) {
          throw new Error("Unable to load routes.");
        }

        const routesData = await routesResponse.json();

        if (!routesData.success || !Array.isArray(routesData.routes)) {
          throw new Error("Routes data is unavailable.");
        }

        let contactData = null;

        if (contactResponse?.ok) {
          contactData = await contactResponse.json();
        }

        if (!cancelled) {
          setRoutes(routesData.routes);
          setContact(contactData?.contact || null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  const route = routes.find(
    (item) => String(item.slug) === String(slug)
  );

  const getImageUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    if (path.startsWith("/uploads/")) return `${API_URL}${path}`;
    return path;
  };

  const phone = contact?.phone1 || contact?.phone2 || "";
  const phoneNumber = phone.replace(/\D/g, "");

  const callNumber = phoneNumber.length === 10
    ? `+91${phoneNumber}`
    : phoneNumber
      ? `+${phoneNumber}`
      : "";

  if (loading) {
    return (
      <main className="route-details-page">
        <div className="route-details-loading">
          <div className="route-loader"></div>
          <p>Preparing your route details...</p>
        </div>
      </main>
    );
  }

  if (error || !route) {
    return (
      <main className="route-details-page">
        <div className="route-not-found">
          <span>!</span>
          <h2>{error ? "Unable to load route" : "Route Not Found"}</h2>
          <p>
            {error || "The route you are looking for does not exist."}
          </p>
          <Link to="/" className="route-back-btn">
            Explore Our Routes <ArrowUpRight size={17} />
          </Link>
        </div>
      </main>
    );
  }

  const otherRoutes = routes.filter(
    (item) => String(item.slug) !== String(slug)
  );

  return (
    <main className="route-details-page">

      {/* PREMIUM HERO */}
      <section className="rd-hero">
        <div className="rd-hero-bg"></div>

        <div className="container rd-hero-container">
          <div className="rd-hero-content">

            <div className="rd-eyebrow">
              <span className="rd-eyebrow-line"></span>
              HARSHU TOUR AND TRAVELS
            </div>

            <h1>{route.title}</h1>

            <p>
              Explore your destination with comfortable journeys,
              reliable travel services and a memorable experience.
            </p>

            <div className="rd-breadcrumb">
              <Link to="/">Home</Link>
              <span>/</span>
              <Link to="/#our-routes">Our Routes</Link>
              <span>/</span>
              <strong>{route.title}</strong>
            </div>

          </div>

          <div className="rd-hero-decoration">
            <span>H</span>
            <small>TRAVEL WITH COMFORT</small>
          </div>
        </div>
      </section>

      {/* MAIN DETAILS */}
      <section className="rd-main-section">
        <div className="container">
          <div className="row g-4">

            {/* SIDEBAR */}
            <div className="col-lg-4">
              <aside className="rd-sidebar">

                <div className="rd-sidebar-card">
                  <div className="rd-sidebar-title">
                    <span>DISCOVER MORE</span>
                    <h3>Other Popular Routes</h3>
                    <div className="rd-title-underline"></div>
                  </div>

                  {otherRoutes.length > 0 ? (
                    <ul className="rd-route-list">
                      {otherRoutes.map((item) => (
                        <li key={item.id}>
                          <Link to={`/routes/${item.slug}`}>
                            <span className="rd-list-icon">✦</span>
                            <span>{item.title}</span>
                            <span className="rd-list-arrow">↗</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="rd-no-routes">
                      No other routes available.
                    </p>
                  )}
                </div>

                {/* CONTACT CARD */}
                <div className="rd-contact-card">
                  <div className="rd-contact-pattern"></div>

                  <div className="rd-contact-icon">
                    <Phone size={25} />
                  </div>

                  <span className="rd-contact-label">
                    WE ARE HERE FOR YOU
                  </span>

                  <h3>Let's Plan Your Next Journey!</h3>

                  <p>
                    Need assistance? Get in touch with our team
                    for your travel requirements.
                  </p>

                  {callNumber ? (
                    <a href={`tel:${callNumber}`} className="rd-call-btn">
                      <Phone size={17} />
                      Call Now
                      <span className="rd-btn-arrow">↗</span>
                    </a>
                  ) : (
                    <Link to="/contact" className="rd-call-btn">
                      Contact Us
                      <span className="rd-btn-arrow">↗</span>
                    </Link>
                  )}

                  <div className="rd-contact-footer">
                    <span></span>
                    Available for travel enquiries
                  </div>
                </div>

              </aside>
            </div>

            {/* CONTENT */}
            <div className="col-lg-8">
              <div className="rd-content">

                {/* IMAGE */}
                {route.image_path && (
                  <div className="rd-image-wrap">
                    <img
                      src={getImageUrl(route.image_path)}
                      alt={route.title}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.style.display = "none";
                      }}
                    />

                    <div className="rd-image-overlay"></div>

                    <div className="rd-image-caption">
                      <span>✦</span>
                      HARSHU TOUR AND TRAVELS
                    </div>
                  </div>
                )}

                {/* DESCRIPTION */}
                <div className="rd-content-body">

                  <div className="rd-section-label">
                    <span></span>
                    EXPLORE YOUR DESTINATION
                  </div>

                  <h2>{route.title}</h2>

                  <div className="rd-heading-line"></div>

                  <p className="rd-description">
                    {route.description ||
                      `Discover ${route.title} with Harshu Tour and Travels. Enjoy a comfortable and convenient journey with our travel services.`}
                  </p>

                  {/* BENEFITS */}
                  <div className="rd-benefits">

                    <div className="rd-benefit-item">
                      <div className="rd-benefit-icon">✓</div>
                      <div>
                        <h4>Reliable Travel</h4>
                        <p>Dependable service for your journey.</p>
                      </div>
                    </div>

                    <div className="rd-benefit-item">
                      <div className="rd-benefit-icon">✓</div>
                      <div>
                        <h4>Comfort First</h4>
                        <p>Enjoy a convenient travel experience.</p>
                      </div>
                    </div>

                    <div className="rd-benefit-item">
                      <div className="rd-benefit-icon">✓</div>
                      <div>
                        <h4>Easy Enquiry</h4>
                        <p>Get in touch for your travel needs.</p>
                      </div>
                    </div>

                    <div className="rd-benefit-item">
                      <div className="rd-benefit-icon">✓</div>
                      <div>
                        <h4>Helpful Support</h4>
                        <p>Assistance for your travel enquiries.</p>
                      </div>
                    </div>

                  </div>

                  {/* CTA */}
                  <div className="rd-bottom-cta">
                    <div>
                      <span>READY FOR YOUR NEXT RIDE?</span>
                      <h3>Let's make your journey comfortable.</h3>
                    </div>

                    <div className="rd-cta-actions">
                      {callNumber && (
                        <a href={`tel:${callNumber}`} className="rd-cta-call">
                          Call Now ↗
                        </a>
                      )}

                      <Link to="/contact" className="rd-cta-contact">
                        Contact Us ↗
                      </Link>
                    </div>
                  </div>

                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

    </main>
  );
}
