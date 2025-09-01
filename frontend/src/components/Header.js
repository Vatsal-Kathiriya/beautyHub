import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaShoppingCart, FaHeart, FaBars } from 'react-icons/fa';
import { StoreContext } from '../context/StoreContext';

const Header = () => {
  const { cartItems, wishlistItems } = useContext(StoreContext);
  const cartCount = cartItems.reduce((s,i)=>s+(i.qty||1),0);
  const wishCount = wishlistItems.length;
  const [openNav, setOpenNav] = useState(false);

  return (
    <header className="bg-white shadow-sm">
      <nav className="navbar navbar-expand-lg navbar-light container">
        <Link className="navbar-brand fw-bold" to="/">beauty_hub</Link>
        <button className="navbar-toggler" type="button" onClick={()=>setOpenNav(!openNav)}>
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className={'collapse navbar-collapse '+(openNav?'show':'')} id="navmenu">
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><Link className="nav-link" to="/">Home</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/about">About</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/services">Services</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/shop">Shop</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/contact">Contact</Link></li>
          </ul>

          <div className="d-flex align-items-center">
            <Link to="/wishlist" className="btn btn-outline-danger me-2 position-relative">
              <FaHeart />
              {wishCount>0 && <span className="badge bg-danger rounded-pill position-absolute" style={{top:-8,right:-10}}>{wishCount}</span>}
            </Link>
            <Link to="/cart" className="btn btn-outline-primary position-relative me-3">
              <FaShoppingCart />
              {cartCount>0 && <span className="badge bg-success rounded-pill position-absolute" style={{top:-8,right:-10}}>{cartCount}</span>}
            </Link>
            
            {/* Auth buttons */}
            <Link to="/login" className="btn btn-outline-primary me-2">
              Login
            </Link>
            <Link to="/register" className="btn btn-primary me-2">
              Register
            </Link>
            
            {/* Sidebar toggle */}
            <button className="btn btn-outline-dark" data-bs-toggle="offcanvas" data-bs-target="#sidebar"> 
              <FaBars />
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
