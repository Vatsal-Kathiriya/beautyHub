import React from "react";
import { useSearchParams } from "react-router-dom";
import AppointmentForm from "../components/AppointmentForm";

const Appointment = () => {
  const [search] = useSearchParams();
  const serviceParam = search.get("service") || "";

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <h2 className="text-center mb-4">Book Your Appointment</h2>
          <div className="card shadow">
            <div className="card-body p-5">
              <AppointmentForm initialService={serviceParam} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Appointment;
