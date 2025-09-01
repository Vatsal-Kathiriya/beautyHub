import React, { useContext, useState } from 'react';
import { StoreContext } from '../context/StoreContext';
import CheckoutModal from '../components/CheckoutModal';

const Cart = ()=> {
  const { cartItems, updateCartQty, removeFromCart, clearCart } = useContext(StoreContext);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const subtotal = cartItems.reduce((s,i)=>s + i.price*(i.qty||1), 0);
  const shipping = subtotal>0?99:0;
  const total = subtotal + shipping;

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    setShowCheckoutModal(true);
  };

  const handleCheckoutComplete = () => {
    clearCart();
    setShowCheckoutModal(false);
  };
  return (
    <div className="container py-5">
      <h2 className="section-title">Shopping Cart</h2>
      {cartItems.length===0 ? <p>Your cart is empty.</p> : (
        <div className="row">
          <div className="col-md-8">
            <table className="table">
              <thead className="table-light"><tr><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th><th>Action</th></tr></thead>
              <tbody>
                {cartItems.map(item=>(
                  <tr key={item.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <img src={item.img} alt={item.name} style={{width:80,height:70,objectFit:'cover'}} className="me-3" />
                        {item.name}
                      </div>
                    </td>
                    <td>₹{item.price}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-secondary me-2" onClick={()=>updateCartQty(item.id,(item.qty||1)-1)}>-</button>
                      {item.qty||1}
                      <button className="btn btn-sm btn-outline-secondary ms-2" onClick={()=>updateCartQty(item.id,(item.qty||1)+1)}>+</button>
                    </td>
                    <td>₹{(item.qty||1)*item.price}</td>
                    <td>
                      <button 
                        className="btn btn-sm btn-outline-danger" 
                        onClick={() => removeFromCart(item.id)}
                        title="Remove item"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="col-md-4">
            <div className="border p-3 rounded">
              <h5>Order Summary</h5>
              <p className="mb-1">Subtotal: ₹{subtotal}</p>
              <p className="mb-1">Shipping: ₹{shipping}</p>
              <h4>Total: ₹{total}</h4>
              <button className="btn btn-success w-100" onClick={handleCheckout}>
                Checkout
              </button>
            </div>
          </div>
        </div>
      )}
      
      <CheckoutModal
        show={showCheckoutModal}
        onHide={() => setShowCheckoutModal(false)}
        cartItems={cartItems}
        subtotal={subtotal}
        shipping={shipping}
        total={total}
        onCheckoutComplete={handleCheckoutComplete}
      />
    </div>
  );
};

export default Cart;
