
import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";
import "./Testimonials.css";
import { API_URL } from "../config";
// const API_URL = "http://localhost:5000";

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState([]);
  const [heading, setHeading] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchTestimonials = async () => {
      try {
        const response = await fetch(`${API_URL}/api/testimonials`);

        if (!response.ok) {
          throw new Error("Unable to load testimonials");
        }

        const data = await response.json();

        if (!cancelled && data.success) {
          setTestimonials(
            Array.isArray(data.testimonials) ? data.testimonials : []
          );
          setHeading(data.heading || "");
          setDescription(data.description || "");
        }
      } catch (error) {
        console.error("Unable to load testimonials:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchTestimonials();

    return () => {
      cancelled = true;
    };
  }, []);

  const getImageUrl = (path) => {
    if (!path) return "";

    if (path.startsWith("http")) return path;

    if (path.startsWith("/uploads/")) {
      return `${API_URL}${path}`;
    }

    return path;
  };

  if (loading) {
    return (
      <section className="our-testimonials-silver">
        <div className="container">
          <div className="testimonial-loading">
            <span className="testimonial-spinner"></span>
          </div>
        </div>
      </section>
    );
  }

  if (!testimonials.length && !heading && !description) {
    return null;
  }

  return (
    <section className="our-testimonials-silver">
      <div className="container">

        {/* Section Heading */}
        {(heading || description) && (
          <div className="testimonial-section-heading">
            <div className="testimonial-heading-content">
              <span className="testimonial-subtitle">
                <span className="testimonial-subtitle-line"></span>
                CUSTOMER TESTIMONIALS
                <span className="testimonial-subtitle-line"></span>
              </span>

              {heading && <h2>{heading}</h2>}

              {description && <p>{description}</p>}
            </div>
          </div>
        )}

        {/* Testimonials Slider */}
        {testimonials.length > 0 && (
          <div className="testimonial-slider-silver">

            <Swiper
              modules={[Autoplay, Pagination]}
              slidesPerView={1}
              spaceBetween={25}
              loop={testimonials.length > 2}
              speed={800}
              autoplay={
                testimonials.length > 1
                  ? {
                      delay: 3500,
                      disableOnInteraction: false,
                      pauseOnMouseEnter: true,
                    }
                  : false
              }
              pagination={{
                clickable: true,
              }}
              breakpoints={{
                768: {
                  slidesPerView: 2,
                },
                1200: {
                  slidesPerView: 2,
                },
              }}
            >
              {testimonials.map((testimonial, index) => (
                <SwiperSlide
                  key={testimonial.id ?? index}
                >
                  <div className="testimonial-item-silver">

                    <div className="testimonial-card-top">
                      <div className="testimonial-quote-icon">
                        “
                      </div>

                      <div className="testimonial-item-rating-silver">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            className={
                              star <= Number(testimonial.rating || 0)
                                ? "testimonial-star active"
                                : "testimonial-star"
                            }
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="testimonial-item-content-silver">
                      <p>{testimonial.review}</p>
                    </div>

                    <div className="testimonial-card-divider"></div>

                    <div className="testimonial-item-author-silver">

                      {testimonial.image && (
                        <div className="testimonial-author-image-silver">
                          <img
                            src={getImageUrl(testimonial.image)}
                            alt={testimonial.name || "Customer"}
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        </div>
                      )}

                      <div className="testimonial-author-content-silver">
                        <h3>{testimonial.name}</h3>
                        <p>
                          <span>⌖</span>
                          {testimonial.location}
                        </p>
                      </div>

                      <div className="testimonial-verified">
                        ★
                      </div>

                    </div>

                  </div>
                </SwiperSlide>
              ))}
            </Swiper>

          </div>
        )}

      </div>
    </section>
  );
}
