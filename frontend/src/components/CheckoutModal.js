import React, { useState } from 'react';
import { Modal, Button } from 'react-bootstrap';

const CheckoutModal = ({ show, onHide, cartItems, subtotal, shipping, total, onCheckoutComplete }) => {
  const [step, setStep] = useState(1);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('card');

  const handleInputChange = (e) => {
    setCustomerInfo({
      ...customerInfo,
      [e.target.name]: e.target.value
    });
  };

  const handleNext = () => {
    if (step === 1) {
      // Validate customer info
      if (!customerInfo.name || !customerInfo.email || !customerInfo.phone || !customerInfo.address) {
        alert('Please fill all customer information fields');
        return;
      }
    }
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleCompleteCheckout = async () => {
    try {
      const orderData = {
        customer: customerInfo,
        items: cartItems,
        subtotal,
        shipping,
        total,
        paymentMethod,
        status: 'pending'
      };

      const response = await fetch('http://localhost:3001/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        const result = await response.json();
        alert('Order placed successfully! Order ID: ' + result.orderId);
        onCheckoutComplete();
        onHide();
      } else {
        alert('Failed to place order. Please try again.');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('An error occurred during checkout. Please try again.');
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div>
            <h5>Customer Information</h5>
            <div className="mb-3">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                className="form-control"
                name="name"
                value={customerInfo.name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Email *</label>
              <input
                type="email"
                className="form-control"
                name="email"
                value={customerInfo.email}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Phone *</label>
              <input
                type="tel"
                className="form-control"
                name="phone"
                value={customerInfo.phone}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Address *</label>
              <textarea
                className="form-control"
                name="address"
                value={customerInfo.address}
                onChange={handleInputChange}
                rows="3"
                required
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div>
            <h5>Payment Method</h5>
            <div className="mb-3">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={paymentMethod === 'card'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <label className="form-check-label">Credit/Debit Card</label>
              </div>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="paymentMethod"
                  value="upi"
                  checked={paymentMethod === 'upi'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <label className="form-check-label">UPI</label>
              </div>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <label className="form-check-label">Cash on Delivery</label>
              </div>
            </div>

            <h5>Order Summary</h5>
            <div className="border p-3 rounded">
              {cartItems.map(item => (
                <div key={item.id} className="d-flex justify-content-between mb-2">
                  <span>{item.name} (x{item.qty || 1})</span>
                  <span>₹{(item.qty || 1) * item.price}</span>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between">
                <span>Subtotal:</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span>Shipping:</span>
                <span>₹{shipping}</span>
              </div>
              <div className="d-flex justify-content-between fw-bold">
                <span>Total:</span>
                <span>₹{total}</span>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div>
            <h5>Confirm Order</h5>
            <div className="alert alert-info">
              <h6>Order Details</h6>
              <p><strong>Customer:</strong> {customerInfo.name}</p>
              <p><strong>Email:</strong> {customerInfo.email}</p>
              <p><strong>Phone:</strong> {customerInfo.phone}</p>
              <p><strong>Address:</strong> {customerInfo.address}</p>
              <p><strong>Payment Method:</strong> {paymentMethod.toUpperCase()}</p>
              <p><strong>Total Amount:</strong> ₹{total}</p>
            </div>
            <p className="text-center">Click "Place Order" to complete your purchase.</p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Checkout Process - Step {step} of 3</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {renderStep()}
      </Modal.Body>
      <Modal.Footer>
        {step > 1 && (
          <Button variant="secondary" onClick={handleBack}>
            Back
          </Button>
        )}
        {step < 3 ? (
          <Button variant="primary" onClick={handleNext}>
            Next
          </Button>
        ) : (
          <Button variant="success" onClick={handleCompleteCheckout}>
            Place Order
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  );
};

export default CheckoutModal;
