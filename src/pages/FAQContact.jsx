
import { useState } from "react";
import "./FAQContact.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

const faqs = [
  {
    question: "How can I book a taxi?",
    answer:
      "You can book a taxi by contacting us through our contact form or by calling our team directly."
  },
  {
    question: "Do you provide airport pickup and drop services?",
    answer:
      "Yes, we provide convenient airport pickup and drop services for your travel needs."
  },
  {
    question: "Can I book a taxi for an outstation trip?",
    answer:
      "Yes, you can contact us for one-way and round-trip outstation taxi bookings."
  },
  {
    question: "Are your drivers experienced?",
    answer:
      "Our focus is on providing professional drivers and a safe, comfortable travel experience."
  },
  {
    question: "How can I know the taxi fare?",
    answer:
      "Please contact our team with your pickup location and destination to get fare details."
  }
];

export default function FAQContact() {
  const [activeFAQ, setActiveFAQ] = useState(0);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    message: ""
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus("");

    try {
      const response = await fetch(`${API_URL}/api/enquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to submit enquiry.");
      }

      setStatus("Thank you! Your enquiry has been submitted successfully.");

      setFormData({
        name: "",
        phone: "",
        email: "",
        message: ""
      });

    } catch (error) {
      console.error("Enquiry error:", error);
      setStatus(error.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="faq-contact-section">
      <div className="container">

        {/* SECTION HEADING */}
        <div className="faq-contact-heading">
          <span>GET IN TOUCH</span>
          <h2>Have Questions? We're Here to Help</h2>
          <p>
            Send us your enquiry or find answers to frequently asked questions.
          </p>
        </div>

        <div className="faq-contact-grid">

          {/* LEFT SIDE FORM */}
          <div className="contact-form-box">

            <div className="contact-form-heading">
              <span>CONTACT US</span>
              <h3>Send Us a Message</h3>
              <p>
                Fill out the form and our team will get back to you.
              </p>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="contact-form-row">

                <div className="contact-form-group">
                  <label>Your Name *</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="contact-form-group">
                  <label>Phone Number *</label>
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

              </div>

              <div className="contact-form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-form-group">
                <label>Your Message *</label>
                <textarea
                  name="message"
                  rows="5"
                  placeholder="Write your message..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                className="contact-submit-btn"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit Enquiry"}
                <span>→</span>
              </button>

              {status && (
                <p className="contact-form-status" role="status">
                  {status}
                </p>
              )}

            </form>
          </div>

          {/* RIGHT SIDE FAQ */}
          <div className="faq-box">

            <div className="faq-box-heading">
              <span>FREQUENTLY ASKED QUESTIONS</span>
              <h3>Everything You Need to Know</h3>
              <p>
                Find quick answers to common questions about our taxi services.
              </p>
            </div>

            <div className="faq-list">

              {faqs.map((faq, index) => (
                <div
                  className={`faq-item ${
                    activeFAQ === index ? "active" : ""
                  }`}
                  key={index}
                >

                  <button
                    type="button"
                    className="faq-question"
                    onClick={() =>
                      setActiveFAQ(
                        activeFAQ === index ? -1 : index
                      )
                    }
                    aria-expanded={activeFAQ === index}
                  >
                    <span>{faq.question}</span>

                    <span className="faq-toggle">
                      {activeFAQ === index ? "−" : "+"}
                    </span>
                  </button>

                  {activeFAQ === index && (
                    <div className="faq-answer">
                      <p>{faq.answer}</p>
                    </div>
                  )}

                </div>
              ))}

            </div>

            <div className="faq-bottom">
              <span>STILL HAVE QUESTIONS?</span>
              <p>Our team is happy to help you plan your journey.</p>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
