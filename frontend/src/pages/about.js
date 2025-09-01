import React, { useEffect, useRef } from "react";
import "slick-carousel/slick/slick.css"; 
import "slick-carousel/slick/slick-theme.css";
import Reviews from "./Reviews";
import App from "../App.css";

const About = () => {
  const features = [
    { id: 1, title: "Professional Staff", desc: "Experienced therapists" },
    { id: 2, title: "Natural Products", desc: "Organic & safe" },
    { id: 3, title: "Relaxing Ambience", desc: "Peaceful environment" },
  ];

  const reviews = [
    { id: 1, name: "Riya", texat: "Best spa in town" },
    { id: 2, name: "Amit", text: "Highly recommend" },
  ];

  const treatments = [
    { id: 1, img: "/images/g7.png", title: "Foot Massage" },
    { id: 2, img: "images/g8.png", title: "Hot Stone" },
    { id: 3, img: "/images/spa1.png", title: "Spa Therapy" },
    { id: 4, img: "/images/g1.png", title: "Relaxation" },
    { id: 5, img: "/images/g2.png", title: "Body Massage" },
  ];

  // Auto-scroll (like Marquee effect)
  const scrollRef = useRef(null);

  useEffect(() => {
    const scroll = () => {
      if (scrollRef.current) {
        scrollRef.current.scrollLeft += 1; // speed
        if (
          scrollRef.current.scrollLeft >=
          scrollRef.current.scrollWidth - scrollRef.current.clientWidth
        ) {
          scrollRef.current.scrollLeft = 0; // reset scroll
        }
      }
    };
    const interval = setInterval(scroll, 20); // speed of auto-scroll
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="container py-5">

      {/* About section */}
      <section className="row align-items-center mb-5">
        <div className="col-md-6">
          <img
            src="/images/face2.png"
            alt="about"
            className="img-fluid rounded"
          />
        </div>
        <div className="col-md-6">
          <h2>About SpaRelax</h2>
          <p>
            We provide premium spa services to rejuvenate your body and mind.
          </p>
          <button className="btn btn-dark">Learn More</button>
        </div>
      </section>

      {/* Why choose us */}
      <section className="mb-5">
        <h3>Why Choose Us</h3>
        <div className="row">
          {features.map((f) => (
            <div className="col-md-4" key={f.id}>
              <div className="p-3 border rounded">
                <h5>{f.title}</h5>
                <p>{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      

      {/* Treatments Auto-scroll Section */}
      {/* Treatments Auto-scroll Section */}
<section className="py-5">
  <h3 className="text-center mb-4">Our Treatments</h3>

  <div className="overflow-hidden">
    <div
      className="d-flex"
      style={{
        animation: "scroll 25s linear infinite",
        width: "max-content",
      }}
    >
      {treatments.concat(treatments).map((item, i) => ( // duplicate for infinite loop
        <div
          key={i}
          className="mx-2"
          style={{ width: "260px", flex: "0 0 auto" }}
        >
          <div className="overflow-hidden rounded shadow-sm">
            <img
              src={item.img}
              alt={item.title}
              className="w-100 img-fluid"
              style={{
                height: "200px",
                objectFit: "cover",
                transition: "transform 0.5s ease",
              }}
              onMouseOver={(e) =>
                (e.currentTarget.style.transform = "scale(1.1)")
              }
              onMouseOut={(e) =>
                (e.currentTarget.style.transform = "scale(1)")
              }
            />
            <div className="text-center bg-white py-2">
              <h6 className="mb-0">{item.title}</h6>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
</section>
{/* Customer Reviews */}
    <Reviews />

    </div>
  );
};

export default About;
