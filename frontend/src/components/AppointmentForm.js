import React, { useState, useEffect } from "react";

const AppointmentForm = ({ initialService = "", onSuccess }) => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
    service: initialService,
    datetime: "",
  });
  const [services, setServices] = useState([]);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [response, setResponse] = useState({ message: "", type: "" });

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    if (initialService) {
      setForm((f) => ({ ...f, service: initialService }));
    }
  }, [initialService]);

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

  const validateForm = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email))
      newErrors.email = "Invalid email address";
    if (!form.service.trim()) newErrors.service = "Please select a service";
    if (!form.datetime.trim()) newErrors.datetime = "Date and time are required";

    if (form.datetime) {
      const selectedDate = new Date(form.datetime);
      if (selectedDate <= new Date()) {
        newErrors.datetime = "Appointment date must be in the future";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setResponse({ message: "", type: "" });

    try {
      const res = await fetch("http://localhost:3001/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await res.json();

      if (res.ok && result._id) {
        setResponse({
          message:
            "Appointment booked successfully! We will confirm your appointment shortly.",
          type: "success",
        });
        setForm({
          name: "",
          email: "",
          message: "",
          service: "",
          datetime: "",
        });
        if (onSuccess) onSuccess();
      } else {
        setResponse({
          message: result.message || "Error submitting appointment. Please try again.",
          type: "error",
        });
      }
    } catch (error) {
      setResponse({
        message: "Network error. Please check your connection and try again.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {response.message && (
        <div
          className={`alert ${
            response.type === "error" ? "alert-danger" : "alert-success"
          } mb-4`}
        >
          {response.message}
        </div>
      )}

      <form onSubmit={onSubmit}>
        <div className="row mb-3">
          <div className="col-md-6">
            <label className="form-label">Name *</label>
            <input
              type="text"
              className={`form-control ${errors.name ? "is-invalid" : ""}`}
              name="name"
              value={form.name}
              onChange={onChange}
              placeholder="Your full name"
            />
            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
          </div>
          <div className="col-md-6">
            <label className="form-label">Email *</label>
            <input
              type="email"
              className={`form-control ${errors.email ? "is-invalid" : ""}`}
              name="email"
              value={form.email}
              onChange={onChange}
              placeholder="your.email@example.com"
            />
            {errors.email && <div className="invalid-feedback">{errors.email}</div>}
          </div>
        </div>

        <div className="row mb-3">
          <div className="col-md-6">
            <label className="form-label">Service *</label>
            <select
              className={`form-control ${errors.service ? "is-invalid" : ""}`}
              name="service"
              value={form.service}
              onChange={onChange}
            >
              <option value="">Select a service</option>
              {services.map((service) => (
                <option key={service._id} value={service._id}>
                  {service.name} {service.price ? `- $${service.price}` : ""}
                </option>
              ))}
            </select>
            {errors.service && <div className="invalid-feedback">{errors.service}</div>}
          </div>
          <div className="col-md-6">
            <label className="form-label">Date & Time *</label>
            <input
              type="datetime-local"
              className={`form-control ${errors.datetime ? "is-invalid" : ""}`}
              name="datetime"
              value={form.datetime}
              onChange={onChange}
              min={new Date().toISOString().slice(0, 16)}
            />
            {errors.datetime && (
              <div className="invalid-feedback">{errors.datetime}</div>
            )}
          </div>
        </div>

        <div className="mb-4">
          <label className="form-label">Message</label>
          <textarea
            className="form-control"
            rows="4"
            name="message"
            value={form.message}
            onChange={onChange}
            placeholder="Any special requests, allergies, or notes for our staff..."
          />
        </div>

        <div className="text-center">
          <button type="submit" className="btn btn-primary btn-lg" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Booking...
              </>
            ) : (
              "Confirm Appointment"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AppointmentForm;
