
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { API_URL } from "../config";
import "./ServiceDetailsPage.css";

// const API_URL = "http://localhost:5000";

export default function ServiceDetailsPage() {
  const { id } = useParams();

  const [services, setServices] = useState([]);
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const [servicesResponse, contactResponse] = await Promise.all([
          fetch(`${API_URL}/api/services`),
          fetch(`${API_URL}/api/contact`).catch(() => null),
        ]);

        if (!servicesResponse.ok) {
          throw new Error("Unable to load services.");
        }

        const servicesData = await servicesResponse.json();

        if (!servicesData.success || !Array.isArray(servicesData.services)) {
          throw new Error("Services data is unavailable.");
        }

        let contactData = null;

        if (contactResponse?.ok) {
          contactData = await contactResponse.json();
        }

        if (!cancelled) {
          setServices(servicesData.services);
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

  const service = services.find(
    (item) => String(item.id) === String(id)
  );

  const getImageUrl = (path) => {
    if (!path) return "/images/service-single-image.jpg";
    if (path.startsWith("http")) return path;
    if (path.startsWith("/uploads/")) return `${API_URL}${path}`;
    return path;
  };

  const phone = contact?.phone1 || contact?.phone2 || "";
  const phoneNumber = phone.replace(/\D/g, "");
  const callNumber = phoneNumber.length === 10
    ? `+91${phoneNumber}`
    : phoneNumber ? `+${phoneNumber}` : "";

  if (loading) {
    return (
      <main className="service-details-page">
        <div className="service-details-loading">
          <div className="service-loader"></div>
          <p>Preparing your service details...</p>
        </div>
      </main>
    );
  }

  if (error || !service) {
    return (
      <main className="service-details-page">
        <div className="service-not-found">
          <span>!</span>
          <h2>{error ? "Unable to load service" : "Service Not Found"}</h2>
          <p>{error || "The service you are looking for does not exist."}</p>
          <Link to="/services" className="service-back-btn">
            Explore All Services <span>↗</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="service-details-page">

      {/* PREMIUM HERO */}
      <section className="sd-hero">
        <div className="sd-hero-bg"></div>

        <div className="container sd-hero-container">
          <div className="sd-hero-content">

            <div className="sd-eyebrow">
              <span className="sd-eyebrow-line"></span>
              HARSHU TOUR AND TRAVELS
            </div>

            <h1>{service.title}</h1>

            <p>
              Discover comfortable journeys, dependable travel
              services and a better way to reach your destination.
            </p>

            <div className="sd-breadcrumb">
              <Link to="/">Home</Link>
              <span>/</span>
              <Link to="/services">Our Services</Link>
              <span>/</span>
              <strong>{service.title}</strong>
            </div>

          </div>

          <div className="sd-hero-decoration">
            <span>H</span>
            <small>TRAVEL WITH COMFORT</small>
          </div>
        </div>
      </section>

      {/* MAIN DETAILS */}
      <section className="sd-main-section">
        <div className="container">
          <div className="row g-4">

            {/* SIDEBAR */}
            <div className="col-lg-4">
              <aside className="sd-sidebar">

                <div className="sd-sidebar-card">
                  <div className="sd-sidebar-title">
                    <span>DISCOVER MORE</span>
                    <h3>Our Services</h3>
                    <div className="sd-title-underline"></div>
                  </div>

                  <ul className="sd-service-list">
                    {services.map((item) => (
                      <li key={item.id}>
                        <Link
                          to={`/services/${item.id}`}
                          className={
                            String(item.id) === String(id) ? "active" : ""
                          }
                        >
                          <span className="sd-list-icon">✦</span>
                          <span>{item.title}</span>
                          <span className="sd-list-arrow">↗</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* PREMIUM CONTACT CARD */}
                <div className="sd-contact-card">
                  <div className="sd-contact-pattern"></div>

                  <div className="sd-contact-icon">☎</div>

                  <span className="sd-contact-label">
                    WE ARE HERE FOR YOU
                  </span>

                  <h3>Let's Plan Your Next Journey!</h3>

                  <p>
                    Need assistance? Get in touch with our team
                    for your travel requirements.
                  </p>

                  {callNumber ? (
                    <a href={`tel:${callNumber}`} className="sd-call-btn">
                      <span>☎</span> Call Now
                      <span className="sd-btn-arrow">↗</span>
                    </a>
                  ) : (
                    <Link to="/contact" className="sd-call-btn">
                      Contact Us <span className="sd-btn-arrow">↗</span>
                    </Link>
                  )}

                  <div className="sd-contact-footer">
                    <span></span>
                    Available for travel enquiries
                  </div>
                </div>

              </aside>
            </div>

            {/* CONTENT */}
            <div className="col-lg-8">
              <div className="sd-content">

                {/* IMAGE */}
                <div className="sd-image-wrap">
                  <img
                    src={getImageUrl(service.image)}
                    alt={service.title}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src =
                        "/images/service-single-image.jpg";
                    }}
                  />

                  <div className="sd-image-overlay"></div>

                  <div className="sd-image-caption">
                    <span>✦</span>
                    HARSHU TOUR AND TRAVELS
                  </div>
                </div>

                {/* DESCRIPTION */}
                <div className="sd-content-body">

                  <div className="sd-section-label">
                    <span></span>
                    EXPERIENCE THE DIFFERENCE
                  </div>

                  <h2>{service.title}</h2>

                  <div className="sd-heading-line"></div>

                  <p className="sd-description">
                    {service.description ||
                      `Discover our ${service.title} service, designed to make your journey convenient and comfortable.`}
                  </p>

                  {/* BENEFITS */}
                  <div className="sd-benefits">
                    <div className="sd-benefit-item">
                      <div className="sd-benefit-icon">✓</div>
                      <div>
                        <h4>Reliable Travel</h4>
                        <p>Dependable service for your journey.</p>
                      </div>
                    </div>

                    <div className="sd-benefit-item">
                      <div className="sd-benefit-icon">✓</div>
                      <div>
                        <h4>Comfort First</h4>
                        <p>Enjoy a convenient travel experience.</p>
                      </div>
                    </div>

                    <div className="sd-benefit-item">
                      <div className="sd-benefit-icon">✓</div>
                      <div>
                        <h4>Easy Enquiry</h4>
                        <p>Get in touch for your travel needs.</p>
                      </div>
                    </div>

                    <div className="sd-benefit-item">
                      <div className="sd-benefit-icon">✓</div>
                      <div>
                        <h4>Helpful Support</h4>
                        <p>Assistance for your travel enquiries.</p>
                      </div>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="sd-bottom-cta">
                    <div>
                      <span>READY FOR YOUR NEXT RIDE?</span>
                      <h3>Let's make your journey comfortable.</h3>
                    </div>

                    <div className="sd-cta-actions">
                      {callNumber && (
                        <a href={`tel:${callNumber}`} className="sd-cta-call">
                          Call Now ↗
                        </a>
                      )}

                      <Link to="/contact" className="sd-cta-contact">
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
