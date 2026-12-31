
import { useEffect, useState } from "react";
import { API_URL } from "../config";

export default function Booking() {
  const [taxis, setTaxis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    pickup_location: "",
    drop_location: "",
    pickup_datetime: "",
    vehicle_id: "",
    trip_type: "one_way",
    distance_km: "",
  });

  useEffect(() => {
    async function loadTaxis() {
      try {
        const response = await fetch(`${API_URL}/api/taxis`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Unable to load taxis.");
        }

        setTaxis(data.taxis || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadTaxis();
  }, []);

  const selectedTaxi = taxis.find(
    (taxi) => String(taxi.id) === String(form.vehicle_id)
  );

  const rate = selectedTaxi
    ? Number(
        form.trip_type === "one_way"
          ? selectedTaxi.one_way_price
          : selectedTaxi.round_trip_price
      ) || 0
    : 0;

  const driverCharge = Number(selectedTaxi?.driver_charge) || 0;
  const distance = Number(form.distance_km) || 0;

  const estimatedFare =
    rate * distance + driverCharge;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    alert("Booking form ready. Next step: connect it to the backend.");
  };

  return (
    <main className="container py-5">
      <h1>Book Your Taxi</h1>
      <p>Fill in your journey details below.</p>

      {loading ? (
        <p>Loading taxis...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : taxis.length === 0 ? (
        <p>No taxis available right now.</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label>Pickup Location</label>
            <input
              className="form-control"
              name="pickup_location"
              value={form.pickup_location}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label>Drop Location</label>
            <input
              className="form-control"
              name="drop_location"
              value={form.drop_location}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label>Pickup Date & Time</label>
            <input
              className="form-control"
              type="datetime-local"
              name="pickup_datetime"
              value={form.pickup_datetime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label>Select Taxi</label>
            <select
              className="form-select"
              name="vehicle_id"
              value={form.vehicle_id}
              onChange={handleChange}
              required
            >
              <option value="">Choose Taxi</option>
              {taxis.map((taxi) => (
                <option key={taxi.id} value={taxi.id}>
                  {taxi.name} - {taxi.vehicle_type}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <label>Trip Type</label>
            <select
              className="form-select"
              name="trip_type"
              value={form.trip_type}
              onChange={handleChange}
            >
              <option value="one_way">One Way</option>
              <option value="round_trip">Round Trip</option>
            </select>
          </div>

          <div className="mb-3">
            <label>Distance (KM)</label>
            <input
              className="form-control"
              type="number"
              min="1"
              name="distance_km"
              value={form.distance_km}
              onChange={handleChange}
              required
            />
          </div>

          {selectedTaxi && distance > 0 && (
            <div className="p-3 mb-3 border rounded">
              <h4>Estimated Fare</h4>
              <h2>₹{estimatedFare.toLocaleString("en-IN")}</h2>
              <p>
                Rate: ₹{rate}/km
              </p>
              <p>
                Driver Charge: ₹{driverCharge}
              </p>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
          >
            Book Now
          </button>
        </form>
      )}
    </main>
  );
}
