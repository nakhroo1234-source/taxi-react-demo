
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";

import "./ContactPage.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

const initialContact = {
  company_name: "Harshu Tour and Travels",
  company_description: "",
  phone1: "",
  phone2: "",
  email: "",
  address: "",
  google_map_url: "",
  facebook_url: "",
  instagram_url: "",
  youtube_url: "",
  linkedin_url: "",
  x_url: "",
};

export default function ContactPage() {
  const [contact, setContact] = useState(initialContact);

  const [formData, setFormData] = useState({
    fname: "",
    lname: "",
    email: "",
    phone: "",
    message: "",
  });

  const [loading, setLoading] = useState(true);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  // LOAD CONTACT DETAILS
  useEffect(() => {
    const fetchContact = async () => {
      try {
        const response = await fetch(`${API_URL}/api/contact`);
        const data = await response.json();

        if (response.ok && data.success && data.contact) {
          setContact({
            ...initialContact,
            ...data.contact,
          });
        }
      } catch (error) {
        console.error("Contact API Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchContact();
  }, []);

  // INPUT CHANGE
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // CONTACT FORM SUBMIT
  const handleSubmit = (event) => {
    event.preventDefault();

    setSubmitMessage("");
    setSubmitError("");

    if (!contact.email) {
      setSubmitError(
        "Company email is not configured. Please call us instead."
      );
      return;
    }

    const subject = `Contact enquiry from ${formData.fname} ${formData.lname}`;

    const body = [
      `Name: ${formData.fname} ${formData.lname}`,
      `Email: ${formData.email}`,
      `Phone: ${formData.phone}`,
      "",
      "Message:",
      formData.message,
    ].join("\n");

    const mailtoUrl =
      `mailto:${contact.email}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;

    setSubmitMessage("Opening your email application...");

    window.location.href = mailtoUrl;
  };

  // PHONE NUMBERS
  const phoneNumbers = [
    contact.phone1,
    contact.phone2,
  ].filter(Boolean);

  // WHATSAPP
  const whatsappNumber = (
    contact.phone1 || contact.phone2 || ""
  ).replace(/\D/g, "");

  const finalWhatsappNumber =
    whatsappNumber.length === 10
      ? `91${whatsappNumber}`
      : whatsappNumber;

  // GOOGLE MAP URL: Extract iframe src if full HTML was saved
  const getMapUrl = (value) => {
    if (!value) return "";

    const iframeMatch = value.match(
      /<iframe[^>]*src=["']([^"']+)["']/i
    );

    if (iframeMatch) {
      return iframeMatch[1];
    }

    return value.trim();
  };

  const mapUrl = getMapUrl(contact.google_map_url);

  // SOCIAL MEDIA LINKS
  const socialLinks = [
    {
      name: "Facebook",
      url: contact.facebook_url,
      icon: <FaFacebookF />,
    },
    {
      name: "Instagram",
      url: contact.instagram_url,
      icon: <FaInstagram />,
    },
    {
      name: "YouTube",
      url: contact.youtube_url,
      icon: <FaYoutube />,
    },
    {
      name: "LinkedIn",
      url: contact.linkedin_url,
      icon: <FaLinkedinIn />,
    },
    {
      name: "X",
      url: contact.x_url,
      icon: <FaXTwitter />,
    },
  ].filter((item) => item.url);

  return (
    <main className="contact-page">

      {/* PAGE HEADER */}
      <section className="contact-hero">
        <div className="contact-hero-overlay"></div>

        <div className="container">
          <div className="contact-hero-content">

            <span className="contact-hero-tag">
              WE ARE HERE TO HELP
            </span>

            <h1>Contact Us</h1>

            <p>
              Get in touch with{" "}
              {contact.company_name}.
              We are always ready to assist you with your travel needs.
            </p>

            <nav aria-label="Breadcrumb">
              <ol className="contact-breadcrumb">
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li className="active">Contact Us</li>
              </ol>
            </nav>

          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className="contact-main-section">
        <div className="container">

          <div className="contact-section-heading">
            <span>GET IN TOUCH</span>
            <h2>Let's Plan Your Next Journey</h2>

            <p>
              Have a question or need a cab? Contact our team
              and we will be happy to help you.
            </p>
          </div>

          <div className="row contact-main-row">

            {/* CONTACT INFORMATION */}
            <div className="col-xl-5 col-lg-5">
              <div className="contact-info-panel">

                <div className="contact-info-header">
                  <span>CONTACT DETAILS</span>

                  <h3>We'd Love to Hear From You</h3>

                  <p>
                    Reach out to us for bookings, travel enquiries
                    and any assistance you need.
                  </p>
                </div>

                <div className="contact-detail-list">

                  {phoneNumbers.map((phone, index) => (
                    <a
                      href={`tel:${phone}`}
                      className="contact-detail-card"
                      key={`${phone}-${index}`}
                    >
                      <div className="contact-detail-icon">
                        ☎
                      </div>

                      <div>
                        <span>
                          {index === 0 ? "Need Help?" : "Call Us"}
                        </span>
                        <h4>{phone}</h4>
                      </div>
                    </a>
                  ))}

                  {contact.email && (
                    <a
                      href={`mailto:${contact.email}`}
                      className="contact-detail-card"
                    >
                      <div className="contact-detail-icon">
                        ✉
                      </div>

                      <div>
                        <span>Email Address</span>
                        <h4>{contact.email}</h4>
                      </div>
                    </a>
                  )}

                  {contact.address && (
                    <div className="contact-detail-card">
                      <div className="contact-detail-icon">
                        ⌖
                      </div>

                      <div>
                        <span>Our Address</span>
                        <h4>{contact.address}</h4>
                      </div>
                    </div>
                  )}

                  {loading && (
                    <p>Loading contact information...</p>
                  )}

                </div>

                {/* CTA */}
                <div className="contact-info-bottom">
                  <span>NEED A CAB?</span>

                  <h3>Your Journey Starts With Us.</h3>

                  <Link
                    to="/taxi"
                    className="contact-book-btn"
                  >
                    Book Your Cab <span>→</span>
                  </Link>

                  {finalWhatsappNumber && (
                    <a
                      href={`https://wa.me/${finalWhatsappNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="contact-book-btn"
                    >
                      WhatsApp Us <span>→</span>
                    </a>
                  )}

                </div>

              </div>
            </div>

            {/* CONTACT FORM */}
            <div className="col-xl-7 col-lg-7">
              <div className="contact-form-panel">

                <div className="contact-form-heading">
                  <span>SEND US A MESSAGE</span>

                  <h2>Get In Touch With Us</h2>

                  <p>
                    Fill out the form below and tell us how we can help you.
                  </p>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="modern-contact-form"
                >

                  <div className="row">

                    <div className="col-md-6">
                      <div className="contact-input-group">
                        <label>First Name</label>

                        <input
                          type="text"
                          name="fname"
                          placeholder="Enter first name"
                          value={formData.fname}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="contact-input-group">
                        <label>Last Name</label>

                        <input
                          type="text"
                          name="lname"
                          placeholder="Enter last name"
                          value={formData.lname}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="contact-input-group">
                        <label>Email Address</label>

                        <input
                          type="email"
                          name="email"
                          placeholder="Enter your email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="contact-input-group">
                        <label>Phone Number</label>

                        <input
                          type="tel"
                          name="phone"
                          placeholder="Enter phone number"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="contact-input-group">
                        <label>Your Message</label>

                        <textarea
                          name="message"
                          rows="5"
                          placeholder="Write your message here..."
                          value={formData.message}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-12">

                      <button
                        type="submit"
                        className="contact-submit-btn"
                      >
                        Send Message <span>→</span>
                      </button>

                      {submitMessage && (
                        <div
                          className="contact-submit-message"
                          role="status"
                        >
                          {submitMessage}
                        </div>
                      )}

                      {submitError && (
                        <div
                          className="contact-submit-message"
                          role="alert"
                        >
                          {submitError}
                        </div>
                      )}

                    </div>

                  </div>
                </form>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* GOOGLE MAP */}
      <section className="contact-map-section">
        <div className="container">

          <div className="contact-section-heading">
            <span>FIND US</span>
            <h2>Our Location</h2>

            <p>
              Visit us or find our location on Google Maps.
            </p>
          </div>

          <div className="contact-map-box">

            {mapUrl ? (
              <iframe
                src={mapUrl}
                title={`${contact.company_name} location map`}
                width="100%"
                height="400"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            ) : (
              <div className="contact-map-fallback">
                <p>Map not configured yet.</p>
                <span>
                  Add Google Maps embed URL in Admin Panel.
                </span>
              </div>
            )}

          </div>
        </div>
      </section>

      {/* SOCIAL MEDIA */}
      {socialLinks.length > 0 && (
        <section className="contact-social-section">
          <div className="container">

            <div className="contact-section-heading">
              <span>FOLLOW US</span>
              <h2>Connect With Us</h2>
              <p>
                Follow {contact.company_name} on social media.
              </p>
            </div>

            <div className="contact-social-links">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  title={social.name}
                  className="contact-social-icon"
                >
                  {social.icon}
                  <span>{social.name}</span>
                </a>
              ))}
            </div>

          </div>
        </section>
      )}

    </main>
  );
}
