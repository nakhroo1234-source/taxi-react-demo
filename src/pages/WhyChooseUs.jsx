
import "./WhyChooseUs.css";

const features = [
  {
    icon: "🚖",
    title: "Experienced Drivers",
    description:
      "Travel with skilled and professional drivers for a safe and comfortable journey.",
  },
  {
    icon: "💰",
    title: "Affordable Pricing",
    description:
      "Enjoy reliable taxi services at reasonable and transparent prices.",
  },
  {
    icon: "⏰",
    title: "On-Time Service",
    description:
      "We value your time and focus on punctual pickups and timely drop-offs.",
  },
  {
    icon: "🛡️",
    title: "Safe & Comfortable",
    description:
      "Our priority is to provide a secure, clean and comfortable travel experience.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="why-choose-section">
      <div className="container">

        {/* SECTION HEADING */}
        <div className="why-choose-heading">
          <span>WHY CHOOSE US</span>

          <h2>
            Your Journey, Our Responsibility
          </h2>

          <p>
            Choose Harshu Tour and Travels for dependable taxi services,
            comfortable rides and a hassle-free travel experience.
          </p>
        </div>

        {/* FEATURES */}
        <div className="why-choose-grid">

          {features.map((feature, index) => (
            <div className="why-choose-card" key={index}>

              <div className="why-choose-icon">
                {feature.icon}
              </div>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

            </div>
          ))}

        </div>

      </div>
    </section>
  );
}
