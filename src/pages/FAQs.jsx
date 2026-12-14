import { useState } from "react";

export default function FAQs() {
  const [activeIndex, setActiveIndex] = useState(1);

  const faqs = [
    {
      question: "What documents do I need to rent a car?",
      answer:
        "You will generally need a valid driving licence, a government-issued ID, and a payment method. Requirements may vary depending on the vehicle and rental provider.",
    },
    {
      question: "Can I rent a car without a credit card?",
      answer:
        "Some rental providers accept debit cards or other payment methods. Please confirm the accepted payment options with us before booking.",
    },
    {
      question: "Can I rent a car for multiple days or weeks?",
      answer:
        "Yes, you can enquire about multi-day and weekly rentals. Share your travel dates and preferred vehicle so we can help you find a suitable option.",
    },
    {
      question: "What should I do in case of a breakdown or accident?",
      answer:
        "Move to a safe place if possible and contact our support team. In an emergency, contact the local emergency services and follow the rental agreement instructions.",
    },
    {
      question: "Can I upgrade or change my vehicle after booking?",
      answer:
        "Vehicle changes may be possible depending on availability and your booking terms. Contact us before your pickup time to request a change.",
    },
  ];

  const counters = [
    {
      icon: "/images/icon-our-faq-counter-item-1-silver.svg",
      number: "20",
      suffix: "+",
      title: "Years in Car Rental",
    },
    {
      icon: "/images/icon-our-faq-counter-item-2-silver.svg",
      number: "98",
      suffix: "%",
      title: "Customer Satisfaction Rate",
    },
    {
      icon: "/images/icon-our-faq-counter-item-3-silver.svg",
      number: "1200",
      suffix: "+",
      title: "Premium & Economy Cars",
    },
  ];

  return (
    <section className="our-faqs-silver bg-section">
      <div className="container">
        <div className="row">
          {/* FAQ Heading */}
          <div className="col-xl-6">
            <div className="faqs-content-silver">
              <div className="section-title">
                <span className="section-sub-title">
                  Frequently Asked Questions
                </span>

                <h2>
                  Clear Answers to Your Most Common Questions
                </h2>
              </div>

              <div className="faqs-content-btn-silver">
                <a href="/contact" className="btn-default">
                  View All FAQs
                </a>
              </div>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="col-xl-6">
            <div className="faq-accordion-silver">
              {faqs.map((faq, index) => {
                const isOpen = activeIndex === index;

                return (
                  <div
                    className="accordion-item-silver"
                    key={faq.question}
                  >
                    <h2 className="accordion-header">
                      <button
                        type="button"
                        className={`accordion-button ${
                          isOpen ? "" : "collapsed"
                        }`}
                        aria-expanded={isOpen}
                        onClick={() =>
                          setActiveIndex(isOpen ? -1 : index)
                        }
                      >
                        <span>
                          Q{index + 1}. {faq.question}
                        </span>
                        {/* <span className="faq-toggle-icon">
                          {isOpen ? "−" : "+"}
                        </span> */}
                      </button>
                    </h2>

                    {isOpen && (
                      <div className="accordion-collapse">
                        <div className="accordion-body">
                          <p>{faq.answer}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* FAQ Counters */}
        <div className="row">
          <div className="col-lg-12">
            <div className="faqs-counter-list-silver">
              {counters.map((counter) => (
                <div
                  className="faq-counter-item-silver"
                  key={counter.title}
                >
                  <div className="icon-box">
                    <img src={counter.icon} alt="" />
                  </div>

                  <div className="faq-counter-item-content-silver">
                    <h2>
                      <span>{counter.number}</span>
                      <sup>{counter.suffix}</sup>
                    </h2>
                    <h3>{counter.title}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}