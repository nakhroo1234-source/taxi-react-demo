
import { useEffect, useState } from "react";
import { API_URL } from "../config";
import { RefreshCw, Mail, Phone, User, CalendarDays } from "lucide-react";

export default function EnquiriesManagement() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("adminToken");

  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/admin/enquiries`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load enquiries.");
      }

      setEnquiries(
        Array.isArray(data.enquiries) ? data.enquiries : []
      );
    } catch (err) {
      setError(err.message || "Could not load enquiries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  return (
    <div className="rentgo-content">
      <section className="rentgo-panel">

        <div className="rentgo-panel-heading">
          <div>
            <h2>Customer Enquiries</h2>
            <p>All enquiries received from your website</p>
          </div>

          <button
            type="button"
            className="rentgo-secondary-button"
            onClick={fetchEnquiries}
            disabled={loading}
          >
            <RefreshCw size={15} />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {error && (
          <div className="rentgo-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <p className="rentgo-table-message">
            Loading enquiries...
          </p>
        ) : enquiries.length === 0 ? (
          <p className="rentgo-table-message">
            No enquiries found yet.
          </p>
        ) : (
          <div className="rentgo-table-wrap">
            <table className="rentgo-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Message</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {enquiries.map((enquiry) => (
                  <tr key={enquiry.id}>
                    <td>#{enquiry.id}</td>

                    <td>
                      <User size={14} />
                      {" "}{enquiry.name}
                    </td>

                    <td>
                      <a href={`tel:${enquiry.phone}`}>
                        <Phone size={14} />
                        {" "}{enquiry.phone}
                      </a>
                    </td>

                    <td>
                      <a href={`mailto:${enquiry.email}`}>
                        <Mail size={14} />
                        {" "}{enquiry.email}
                      </a>
                    </td>

                    <td>{enquiry.message}</td>

                    <td>
                      {enquiry.created_at
                        ? new Date(enquiry.created_at).toLocaleString("en-IN")
                        : "—"}
                    </td>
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
