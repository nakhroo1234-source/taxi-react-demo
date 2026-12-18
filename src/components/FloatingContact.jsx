
import { useEffect, useState } from "react";
import { Phone, MessageCircle } from "lucide-react";
import { API_URL } from "../config";
import "./FloatingContact.css";

export default function FloatingContact() {
  const [contact, setContact] = useState({
    phone1: "",
    phone2: "",
  });

  useEffect(() => {
    async function fetchContact() {
      try {
        const response = await fetch(`${API_URL}/api/contact`);
        const data = await response.json();

        if (response.ok && data.success && data.contact) {
          setContact({
            phone1: data.contact.phone1 || "",
            phone2: data.contact.phone2 || "",
          });
        }
      } catch (error) {
        console.error("Contact loading error:", error);
      }
    }

    fetchContact();
  }, []);

  const callNumber = contact.phone1.replace(/\D/g, "");
  const whatsappNumber = (contact.phone2 || contact.phone1).replace(/\D/g, "");

  if (!callNumber && !whatsappNumber) return null;

  return (
    <div className="floating-contact">
      {callNumber && (
        <a
          href={`tel:${callNumber}`}
          className="floating-contact-btn call-btn"
        >
          <Phone size={21} fill="currentColor" />
          <span>Call Now</span>
        </a>
      )}

      {whatsappNumber && (
        <a
          href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
            "Hello, I want to know more about your taxi services."
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="floating-contact-btn whatsapp-btn"
        >
          <MessageCircle size={21} />
          <span>WhatsApp Now</span>
        </a>
      )}
    </div>
  );
}
