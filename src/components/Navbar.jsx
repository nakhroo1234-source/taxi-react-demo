
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";
import { API_URL } from "../config";

// const API_URL = "http://localhost:5000";

export default function Navbar() {
  const [services, setServices] = useState([]);
  const [taxis, setTaxis] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [contact, setContact] = useState(null);
  const [logo, setLogo] = useState("");

  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [taxisOpen, setTaxisOpen] = useState(false);
  const [routesOpen, setRoutesOpen] = useState(false);

  useEffect(() => {
    const loadNavbarData = async () => {
      try {
        const [
          servicesResponse,
          taxisResponse,
          routesResponse,
          contactResponse,
        ] = await Promise.all([
          fetch(`${API_URL}/api/services`),
          fetch(`${API_URL}/api/taxis`),
          fetch(`${API_URL}/api/routes`),
          fetch(`${API_URL}/api/contact`),
        ]);

        if (servicesResponse.ok) {
          const data = await servicesResponse.json();
          setServices(Array.isArray(data.services) ? data.services : []);
        }

        if (taxisResponse.ok) {
          const data = await taxisResponse.json();
          setTaxis(Array.isArray(data.taxis) ? data.taxis : []);
        }

        if (routesResponse.ok) {
          const data = await routesResponse.json();
          setRoutes(Array.isArray(data.routes) ? data.routes : []);
        }

        if (contactResponse.ok) {
          const data = await contactResponse.json();
          const company = data.contact || null;

          setContact(company);

          if (company?.logo) {
            const logoPath = company.logo;

            setLogo(
              logoPath.startsWith("http")
                ? logoPath
                : `${API_URL}${logoPath.startsWith("/") ? "" : "/"}${logoPath}`
            );
          }
        }
      } catch (error) {
        console.error("Failed to load navbar data:", error);
      }
    };

    loadNavbarData();
  }, []);

  const closeMenu = () => {
    setMenuOpen(false);
    setServicesOpen(false);
    setTaxisOpen(false);
    setRoutesOpen(false);
  };

  const phone = contact?.phone1 || contact?.phone2 || "";
  const companyName = contact?.company_name || "";

  return (
    <>
      {/* DYNAMIC TOP MOVING BAR */}
      <div className="taxi-top-marquee">
        <div className="taxi-marquee-track">
          {[1, 2].map((item) => (
            <div className="taxi-marquee-content" key={item}>
              <span>✦ HARSHU TOUR AND TRAVELS</span>
              <span>✦ SAFE & COMFORTABLE RIDES</span>
              <span>✦ LOCAL TAXI SERVICES</span>
              <span>✦ OUTSTATION TRIPS</span>
              <span>✦ AIRPORT TRANSFERS</span>
              <span>✦ CALL: {phone || "7489314789"}</span>
            </div>
          ))}
        </div>
      </div>

      {/* MAIN NAVBAR */}
      <header className="taxi-main-header">
        <nav className="taxi-navbar">
          <div className="taxi-navbar-container">

            {/* DYNAMIC COMPANY LOGO */}
            <Link
              className="taxi-navbar-brand"
              to="/"
              onClick={closeMenu}
            >
              {logo && (
                <img
                  src={logo}
                  alt={companyName}
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              )}
            </Link>

            {/* MOBILE HAMBURGER */}
            <button
              type="button"
              className={`taxi-hamburger ${menuOpen ? "active" : ""}`}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>

            {/* NAVIGATION MENU */}
            <div className={`taxi-nav-menu ${menuOpen ? "menu-open" : ""}`}>
              <ul className="taxi-nav-list">

                <li className="taxi-nav-item">
                  <Link to="/" onClick={closeMenu}>Home</Link>
                </li>

                <li className="taxi-nav-item">
                  <Link to="/about" onClick={closeMenu}>About Us</Link>
                </li>

                {/* SERVICES DROPDOWN */}
                <li
                  className={`taxi-nav-item taxi-dropdown ${
                    servicesOpen ? "dropdown-open" : ""
                  }`}
                >
                  <div className="taxi-dropdown-heading">
                    <Link to="/services" onClick={closeMenu}>
                      Our Services
                    </Link>

                    <button
                      type="button"
                      className="taxi-dropdown-toggle"
                      onClick={() => setServicesOpen(!servicesOpen)}
                      aria-label="Toggle services dropdown"
                      aria-expanded={servicesOpen}
                    >
                      <span className="taxi-chevron"></span>
                    </button>
                  </div>

                  <ul className="taxi-dropdown-menu">
                    {services.map((service) => (
                      <li key={service.id}>
                        <Link
                          to={service.link || `/services/${service.id}`}
                          onClick={closeMenu}
                        >
                          {service.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>

                {/* TAXIS DROPDOWN */}
                <li
                  className={`taxi-nav-item taxi-dropdown ${
                    taxisOpen ? "dropdown-open" : ""
                  }`}
                >
                  <div className="taxi-dropdown-heading">
                    <Link to="/taxi" onClick={closeMenu}>
                      Our Taxis
                    </Link>

                    <button
                      type="button"
                      className="taxi-dropdown-toggle"
                      onClick={() => setTaxisOpen(!taxisOpen)}
                      aria-label="Toggle taxis dropdown"
                      aria-expanded={taxisOpen}
                    >
                      <span className="taxi-chevron"></span>
                    </button>
                  </div>

                  <ul className="taxi-dropdown-menu">
                    {taxis.map((taxi) => (
                      <li key={taxi.id}>
                        <Link
                          to={taxi.link || `/taxis/${taxi.id}`}
                          onClick={closeMenu}
                        >
                          {taxi.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>

                {/* OUR ROUTES DROPDOWN */}
                <li
                  className={`taxi-nav-item taxi-dropdown ${
                    routesOpen ? "dropdown-open" : ""
                  }`}
                >
                  <div className="taxi-dropdown-heading">
                    <Link to="/our-routes" onClick={closeMenu}>
                      Our Routes
                    </Link>

                    <button
                      type="button"
                      className="taxi-dropdown-toggle"
                      onClick={() => setRoutesOpen(!routesOpen)}
                      aria-label="Toggle routes dropdown"
                      aria-expanded={routesOpen}
                    >
                      <span className="taxi-chevron"></span>
                    </button>
                  </div>

                  <ul className="taxi-dropdown-menu">
                    {routes.map((route) => (
                      <li key={route.id}>
                        <Link
                          to={`/routes/${route.slug}`}
                          onClick={closeMenu}
                        >
                          {route.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>

                <li className="taxi-nav-item">
                  <Link to="/contact" onClick={closeMenu}>
                    Contact Us
                  </Link>
                </li>

              </ul>

              {/* BOOKING BUTTON */}
              <div className="taxi-nav-booking">
                <Link
                  to="/contact"
                  className="taxi-nav-book-btn"
                  onClick={closeMenu}
                >
                  Book a Taxi
                  <span className="taxi-book-arrow">↗</span>
                </Link>
              </div>

            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
