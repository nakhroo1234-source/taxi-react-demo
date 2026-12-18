
import { Phone, MessageCircle } from "lucide-react";
import "./FloatingContact.css";

export default function FloatingContact() {
  const phone = "919876543210"; // Apna WhatsApp number yahan dalein
  const displayPhone = "+91 98765 43210";

  return (
    <div className="floating-contact">
      <a
        href={`tel:+${phone}`}
        className="floating-contact-btn call-btn"
      >
        <Phone size={21} fill="currentColor" />
        <span>Call Now</span>
      </a>

      <a
        href={`https://wa.me/${phone}?text=${encodeURIComponent(
          "Hello, I want to know more about your taxi services."
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        className="floating-contact-btn whatsapp-btn"
      >
        <MessageCircle size={21} />
        <span>WhatsApp Now</span>
      </a>
    </div>
  );
}
