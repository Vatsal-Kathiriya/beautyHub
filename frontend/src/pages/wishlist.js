import React, { useContext } from 'react';
import { StoreContext } from '../context/StoreContext';

const Wishlist = ()=> {
  const { wishlistItems, removeFromWishlist, moveWishlistToCart } = useContext(StoreContext);
  return (
    <div className="container py-5">
      <h2 className="section-title">My Wishlist</h2>
      {wishlistItems.length===0 ? <p>Your wishlist is empty.</p> : (
        <div className="row">
          <div className="col-md-8">
            {wishlistItems.map(item=>(
              <div key={item.id} className="d-flex align-items-center justify-content-between border p-3 mb-3 rounded">
                <div className="d-flex align-items-center">
                  <img src={item.img} alt={item.name} style={{width:80,height:80,objectFit:'cover'}} className="me-3" />
                  <div>
                    <h6>{item.name}</h6>
                    <p className="mb-0">₹{item.price}</p>
                  </div>
                </div>
                <div>
                  <button className="btn btn-primary me-2" onClick={()=>moveWishlistToCart(item.id)}>Move to Cart</button>
                  <button className="btn btn-danger" onClick={()=>removeFromWishlist(item.id)}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Wishlist;
