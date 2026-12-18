
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Footer.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

export default function Footer() {
  const [contact, setContact] = useState(null);
  const [services, setServices] = useState([]);
  const [taxis, setTaxis] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const loadFooterData = async () => {
      try {
        const [contactRes, servicesRes, taxisRes] = await Promise.all([
          fetch(`${API_URL}/api/contact`),
          fetch(`${API_URL}/api/services`),
          fetch(`${API_URL}/api/taxis`),
        ]);

        if (contactRes.ok) {
          const data = await contactRes.json();
          if (!cancelled && data.success) {
            setContact(data.contact || null);
          }
        }

        if (servicesRes.ok) {
          const data = await servicesRes.json();
          if (!cancelled) {
            setServices(
              Array.isArray(data.services) ? data.services : []
            );
          }
        }

        if (taxisRes.ok) {
          const data = await taxisRes.json();
          if (!cancelled) {
            setTaxis(
              Array.isArray(data.taxis) ? data.taxis : []
            );
          }
        }
      } catch (error) {
        console.error("Footer data loading error:", error);
      }
    };

    loadFooterData();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!contact) return null;

  const logoUrl = contact.logo
    ? contact.logo.startsWith("http")
      ? contact.logo
      : `${API_URL}${contact.logo.startsWith("/") ? "" : "/"}${contact.logo}`
    : "";

  const phones = [contact.phone1, contact.phone2].filter(Boolean);

  const socialLinks = [
    { label: "Facebook", url: contact.facebook_url },
    { label: "Instagram", url: contact.instagram_url },
    { label: "YouTube", url: contact.youtube_url },
    { label: "LinkedIn", url: contact.linkedin_url },
    { label: "X", url: contact.x_url },
  ].filter((item) => item.url?.trim());

  const navigationLinks = [
    { label: "Home", path: "/" },
    { label: "About Us", path: "/about" },
    { label: "Contact Us", path: "/contact" },
    { label: "Book a Taxi", path: "/booking" },
  ];

  return (
    <footer className="harshu-footer">

      <div className="harshu-footer-main">
        <div className="container">
          <div className="row">

            {/* DYNAMIC COMPANY DETAILS */}
            <div className="col-lg-6 col-md-12">
              <div className="harshu-footer-company">

                {logoUrl && (
                  <Link to="/" className="harshu-footer-logo">
                    <img
                      src={logoUrl}
                      alt={contact.company_name || "Company Logo"}
                    />
                  </Link>
                )}

                <div className="harshu-footer-line"></div>

                {contact.company_description && (
                  <p className="harshu-footer-description">
                    {contact.company_description}
                  </p>
                )}

                {phones.map((phone, index) => (
                  <div className="harshu-footer-info-item" key={index}>
                    <div className="harshu-footer-info-icon">☎</div>
                    <div className="harshu-footer-info-content">
                      <span>Phone Number</span>
                      <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>
                        {phone}
                      </a>
                    </div>
                  </div>
                ))}

                {contact.address && (
                  <div className="harshu-footer-info-item">
                    <div className="harshu-footer-info-icon">⌖</div>
                    <div className="harshu-footer-info-content">
                      <span>Address</span>
                      <p>{contact.address}</p>
                    </div>
                  </div>
                )}

                {contact.email && (
                  <div className="harshu-footer-info-item">
                    <div className="harshu-footer-info-icon">✉</div>
                    <div className="harshu-footer-info-content">
                      <span>Email Address</span>
                      <a href={`mailto:${contact.email}`}>
                        {contact.email}
                      </a>
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* DYNAMIC QUICK LINKS */}
            <div className="col-lg-2 col-md-4 col-6">
              <div className="harshu-footer-column">
                <h3>Quick Links</h3>
                <div className="harshu-footer-line"></div>

               <ul>
  <li>
    <Link to="/">Home</Link>
  </li>

  <li>
    <Link to="/about">About</Link>
  </li>

  <li>
    <Link to="/services">Services</Link>
  </li>

  <li>
    <Link to="/taxi">Taxi</Link>
  </li>

  <li>
    <Link to="/contact">Contact Us</Link>
  </li>
</ul>
              </div>
            </div>

            {/* DYNAMIC SERVICES AND TAXIS */}
            <div className="col-lg-2 col-md-4 col-6">
              <div className="harshu-footer-column">
                <h3>Our Services</h3>
                <div className="harshu-footer-line"></div>

                <ul>
                  {services.map((service) => (
                    <li key={service.id}>
                      <Link to={service.link || `/services/${service.id}`}>
                        {service.title}
                      </Link>
                    </li>
                  ))}
                </ul>

               
              </div>
            </div>

            {/* DYNAMIC GOOGLE MAP */}
            <div className="col-lg-2 col-md-4">
              <div className="harshu-footer-column">
                <h3>  Our Taxis</h3>
                <div className="harshu-footer-line"></div>


                    <ul>
                      {taxis.map((taxi) => (
                        <li key={taxi.id}>
                          <Link to={taxi.link || `/taxis/${taxi.id}`}>
                            {taxi.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* DYNAMIC FOOTER BOTTOM */}
      <div className="harshu-footer-bottom">
        <div className="container">
          <div className="harshu-footer-bottom-inner">

            {contact.company_name && (
              <p>
                © {new Date().getFullYear()} {contact.company_name}.
                All Rights Reserved.
              </p>
            )}

            <div className="harshu-footer-social">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                >
                  {social.label}
                </a>
              ))}
            </div>

            {/* <div className="harshu-footer-legal">
              <Link to="/privacy-policy">Privacy Policy</Link>
              <Link to="/terms">Terms &amp; Conditions</Link>
            </div> */}

          </div>
        </div>
      </div>

    </footer>
  );
}
