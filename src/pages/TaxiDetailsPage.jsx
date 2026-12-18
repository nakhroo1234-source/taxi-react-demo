
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { API_URL } from "../config";
import "./TaxiDetailsPage.css";

// const API_URL = "http://localhost:5000";

export default function TaxiDetailsPage() {
  const { id } = useParams();

  const [taxis, setTaxis] = useState([]);
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadTaxiDetails() {
      try {
        const [taxisResponse, contactResponse] = await Promise.all([
          fetch(`${API_URL}/api/taxis`),
          fetch(`${API_URL}/api/contact`).catch(() => null),
        ]);

        if (!taxisResponse.ok) {
          throw new Error("Unable to load taxi details.");
        }

        const data = await taxisResponse.json();

        if (!data.success || !Array.isArray(data.taxis)) {
          throw new Error("Taxi data is unavailable.");
        }

        let contactData = null;

        if (contactResponse?.ok) {
          contactData = await contactResponse.json();
        }

        if (!cancelled) {
          setTaxis(data.taxis);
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

    loadTaxiDetails();

    return () => {
      cancelled = true;
    };
  }, []);

  const taxi = taxis.find(
    (item) => String(item.id) === String(id)
  );

  // IMAGE URL
  const getImageUrl = (path) => {
    if (!path) return "/images/service-1-silver.jpg";
    if (path.startsWith("http")) return path;
    if (path.startsWith("/uploads/")) return `${API_URL}${path}`;
    return path;
  };

  // PHONE NUMBER
  const phone = contact?.phone1 || contact?.phone2 || "";
  const phoneNumber = phone.replace(/\D/g, "");

  const whatsappNumber =
    phoneNumber.length === 10
      ? `91${phoneNumber}`
      : phoneNumber;

  // PRICE FORMAT
  const formatPrice = (price) => {
    if (
      price === null ||
      price === undefined ||
      price === ""
    ) {
      return null;
    }

    return Number(price).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });
  };

  // CHECK PRICING DETAILS
  const hasPricingDetails =
    formatPrice(taxi?.one_way_price) !== null ||
    formatPrice(taxi?.round_trip_price) !== null ||
    formatPrice(taxi?.driver_charge) !== null ||
    Boolean(taxi?.vehicle_type) ||
    Boolean(taxi?.seat_capacity);

  // LOADING
  if (loading) {
    return (
      <main className="taxi-details-page">
        <div className="taxi-details-loading">
          <span className="taxi-details-spinner"></span>
          <p>Loading taxi details...</p>
        </div>
      </main>
    );
  }

  // ERROR / NOT FOUND
  if (error || !taxi) {
    return (
      <main className="taxi-details-page">
        <div className="taxi-details-not-found">
          <span>!</span>
          <h2>
            {error ? "Unable to Load Taxi" : "Taxi Not Found"}
          </h2>
          <p>
            {error || "The taxi you are looking for could not be found."}
          </p>
          <Link to="/taxi" className="td-primary-btn">
            Back to Our Taxis
          </Link>
        </div>
      </main>
    );
  }

  const description =
    taxi.description ||
    `Explore the ${taxi.name} service from Harshu Tour and Travels for your travel needs.`;

  return (
    <main className="taxi-details-page">

      {/* HERO SECTION */}
      <section className="td-hero">
        <div className="td-hero-shape"></div>

        <div className="container">
          <div className="td-hero-content">

            <span className="td-eyebrow">
              <span></span> HARSHU TOUR AND TRAVELS
            </span>

            <h1>{taxi.name}</h1>

            <p>
              Discover comfortable, reliable and convenient travel
              with our taxi services.
            </p>

            <nav aria-label="Breadcrumb">
              <ol className="td-breadcrumb">
                <li><Link to="/">Home</Link></li>
                <li><span>/</span></li>
                <li><Link to="/taxi">Our Taxis</Link></li>
                <li><span>/</span></li>
                <li className="active">{taxi.name}</li>
              </ol>
            </nav>

          </div>

          <div className="td-hero-number">01</div>
        </div>
      </section>

      {/* MAIN DETAILS SECTION */}
      <section className="td-main-section">
        <div className="container">
          <div className="row g-4">

            {/* SIDEBAR */}
            <div className="col-lg-4">
              <aside className="td-sidebar">

                {/* ALL TAXIS */}
                <div className="td-sidebar-card">

                  <div className="td-sidebar-heading">
                    <span>EXPLORE</span>
                    <h3>Our Taxis</h3>
                  </div>

                  <ul className="td-taxi-list">
                    {taxis.map((item) => (
                      <li key={item.id}>
                        <Link
                          to={`/taxis/${item.id}`}
                          className={
                            String(item.id) === String(id)
                              ? "active"
                              : ""
                          }
                          aria-current={
                            String(item.id) === String(id)
                              ? "page"
                              : undefined
                          }
                        >
                          <span>{item.name}</span>
                          <span className="td-list-arrow">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>

                </div>

                {/* CONTACT CARD */}
                <div className="td-contact-card">

                  <div className="td-contact-icon">☎</div>

                  <span className="td-contact-tag">
                    NEED ASSISTANCE?
                  </span>

                  <h3>Let's Plan Your Journey!</h3>

                  <p>
                    Get in touch with us for booking and travel assistance.
                  </p>

                  {phoneNumber ? (
                    <a
                      href={`tel:${phoneNumber}`}
                      className="td-call-btn"
                    >
                      Call Now <span>→</span>
                    </a>
                  ) : (
                    <Link
                      to="/contact"
                      className="td-call-btn"
                    >
                      Contact Us <span>→</span>
                    </Link>
                  )}

                  {whatsappNumber && (
                    <a
                      href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                        `Hello, I want to book ${taxi.name}. Please share more details.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="td-whatsapp-btn"
                    >
                      WhatsApp Us
                    </a>
                  )}

                </div>

              </aside>
            </div>

            {/* MAIN CONTENT */}
            <div className="col-lg-8">
              <div className="td-content">

                {/* TAXI IMAGE */}
                <div className="td-image-wrap">

                  <img
                    src={getImageUrl(taxi.image)}
                    alt={taxi.name}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src =
                        "/images/service-1-silver.jpg";
                    }}
                  />

                  <div className="td-image-overlay"></div>

                  <div className="td-image-label">
                    <span>PREMIUM TRAVEL EXPERIENCE</span>
                    <h3>{taxi.name}</h3>
                  </div>

                </div>

                <div className="td-content-body">

                  {/* CATEGORY */}
                  {taxi.category && (
                    <span className="td-category">
                      {taxi.category}
                    </span>
                  )}

                  <h2>
                    Travel With Comfort &amp; Confidence
                  </h2>

                  <div className="td-gold-line"></div>

                  <p>{description}</p>

                  {/* DYNAMIC TAXI PRICING AND DETAILS */}
                  {hasPricingDetails && (
                    <div className="td-pricing-section">

                      <div className="td-pricing-heading">
                        <span>OUR TARIFF</span>
                        <h3>Taxi Pricing & Details</h3>
                      </div>

                      <div className="td-pricing-grid">

                        {/* ONE WAY */}
                        {formatPrice(taxi.one_way_price) !== null && (
                          <div className="td-price-card">
                            <span>One Way Price</span>
                            <strong>
                              ₹{formatPrice(taxi.one_way_price)}
                              <small>/km</small>
                            </strong>
                          </div>
                        )}

                        {/* ROUND TRIP */}
                        {formatPrice(taxi.round_trip_price) !== null && (
                          <div className="td-price-card">
                            <span>Round Trip Price</span>
                            <strong>
                              ₹{formatPrice(taxi.round_trip_price)}
                              <small>/km</small>
                            </strong>
                          </div>
                        )}

                        {/* DRIVER CHARGE */}
                        {formatPrice(taxi.driver_charge) !== null && (
                          <div className="td-price-card">
                            <span>Driver Charge</span>
                            <strong>
                              ₹{formatPrice(taxi.driver_charge)}
                            </strong>
                          </div>
                        )}

                        {/* VEHICLE TYPE */}
                        {taxi.vehicle_type && (
                          <div className="td-price-card">
                            <span>Vehicle Type</span>
                            <strong>
                              {taxi.vehicle_type}
                            </strong>
                          </div>
                        )}

                        {/* SEAT CAPACITY */}
                        {taxi.seat_capacity && (
                          <div className="td-price-card">
                            <span>Seat Capacity</span>
                            <strong>
                              {taxi.seat_capacity}
                            </strong>
                          </div>
                        )}

                      </div>
                    </div>
                  )}

                  {/* BENEFITS */}
                  <div className="td-benefits">

                    <div className="td-benefit-item">
                      <span className="td-benefit-icon">✓</span>
                      <div>
                        <h4>Comfortable Journey</h4>
                        <p>
                          Enjoy a comfortable travel experience.
                        </p>
                      </div>
                    </div>

                    <div className="td-benefit-item">
                      <span className="td-benefit-icon">✓</span>
                      <div>
                        <h4>Reliable Service</h4>
                        <p>
                          Convenient travel for your requirements.
                        </p>
                      </div>
                    </div>

                    <div className="td-benefit-item">
                      <span className="td-benefit-icon">✓</span>
                      <div>
                        <h4>Easy Booking</h4>
                        <p>
                          Contact us to plan your next journey.
                        </p>
                      </div>
                    </div>

                    <div className="td-benefit-item">
                      <span className="td-benefit-icon">✓</span>
                      <div>
                        <h4>Customer Support</h4>
                        <p>
                          We are here to help with your travel needs.
                        </p>
                      </div>
                    </div>

                  </div>

                  {/* BOTTOM CTA */}
                  <div className="td-bottom-cta">

                    <div>
                      <span>READY FOR YOUR NEXT TRIP?</span>
                      <h3>Book Your Taxi Today!</h3>
                    </div>

                    <Link
                      to="/contact"
                      className="td-primary-btn"
                    >
                      Book Now <span>→</span>
                    </Link>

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
