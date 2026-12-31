
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config";
import BannerManagement from "./BannerManagement";
import AboutManagement from "./AboutManagement";
import ServicesManagement from "./ServicesManagement";
import TaxisManagement from "./TaxisManagement";
import TestimonialsManagement from "./TestimonialsManagement";
import ContactManagement from "./ContactManagement";
import GalleryManagement from "./GalleryManagement";
import EnquiriesManagement from "./EnquiriesManagement";
import ReportsManagement from "./ReportsManagement";
import RoutesManagement from "./RoutesManagement";

import {
  LayoutDashboard,
  Home,
  Info,
  BriefcaseBusiness,
  CalendarDays,
  Users,
  CarFront,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  Clock,
  CheckCircle,
  Menu,
  X,
  Phone,
  Mail, // 👈 YAHAN ADD KARO
  RefreshCw,
  ExternalLink,
  MapPin,
  ArrowUpRight,
  ShieldCheck,
  Images,
  Route,
} from "lucide-react";

import "./Admin.css";

// const API_URL = "http://localhost:5000";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard, group: "MAIN" },
  { label: "Banner", icon: Home, group: "WEBSITE MANAGEMENT" },
  { label: "About Us", icon: Info, group: "WEBSITE MANAGEMENT" },
  { label: "Our Services", icon: BriefcaseBusiness, group: "WEBSITE MANAGEMENT" },
  { label: "Our Taxis", icon: CarFront, group: "WEBSITE MANAGEMENT" },
  { label: "Gallery", icon: Images, group: "WEBSITE MANAGEMENT" },
  { label: "Our Routes", icon: Route, group: "WEBSITE MANAGEMENT" },
  { label: "Testimonials", icon: Users, group: "WEBSITE MANAGEMENT" },
  { label: "Contact Us", icon: Phone, group: "WEBSITE MANAGEMENT" },

  { label: "Bookings", icon: CalendarDays, group: "BUSINESS MANAGEMENT" },
  { label: "Enquiries", icon: Mail, group: "BUSINESS MANAGEMENT" },
  // { label: "Customers", icon: Users, group: "BUSINESS MANAGEMENT" },
  { label: "Reports", icon: ChartNoAxesCombined, group: "BUSINESS MANAGEMENT" },
  // { label: "Settings", icon: Settings, group: "BUSINESS MANAGEMENT" },
];

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("Dashboard");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const [company, setCompany] = useState({
    company_name: "Harshu Tour and Travels",
    logo: "",
    phone1: "",
    phone2: "",
    email: "",
    address: "",
  });

  const token = sessionStorage.getItem("adminToken");

  const getLogoUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    if (path.startsWith("/uploads/")) return `${API_URL}${path}`;
    return path;
  };

  // Fetch company details
  useEffect(() => {
    async function fetchCompany() {
      try {
        const response = await fetch(`${API_URL}/api/contact`);
        const data = await response.json();

        if (response.ok && data.success && data.contact) {
          setCompany((previous) => ({
            ...previous,
            ...data.contact,
          }));
        }
      } catch (error) {
        console.error("Company details loading error:", error);
      }
    }

    fetchCompany();
  }, []);

  // Fetch bookings
  useEffect(() => {
    if (!token) {
      navigate("/admin/login", { replace: true });
      return;
    }

    let cancelled = false;

    async function loadBookings() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/api/admin/bookings`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem("adminToken");
          navigate("/admin/login", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Unable to load bookings.");
        }

        if (!cancelled) {
          setBookings(
            Array.isArray(data.bookings) ? data.bookings : []
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to connect to the backend.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBookings();

    return () => {
      cancelled = true;
    };
  }, [navigate, token]);

  // Logout
  const logout = () => {
    sessionStorage.removeItem("adminToken");
    navigate("/admin/login", { replace: true });
  };

  // Refresh bookings
  const refreshBookings = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/admin/bookings`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("adminToken");
        navigate("/admin/login", { replace: true });
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to refresh bookings.");
      }

      setBookings(
        Array.isArray(data.bookings) ? data.bookings : []
      );
    } catch (err) {
      setError(err.message || "Could not refresh bookings.");
    } finally {
      setLoading(false);
    }
  };



  // UPDATE BOOKING STATUS
  const updateBookingStatus = async (bookingId, status) => {
    try {
      const response = await fetch(
        `${API_URL}/api/admin/bookings/${bookingId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Status update failed.");
      }

      await refreshBookings();
    } catch (error) {
      alert(error.message || "Could not update booking status.");
    }
  };


  const countStatus = (status) =>
    bookings.filter(
      (booking) =>
        String(booking.status || "").toLowerCase() === status
    ).length;

  const pending = countStatus("pending");
  const confirmed = countStatus("confirmed");
  const completed = countStatus("completed");

  const stats = [
    {
      label: "Total Bookings",
      value: bookings.length,
      icon: CalendarDays,
      className: "stat-purple",
      note: "All booking records",
    },
    {
      label: "Pending Bookings",
      value: pending,
      icon: Clock,
      className: "stat-orange",
      note: "Awaiting confirmation",
    },
    {
      label: "Confirmed Rides",
      value: confirmed,
      icon: CheckCircle,
      className: "stat-green",
      note: "Successfully confirmed",
    },
    {
      label: "Completed Rides",
      value: completed,
      icon: CarFront,
      className: "stat-blue",
      note: "Successfully completed",
    },
  ];

  const openPage = (page) => {
    setActivePage(page);
    setMenuOpen(false);
  };

  const companyName =
    company.company_name || "Harshu Tour and Travels";

  const groups = ["MAIN", "WEBSITE MANAGEMENT", "BUSINESS MANAGEMENT"];

  return (
    <div className="rentgo-admin">

      {/* SIDEBAR */}
      <aside className={`rentgo-sidebar ${menuOpen ? "sidebar-open" : ""}`}>

        <div className="rentgo-sidebar-brand">
          <div className="rentgo-brand-logo">
            {company.logo ? (
              <img
                src={getLogoUrl(company.logo)}
                alt={companyName}
                className="rentgo-company-logo"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <CarFront size={25} />
            )}
          </div>

          <div className="rentgo-brand-info">
            <strong>{companyName}</strong>
            <span>TRAVEL ADMIN PANEL</span>
          </div>

          <button
            type="button"
            className="rentgo-mobile-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="rentgo-sidebar-content">
          {groups.map((group) => {
            const items = navigation.filter(
              (item) => item.group === group
            );

            return (
              <div className="rentgo-nav-group" key={group}>
                <p className="rentgo-nav-heading">{group}</p>

                <nav className="rentgo-nav">
                  {items.map(({ label, icon: Icon }) => (
                    <button
                      type="button"
                      key={label}
                      className={`rentgo-nav-item ${
                        activePage === label ? "active" : ""
                      }`}
                      onClick={() => openPage(label)}
                    >
                      <Icon size={19} strokeWidth={1.9} />
                      <span>{label}</span>

                      {activePage === label && (
                        <span className="rentgo-active-indicator" />
                      )}
                    </button>
                  ))}
                </nav>
              </div>
            );
          })}
        </div>

        <div className="rentgo-sidebar-bottom">
          <div className="rentgo-admin-profile">
            <div className="rentgo-avatar">A</div>

            <div className="rentgo-profile-info">
              <strong>Administrator</strong>
              <span><ShieldCheck size={12} /> Authorized Admin</span>
            </div>
          </div>

          <button
            type="button"
            className="rentgo-logout"
            onClick={logout}
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MOBILE OVERLAY */}
      {menuOpen && (
        <button
          type="button"
          className="rentgo-sidebar-overlay"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}

      {/* MAIN CONTENT */}
      <main className="rentgo-main">

        {/* TOPBAR */}
        <header className="rentgo-topbar">
          <button
            type="button"
            className="rentgo-menu-toggle"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={23} />
          </button>

          <div className="rentgo-topbar-title">
            <span className="rentgo-breadcrumb">
              Admin Panel <span>/</span> {activePage}
            </span>
            <h1>{activePage}</h1>
            <p>
              Manage {companyName} website and travel business from one place.
            </p>
          </div>

          <div className="rentgo-topbar-right">
            <span className="rentgo-live-dot" />
            <span>Admin Portal</span>
          </div>
        </header>

        {/* DASHBOARD */}
        {activePage === "Dashboard" && (
          <div className="rentgo-content">

            <div className="rentgo-welcome-banner">
              <div>
                <span className="rentgo-welcome-label">
                  WELCOME BACK, ADMINISTRATOR
                </span>
                <h2>Dashboard Overview</h2>
                <p>
                  Here's what's happening with your travel business today.
                </p>
              </div>

              <div className="rentgo-welcome-icon">
                <CarFront size={65} strokeWidth={1.2} />
              </div>
            </div>

            <div className="rentgo-section-title">
              <div>
                <h2>Business Statistics</h2>
                <p>Overview of your booking performance</p>
              </div>

              <button
                type="button"
                className="rentgo-secondary-button"
                onClick={refreshBookings}
                disabled={loading}
              >
                <RefreshCw
                  size={15}
                  className={loading ? "rentgo-spin" : ""}
                />
                {loading ? "Loading..." : "Refresh Data"}
              </button>
            </div>

            {error && (
              <div className="rentgo-error" role="alert">
                {error}
              </div>
            )}

            {/* STATISTICS */}
            <div className="rentgo-stats-grid">
              {stats.map(({ label, value, icon: Icon, className, note }) => (
                <article className="rentgo-stat-card" key={label}>
                  <div className="rentgo-stat-top">
                    <div className={`rentgo-stat-icon ${className}`}>
                      <Icon size={22} />
                    </div>
                    <ArrowUpRight size={17} className="rentgo-stat-arrow" />
                  </div>

                  <p>{label}</p>
                  <h3>{loading ? "…" : value}</h3>
                  <span>{note}</span>
                </article>
              ))}
            </div>

            {/* RECENT BOOKINGS */}
            <section className="rentgo-panel">
              <div className="rentgo-panel-heading">
                <div>
                  <h2>Recent Cab Bookings</h2>
                  <p>Latest travel booking requests</p>
                </div>

                <button
                  type="button"
                  className="rentgo-secondary-button"
                  onClick={() => openPage("Bookings")}
                >
                  View All <ArrowUpRight size={15} />
                </button>
              </div>

              {loading ? (
                <p className="rentgo-table-message">
                  Loading bookings...
                </p>
              ) : (
                <BookingTable
  bookings={bookings.slice(0, 5)}
  updateBookingStatus={updateBookingStatus}
/>
              )}
            </section>

            {/* QUICK ACCESS */}
            <section className="rentgo-panel rentgo-quick-panel">
              <div className="rentgo-panel-heading">
                <div>
                  <h2>Quick Access</h2>
                  <p>Manage your company website sections</p>
                </div>
              </div>

              <div className="rentgo-quick-grid">
                {[
                  { name: "Banner", icon: Home },
                  { name: "About Us", icon: Info },
                  { name: "Our Services", icon: BriefcaseBusiness },
                  { name: "Our Taxis", icon: CarFront },
                  { name: "Contact Us", icon: Phone },
                  { name: "Bookings", icon: CalendarDays },
                ].map(({ name, icon: Icon }) => (
                  <button
                    type="button"
                    className="rentgo-quick-link"
                    key={name}
                    onClick={() => openPage(name)}
                  >
                    <span className="rentgo-quick-icon">
                      <Icon size={20} />
                    </span>
                    <span>{name}</span>
                    <ExternalLink size={15} />
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* MANAGEMENT SECTIONS */}
        {activePage === "Banner" && <BannerManagement />}
        {activePage === "About Us" && <AboutManagement />}
        {activePage === "Our Services" && <ServicesManagement />}
        {activePage === "Our Taxis" && <TaxisManagement />}
        {activePage === "Testimonials" && <TestimonialsManagement />}
        {activePage === "Our Routes" && <RoutesManagement />}
        {activePage === "Contact Us" && <ContactManagement />}
        {activePage === "Gallery" && <GalleryManagement />}
        {activePage === "Enquiries" && <EnquiriesManagement />}
        {activePage === "Reports" && <ReportsManagement />}

        {/* ALL BOOKINGS */}
        {activePage === "Bookings" && (
          <div className="rentgo-content">
            {error && (
              <div className="rentgo-error" role="alert">
                {error}
              </div>
            )}

            <section className="rentgo-panel">
              <div className="rentgo-panel-heading">
                <div>
                  <h2>All Cab Bookings</h2>
                  <p>Booking records received from your website</p>
                </div>

                <button
                  type="button"
                  className="rentgo-secondary-button"
                  onClick={refreshBookings}
                  disabled={loading}
                >
                  <RefreshCw
                    size={15}
                    className={loading ? "rentgo-spin" : ""}
                  />
                  {loading ? "Loading..." : "Refresh"}
                </button>
              </div>

              {loading ? (
                <p className="rentgo-table-message">
                  Loading bookings...
                </p>
              ) : (
               <BookingTable
  bookings={bookings}
  updateBookingStatus={updateBookingStatus}
/>
              )}
            </section>
          </div>
        )}

        {/* OTHER SECTIONS */}
        {![
          "Dashboard",
          "Bookings",
          "Banner",
          "About Us",
          "Our Services",
          "Our Taxis",
          "Testimonials",
          "Contact Us",
        ].includes(activePage) && (
          <div className="rentgo-content">
            <section className="rentgo-panel rentgo-coming-soon">
              <div className="rentgo-coming-icon">
                {activePage === "Customers" ? (
                  <Users size={30} />
                ) : activePage === "Reports" ? (
                  <ChartNoAxesCombined size={30} />
                ) : (
                  <Settings size={30} />
                )}
              </div>

              <h2>{activePage}</h2>

              <p>
                Manage your {companyName} travel business information
                and activities from this section.
              </p>

              <span className="rentgo-feature-note">
                Management features can be configured here.
              </span>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

// BOOKING TABLE
function BookingTable({ bookings, updateBookingStatus }) {
  if (!bookings.length) {
    return (
      <div className="rentgo-table-message">
        No booking records found yet.
      </div>
    );
  }

  return (
    <div className="rentgo-table-wrap">
      <table className="rentgo-table">
       <thead>
  <tr>
    <th>Booking ID</th>
    <th>Customer Name</th>
    <th>Phone</th>
    <th>Pickup Location</th>
    <th>Drop Location</th>
    <th>Pickup Date</th>
    {/* <th>Vehicle</th> */}
    <th>Status</th>
  </tr>
</thead>

       <tbody>
  {bookings.map((booking) => (
    <tr key={booking.id}>
      {/* Booking ID */}
      <td>
        <strong className="rentgo-booking-id">
          #{booking.id}
        </strong>
      </td>

      {/* Customer Name */}
      <td>{booking.customer_name || "—"}</td>

      {/* Phone Number */}
      <td>
        {booking.phone ? (
          <a href={`tel:${booking.phone}`}>
            {booking.phone}
          </a>
        ) : (
          "—"
        )}
      </td>

      {/* Pickup Location */}
      <td>
        <span className="rentgo-location-cell">
          <MapPin size={14} />
          {booking.pickup_location || "—"}
        </span>
      </td>

      {/* Drop Location */}
      <td>{booking.drop_location || "—"}</td>

      {/* Pickup Date */}
      <td>
        {booking.pickup_datetime
          ? new Date(booking.pickup_datetime).toLocaleString("en-IN")
          : "—"}
      </td>

      {/* Vehicle */}
      {/* <td>{booking.vehicle_type || "—"}</td> */}

      {/* Status */}
    
<td>
  <select
   className="rentgo-booking-status-select"
    value={booking.status || "Pending"}
    onChange={(e) =>
      updateBookingStatus(booking.id, e.target.value)
    }
  >
    <option value="Pending">Pending</option>
    <option value="Confirmed">Confirmed</option>
    <option value="Completed">Completed</option>
    <option value="Cancelled">Cancelled</option>
  </select>
</td>

    </tr>
  ))}
</tbody>
      </table>
    </div>
  );
}
