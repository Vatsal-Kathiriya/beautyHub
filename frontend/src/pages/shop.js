import React, { useContext } from 'react';
import { StoreContext } from '../context/StoreContext';
import { FaHeart, FaShoppingCart } from 'react-icons/fa';

const PRODUCTS = [
  {id:1,name:'Aroma Oil', price:499, img:'/images/p1.png'},
  {id:2,name:'Spa Cream', price:799, img:'/images/p2.png'},
  {id:3,name:'Massage Kit', price:1199, img:'/images/p3.png'},
  {id:4,name:'Relax Candle', price:299, img:'/images/p4.png'},
];

const Shop = ()=> {
  const { addToCart, addToWishlist, wishlistItems } = useContext(StoreContext);
  const inWish = id => wishlistItems.some(i=>i.id===id);
  return (
    <div className="container py-5">
      <h2 className="section-title">Shop</h2>
      <div className="row">
        {PRODUCTS.map(p=>(
          <div className="col-md-3 mb-4" key={p.id}>
            <div className="card h-100 card-hover">
              <img src={p.img} alt={p.name} className="img-fluid" style={{height:180, objectFit:'cover'}} />
              <div className="card-body d-flex flex-column">
                <h5>{p.name}</h5>
                <p className="text-muted">₹{p.price}</p>
                <div className="mt-auto d-flex gap-2">
                  <button className="btn btn-dark flex-grow-1" onClick={()=>addToCart(p)}><FaShoppingCart /> Add</button>
                  <button className={'btn '+(inWish(p.id)?'btn-danger':'btn-outline-danger')} onClick={()=>addToWishlist(p)}><FaHeart /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Shop;
