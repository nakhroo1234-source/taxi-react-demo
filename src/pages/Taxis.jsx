
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Taxis.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

export default function Taxis() {
  const [taxis, setTaxis] = useState([]);

  // DEFAULT HEADING
  const [heading, setHeading] = useState(
    "Book Safe & Comfortable Cab Anytime"
  );

  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);

  // FETCH TAXI AND CONTACT DATA
  useEffect(() => {
    async function fetchData() {
      try {
        const [taxiRes, contactRes] = await Promise.all([
          fetch(`${API_URL}/api/taxis`),
          fetch(`${API_URL}/api/contact`),
        ]);

        // TAXI DATA
        if (taxiRes.ok) {
          const taxiData = await taxiRes.json();

          if (taxiData.success) {
            setTaxis(
              Array.isArray(taxiData.taxis)
                ? taxiData.taxis
                : []
            );

            // DYNAMIC HEADING
            if (taxiData.heading) {
              setHeading(taxiData.heading);
            }
          }
        }

        // CONTACT DATA
        if (contactRes.ok) {
          const contactData = await contactRes.json();

          if (contactData.success) {
            setPhone(
              contactData.contact?.phone1 ||
              contactData.contact?.phone2 ||
              ""
            );
          }
        }
      } catch (error) {
        console.error("Unable to load taxis:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  // IMAGE URL
  const getImageUrl = (path) => {
    if (!path) return "/images/service-1-silver.jpg";

    if (path.startsWith("http")) {
      return path;
    }

    if (path.startsWith("/uploads/")) {
      return `${API_URL}${path}`;
    }

    return path;
  };

  // DYNAMIC PHONE NUMBER
  const cleanPhone = phone.replace(/\D/g, "");

  const phoneNumber =
    cleanPhone.length === 10
      ? `91${cleanPhone}`
      : cleanPhone;

  const callLink = phoneNumber
    ? `tel:+${phoneNumber}`
    : null;

  // DYNAMIC WHATSAPP LINK
  const getWhatsAppLink = (taxi) => {
    if (!phoneNumber) return "#";

    const message = `Hello, I want to book ${taxi.name}. Please share more details.`;

    return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
  };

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

  // LOADING
  if (loading) {
    return (
      <section className="taxi-section">
        <div className="container">
          <p className="taxi-loading">
            Loading taxis...
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="taxi-section">
      <div className="container">

        {/* SECTION HEADING */}
        <div className="taxi-section-header">

          <span className="taxi-section-tag">
            OUR TAXI
          </span>

          <h2>{heading}</h2>

        </div>

        {/* TAXI GRID */}
        {taxis.length > 0 ? (
          <div className="taxi-grid">

            {taxis.map((taxi) => (
              <article
                className="taxi-card"
                key={taxi.id}
              >

                {/* TAXI IMAGE */}
                <Link
                  to={`/taxis/${taxi.id}`}
                  className="taxi-card-image"
                >
                  <img
                    src={getImageUrl(taxi.image)}
                    alt={taxi.name || "Taxi"}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        "/images/service-1-silver.jpg";
                    }}
                  />
                </Link>

                {/* TAXI CONTENT */}
                <div className="taxi-card-content">

                  {/* CATEGORY */}
                  {/* {taxi.category && (
                    <span className="taxi-card-category">
                      {taxi.category}
                    </span>
                  )} */}

                  {/* TAXI NAME */}
                  <h3>
                    <Link to={`/taxis/${taxi.id}`}>
                      {taxi.name}
                    </Link>
                  </h3>

                  {/* DESCRIPTION */}
                  {/* {taxi.description && (
                    <p>{taxi.description}</p>
                  )} */}

                  {/* DYNAMIC TAXI PRICING */}
                  <div className="taxi-pricing">

                    {/* ONE WAY PRICE */}
                    {formatPrice(taxi.one_way_price) !== null && (
                      <div className="taxi-price-item">
                        <span>One Way Price</span>

                        <strong>
                          ₹{formatPrice(taxi.one_way_price)}/km
                        </strong>
                      </div>
                    )}

                    {/* ROUND TRIP PRICE */}
                    {formatPrice(taxi.round_trip_price) !== null && (
                      <div className="taxi-price-item">
                        <span>Round Trip Price</span>

                        <strong>
                          ₹{formatPrice(taxi.round_trip_price)}/km
                        </strong>
                      </div>
                    )}

                    {/* DRIVER CHARGE */}
                    {formatPrice(taxi.driver_charge) !== null && (
                      <div className="taxi-price-item">
                        <span>Driver Charge</span>

                        <strong>
                          ₹{formatPrice(taxi.driver_charge)}
                        </strong>
                      </div>
                    )}

                    {/* VEHICLE TYPE */}
                    {taxi.vehicle_type && (
                      <div className="taxi-price-item">
                        <span>Vehicle Type</span>

                        <strong>
                          {taxi.vehicle_type}
                        </strong>
                      </div>
                    )}

                    {/* SEAT CAPACITY */}
                    {taxi.seat_capacity && (
                      <div className="taxi-price-item">
                        <span>Seat Capacity</span>

                        <strong>
                          {taxi.seat_capacity}
                        </strong>
                      </div>
                    )}

                  </div>

                  {/* CALL AND WHATSAPP */}
                  <div className="taxi-card-actions">

                    {callLink && (
                      <a
                        href={callLink}
                        className="taxi-call-btn"
                      >
                        <span>☎</span>
                        Call Now
                      </a>
                    )}

                    {phoneNumber && (
                      <a
                        href={getWhatsAppLink(taxi)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="taxi-whatsapp-btn"
                      >
                        <span>◉</span>
                        WhatsApp
                      </a>
                    )}

                  </div>

                </div>
              </article>
            ))}

          </div>
        ) : (
          <div className="taxi-empty">
            <h3>Our Taxis Are Coming Soon!</h3>

            <p>
              Please visit us again soon.
            </p>
          </div>
        )}

      </div>
    </section>
  );
}
