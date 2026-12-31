
import { useEffect, useState } from "react";
import "./Home.css";
import WhyChooseUs from "./WhyChooseUs";
import About from "./About";
import Services from "./Services";
import Taxis from "./Taxis";
import FAQContact from "./FAQContact";
import Testimonials from "./Testimonials";
import Gallery from "./Gallery";
import { Link } from "react-router-dom";
import OurRoutes from "./OurRoutes";
import { API_URL } from "../config";

// const API_URL = "http://localhost:5000";

export default function Home() {
  const [banners, setBanners] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [bannerLoading, setBannerLoading] = useState(true);

  const [formData, setFormData] = useState({
  name: "",
  phone: "",
  pickup_location: "",
  drop_location: "",
  travel_date: "",
  travel_time: "",
  message: "",
  vehicle_type: "Sedan",
});

  useEffect(() => {
    async function loadBanners() {
      try {
        const response = await fetch(`${API_URL}/api/banners/active`);
        if (!response.ok) throw new Error("Unable to load banners");

        const data = await response.json();
        const list = Array.isArray(data.banners)
          ? data.banners
          : data.banner
          ? [data.banner]
          : [];

        setBanners(list);
      } catch (error) {
        console.error("Banner loading error:", error);
      } finally {
        setBannerLoading(false);
      }
    }

    loadBanners();
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;

    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [banners.length]);

  const nextSlide = () =>
    setActiveSlide((prev) => (prev + 1) % banners.length);

  const prevSlide = () =>
    setActiveSlide((prev) =>
      (prev - 1 + banners.length) % banners.length
    );

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  // const handleSubmit = (event) => {
  //   event.preventDefault();
  //   alert("Booking form submitted! Backend connection pending.");
  //   console.log("Booking details:", formData);
  // };


const handleSubmit = async (event) => {
  event.preventDefault();

  try {
    // Check date and time
    if (!formData.travel_date || !formData.travel_time) {
      alert("Please select travel date and pickup time.");
      return;
    }

    // Convert date and time
    const selectedDateTime = new Date(
      `${formData.travel_date}T${formData.travel_time}`
    );

    if (Number.isNaN(selectedDateTime.getTime())) {
      alert("Please select a valid date and time.");
      return;
    }

    const pickup_datetime = selectedDateTime.toISOString();

    // Send booking details to backend
    const response = await fetch(`${API_URL}/api/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customer_name: formData.name,
        phone: formData.phone,
        pickup_location: formData.pickup_location,
        drop_location: formData.drop_location,
        pickup_datetime,
        vehicle_type: formData.vehicle_type || "Sedan",
        message: formData.message || "",
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Booking failed.");
    }

    alert("Your taxi booking has been submitted successfully!");

    // Clear form after successful booking
    setFormData({
      name: "",
      phone: "",
      pickup_location: "",
      drop_location: "",
      travel_date: "",
      travel_time: "",
      message: "",
      vehicle_type: "Sedan",
    });

  } catch (error) {
    console.error("Booking error:", error);
    alert(error.message || "Something went wrong. Please try again.");
  }
};

  const banner = banners[activeSlide];

  const getBannerImage = (path) => {
    if (!path) return "/images/rentgo-hero.jpg";

    return path.startsWith("http")
      ? path
      : `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  };

  if (bannerLoading) {
    return <main className="taxi-loading">Loading your journey...</main>;
  }

  return (
    <main className="taxi-home">

      {/* HERO SECTION */}
      <section className="taxi-hero">

        <div className="taxi-hero-bg">
          <img
            key={banner?.id || activeSlide}
            src={getBannerImage(banner?.image_path)}
            alt={banner?.title || "Taxi travel service"}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/images/rentgo-hero.jpg";
            }}
          />
        </div>

        <div className="taxi-hero-overlay"></div>

        <div className="taxi-hero-container">

     

          {/* RIGHT SIDE BANNER CONTENT */}
          <div className="taxi-hero-content" key={banner?.id || activeSlide}>

            <div className="taxi-hero-tag">
              <span></span>
              {banner?.subtitle || "YOUR JOURNEY, OUR PRIORITY"}
            </div>

            <h1>
              {banner?.title ||
                "Every Journey Begins With a Comfortable Ride."}
            </h1>

            <p>
              {banner?.description ||
                "Book reliable taxis for local travel, airport transfers and outstation trips. Enjoy comfortable rides with professional drivers."}
            </p>

            <div className="taxi-hero-buttons">

  <Link to="/contact" className="taxi-main-btn">
    Contact Us <span>↗</span>
  </Link>

  <Link to="/services" className="taxi-secondary-btn">
    Explore Our Services
  </Link>

</div>

            <div className="taxi-travel-points">
              <div><span>✓</span> Local Taxi</div>
              <div><span>✓</span> Outstation Trips</div>
              <div><span>✓</span> Airport Transfers</div>
            </div>

          </div>
     {/* LEFT SIDE BOOKING FORM */}
       
<div className="taxi-booking-box" id="taxi-booking">

  <div className="taxi-booking-heading">
    <span>BOOK YOUR RIDE</span>
    <h2>Book Your Taxi</h2>
    <p>Fill in your travel details to get started.</p>
  </div>

  <form onSubmit={handleSubmit}>

    <div className="taxi-booking-form-grid">

      {/* Name */}
      <div className="taxi-booking-field">
        <label>Your Name</label>
        <input
          type="text"
          name="name"
          placeholder="Enter your name"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>

      {/* Phone */}
      <div className="taxi-booking-field">
        <label>Phone Number</label>
        <input
          type="tel"
          name="phone"
          placeholder="Enter phone number"
          value={formData.phone}
          onChange={handleChange}
          pattern="[0-9+\-\s]{10,15}"
          required
        />
      </div>

      {/* Pickup Location */}
      <div className="taxi-booking-field">
        <label>Pickup Location</label>
        <input
          type="text"
          name="pickup_location"
          placeholder="Enter pickup location"
          value={formData.pickup_location}
          onChange={handleChange}
          required
        />
      </div>

      {/* Drop Location */}
      <div className="taxi-booking-field">
        <label>Drop Location</label>
        <input
          type="text"
          name="drop_location"
          placeholder="Enter drop location"
          value={formData.drop_location}
          onChange={handleChange}
          required
        />
      </div>

      {/* Date */}
      <div className="taxi-booking-field">
        <label>Travel Date</label>
        <input
          type="date"
          name="travel_date"
          value={formData.travel_date}
          onChange={handleChange}
          min={new Date().toISOString().split("T")[0]}
          required
        />
      </div>

      {/* Time */}
      <div className="taxi-booking-field">
        <label>Pickup Time</label>
        <input
          type="time"
          name="travel_time"
          value={formData.travel_time}
          onChange={handleChange}
          required
        />
      </div>

      {/* Message Full Width */}
      <div className="taxi-booking-field taxi-booking-full">
        <label>Your Message</label>
        <textarea
          name="message"
          placeholder="Enter your message..."
          rows="4"
          value={formData.message}
          onChange={handleChange}
        />
      </div>

    </div>

    <button type="submit" className="taxi-booking-submit">
      Book Your Taxi <span>→</span>
    </button>

  </form>
</div>


        </div>

        {/* SLIDER CONTROLS */}
        {banners.length > 1 && (
          <div className="taxi-slider-controls">
            <button onClick={prevSlide} aria-label="Previous banner">
              ←
            </button>

            <div className="taxi-slider-dots">
              {banners.map((item, index) => (
                <button
                  key={item.id || index}
                  className={activeSlide === index ? "active" : ""}
                  onClick={() => setActiveSlide(index)}
                  aria-label={`Banner ${index + 1}`}
                />
              ))}
            </div>

            <button onClick={nextSlide} aria-label="Next banner">
              →
            </button>
          </div>
        )}

      </section>

      <WhyChooseUs />

      <div id="services">
        <Services />
      </div>

      <About />
      <Taxis />
         {/* DYNAMIC GALLERY */}
      <Gallery />
      <FAQContact />
      <OurRoutes/>
      <Testimonials/>

    </main>
  );
}
