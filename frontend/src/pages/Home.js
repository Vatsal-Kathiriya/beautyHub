import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import PricingPlan from "./PricingPlan";
import ServicesSection from "./ServicesSection";
import Reviews from './Reviews';
import ImageSlider from '../components/ImageSlider';
// import "./styles.css";


const Home = () => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(()=> {
    const onScroll = ()=> setScrolled(window.scrollY>30);
    window.addEventListener('scroll', onScroll);
    return ()=> window.removeEventListener('scroll', onScroll);
  },[]);
  // const best = [
  //   {id:1,title:'Basic Spa', price:'₹499', desc:'1 session'},
  //   {id:2,title:'Standard', price:'₹999', desc:'3 sessions'},
  //   {id:3,title:'Premium', price:'₹1499', desc:'5 sessions'},
  // ];
  const gallery = ['/images/g1.png','/images/g2.png','/images/g3.png','/images/g4.png','/images/g5.png','/images/g6.png','/images/g7.png','/images/stone2.png'];
  const reviews = [
    {id:1,name:'Riya', text:'Amazing service!'},
    {id:2,name:'Arjun', text:'Very relaxing environment.'},
    {id:3,name:'Sneha', text:'Will visit again!'},
  ];
  const [modal, setModal] = useState(null);

  return (
    <div>
      <ImageSlider />

      {/* <section className="container py-5">
        <h3 className="section-title">Best Price</h3>
        <div className="row">
          {best.map(b=>(
            <div className="col-md-4 mb-3" key={b.id}>
              <div className="card card-hover p-3 h-100">
                <h5>{b.title}</h5>
                <p>{b.desc}</p>
                <h4 className="text-dark">{b.price}</h4>
                <button className="btn btn-dark">Book Now</button>
              </div>
            </div>
          ))}
        </div>
      </section> */}

      <section className="container py-5">
        <h3 className="section-title">Gallery</h3>
        <div className="row gallery-grid">
          {gallery.map((g,i)=>(
            <div className="col-md-3 mb-3" key={i}>
              <img src={g} alt={'g'+i} className="img-fluid rounded" onClick={()=>setModal(g)} />
            </div>
          ))}
        </div>
      </section>
        
<ServicesSection />
      <Reviews />
      {modal && (
        <div className="modal-backdrop-custom" onClick={()=>setModal(null)}>
          <img src={modal} alt="large" style={{maxWidth:'90%', maxHeight:'90%'}} />
        </div>
      )}
      {/* <BestPrice /> */}

    </div>
  );
};

export default Home;
