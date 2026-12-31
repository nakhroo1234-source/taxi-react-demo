
import { useEffect, useState } from "react";
import { API_URL } from "../config";
import {
  CalendarDays,
  Clock,
  CheckCircle,
  CarFront,
  Mail,
  RefreshCw,
} from "lucide-react";

export default function ReportsManagement() {
  const [bookings, setBookings] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("adminToken");

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [bookingResponse, enquiryResponse] = await Promise.all([
        fetch(`${API_URL}/api/admin/bookings`, { headers }),
        fetch(`${API_URL}/api/admin/enquiries`, { headers }),
      ]);

      const bookingData = await bookingResponse.json();
      const enquiryData = await enquiryResponse.json();

      if (!bookingResponse.ok) {
        throw new Error(bookingData.message || "Unable to load bookings.");
      }

      if (!enquiryResponse.ok) {
        throw new Error(enquiryData.message || "Unable to load enquiries.");
      }

      setBookings(
        Array.isArray(bookingData.bookings) ? bookingData.bookings : []
      );

      setEnquiries(
        Array.isArray(enquiryData.enquiries) ? enquiryData.enquiries : []
      );
    } catch (err) {
      setError(err.message || "Could not load reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const countStatus = (status) =>
    bookings.filter(
      (booking) =>
        String(booking.status || "").toLowerCase() === status
    ).length;

  const stats = [
    {
      title: "Total Bookings",
      value: bookings.length,
      icon: CalendarDays,
      color: "stat-purple",
    },
    {
      title: "Pending Bookings",
      value: countStatus("pending"),
      icon: Clock,
      color: "stat-orange",
    },
    {
      title: "Confirmed Rides",
      value: countStatus("confirmed"),
      icon: CheckCircle,
      color: "stat-green",
    },
    {
      title: "Completed Rides",
      value: countStatus("completed"),
      icon: CarFront,
      color: "stat-blue",
    },
    {
      title: "Total Enquiries",
      value: enquiries.length,
      icon: Mail,
      color: "stat-purple",
    },
  ];

  return (
    <div className="rentgo-content">

      <div className="rentgo-section-title">
        <div>
          <h2>Business Reports</h2>
          <p>Overview of bookings and customer enquiries</p>
        </div>

        <button
          type="button"
          className="rentgo-secondary-button"
          onClick={fetchReports}
          disabled={loading}
        >
          <RefreshCw size={15} />
          {loading ? "Loading..." : "Refresh Reports"}
        </button>
      </div>

      {error && (
        <div className="rentgo-error" role="alert">
          {error}
        </div>
      )}

      <div className="rentgo-stats-grid">
        {stats.map(({ title, value, icon: Icon, color }) => (
          <article className="rentgo-stat-card" key={title}>
            <div className="rentgo-stat-top">
              <div className={`rentgo-stat-icon ${color}`}>
                <Icon size={22} />
              </div>
            </div>

            <p>{title}</p>
            <h3>{loading ? "..." : value}</h3>
          </article>
        ))}
      </div>

      <section className="rentgo-panel">
        <div className="rentgo-panel-heading">
          <div>
            <h2>Recent Bookings</h2>
            <p>Latest customer booking records</p>
          </div>
        </div>

        {loading ? (
          <p className="rentgo-table-message">Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <p className="rentgo-table-message">No bookings found.</p>
        ) : (
          <div className="rentgo-table-wrap">
            <table className="rentgo-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Pickup</th>
                  <th>Drop</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {bookings.slice(0, 10).map((booking) => (
                  <tr key={booking.id}>
                    <td>#{booking.id}</td>
                    <td>{booking.customer_name || "—"}</td>
                    <td>{booking.phone || "—"}</td>
                    <td>{booking.pickup_location || "—"}</td>
                    <td>{booking.drop_location || "—"}</td>
                    <td>{booking.status || "Pending"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rentgo-panel">
        <div className="rentgo-panel-heading">
          <div>
            <h2>Recent Enquiries</h2>
            <p>Latest customer enquiries</p>
          </div>
        </div>

        {loading ? (
          <p className="rentgo-table-message">Loading enquiries...</p>
        ) : enquiries.length === 0 ? (
          <p className="rentgo-table-message">No enquiries found.</p>
        ) : (
          <div className="rentgo-table-wrap">
            <table className="rentgo-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Message</th>
                </tr>
              </thead>

              <tbody>
                {enquiries.slice(0, 10).map((enquiry) => (
                  <tr key={enquiry.id}>
                    <td>#{enquiry.id}</td>
                    <td>{enquiry.name}</td>
                    <td>{enquiry.phone}</td>
                    <td>{enquiry.email}</td>
                    <td>{enquiry.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  );
}
