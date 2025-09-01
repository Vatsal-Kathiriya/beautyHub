// import React from "react";
// import { Card, Button } from "react-bootstrap";
// import "./PricingPlan.css";

// const PricingPlan = () => {
//   const plans = [
//     {
//       title: "Basic",
//       price: "$29",
//       features: ["Hair Cut", "Shaving", "Face Mask"],
//     },
//     {
//       title: "Standard",
//       price: "$59",
//       features: ["Hair Cut", "Spa Facial", "Massage Therapy"],
//       highlight: true,
//     },
//     {
//       title: "Premium",
//       price: "$99",
//       features: ["Full Spa Package", "Manicure & Pedicure", "Sauna Bath"],
//     },
//   ];

//   return (
//     <section className="pricing-plan py-5 bg-light">
//       <div className="container text-center">
//         <h2 className="mb-4">Best Pricing Plan</h2>
//         <p className="mb-5">Choose the plan that suits you best.</p>
//         <div className="row">
//           {plans.map((plan, index) => (
//             <div className="col-md-4 mb-4" key={index}>
//               <Card
//                 className={`h-100 shadow ${
//                   plan.highlight ? "border-primary" : ""
//                 }`}
//               >
//                 <Card.Body>
//                   <h4 className="mb-3">{plan.title}</h4>
//                   <h2 className="text-primary mb-4">{plan.price}</h2>
//                   <ul className="list-unstyled mb-4">
//                     {plan.features.map((feature, i) => (
//                       <li key={i} className="mb-2">
//                         ✅ {feature}
//                       </li>
//                     ))}
//                   </ul>
//                   <Button variant="primary">Choose Plan</Button>
//                 </Card.Body>
//               </Card>
//             </div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// };

// export default PricingPlan;


import React, { useState, useEffect } from "react";
import { Card, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const PricingPlan = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);

  const plans = [
    {
      title: "Basic",
      price: "$29",
      features: ["Hair Cut", "Shaving", "Face Mask"],
    },
    {
      title: "Standard",
      price: "$59",
      features: ["Hair Cut", "Spa Facial", "Massage Therapy"],
      highlight: true,
    },
    {
      title: "Premium",
      price: "$99",
      features: ["Full Spa Package", "Manicure & Pedicure", "Sauna Bath"],
    },
  ];

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const res = await fetch("http://localhost:3001/api/services");
      if (res.ok) {
        const servicesData = await res.json();
        setServices(servicesData);
      }
    } catch (error) {
      console.error("Failed to fetch services:", error);
    }
  };

  const handleChoose = (planTitle) => {
    // Find service ID matching plan title
    const matchedService = services.find(
      (service) => service.name.toLowerCase() === planTitle.toLowerCase()
    );
    const serviceId = matchedService ? matchedService._id : "";

    // Navigate to Appointment page with service ID query
    navigate(`/appointment?service=${encodeURIComponent(serviceId)}`);
  };

  return (
    <section className="pricing-plan py-5 ">
      <div className="container text-center">
        <h2 className="mb-4">Best Pricing Plan</h2>
        <p className="mb-5">Choose the plan that suits you best.</p>
        <div className="row">
          {plans.map((plan, index) => (
            <div className="col-md-4 mb-4" key={index}>
              <Card
                className={`h-100 shadow ${
                  plan.highlight ? "border-primary" : ""
                }`}
              >
                <Card.Body>
                  <h4 className="mb-3">{plan.title}</h4>
                  <h2 className="text-primary mb-4">{plan.price}</h2>
                  <ul className="list-unstyled mb-4">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="mb-2">
                        ✅ {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant="primary"
                    onClick={() => handleChoose(plan.title)}
                  >
                    Choose Plan
                  </Button>
                </Card.Body>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PricingPlan;
