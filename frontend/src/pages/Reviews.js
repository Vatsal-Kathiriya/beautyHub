import React from "react";
import Slider from "react-slick";
import { ChevronLeft, ChevronRight } from "lucide-react"; 

// Custom arrow components (hidden by default, visible on hover)
const NextArrow = ({ onClick }) => (
  <div
    className="absolute right-2 top-1/2 transform -translate-y-1/2 z-10 cursor-pointer bg-orange-500 text-white p-2 rounded-full shadow hover:bg-orange-600 opacity-0 group-hover:opacity-100 transition-opacity"
    onClick={onClick}
  >
    <ChevronRight size={20} />
  </div>
);

const PrevArrow = ({ onClick }) => (
  <div
    className="absolute left-2 top-1/2 transform -translate-y-1/2 z-10 cursor-pointer bg-orange-500 text-white p-2 rounded-full shadow hover:bg-orange-600 opacity-0 group-hover:opacity-100 transition-opacity"
    onClick={onClick}
  >
    <ChevronLeft size={20} />
  </div>
);

const Reviews = () => {
  const team = [
    {
      name: "Adam Jonson",
      role: "Developer",
      img: "https://via.placeholder.com/150",
      text: "Sample text. Click to select the text box. Click again or double click to start editing the text.",
    },
    {
      name: "Linda Larson",
      role: "Manager",
      img: "https://via.placeholder.com/150",
      text: "Sample text. Click to select the text box. Click again or double click to start editing the text.",
    },
    {
      name: "Marry Hudson",
      role: "Designer",
      img: "https://via.placeholder.com/150",
      text: "Sample text. Click to select the text box. Click again or double click to start editing the text.",
    },
    {
      name: "James Clark",
      role: "Tester",
      img: "https://via.placeholder.com/150",
      text: "Another sample review. This text is editable and scrolls automatically.",
    },
  ];

  const settings = {
    dots: true,
    infinite: true,
    autoplay: true,
    autoplaySpeed: 2500,
    slidesToShow: 3,
    slidesToScroll: 1,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    responsive: [
      {
        breakpoint: 1024,
        settings: { slidesToShow: 2 },
      },
      {
        breakpoint: 640,
        settings: { slidesToShow: 1 },
      },
    ],
  };

  return (
    <section className=" py-12 relative">
      <div className="bg-orange-500 h-24 relative"></div>
      {/* group wrapper so arrows show on hover */}
      <div className="max-w-6xl mx-auto px-6 -mt-12 relative group">
        <Slider {...settings}>
          {team.map((person, index) => (
            <div key={index} className="px-4">
              <div className="bg-gray-100 p-6 rounded-lg shadow text-center">
                <img
                  src={person.img}
                  alt={person.name}
                  className="w-28 h-28 mx-auto rounded-full object-cover border-4 border-white shadow"
                />
                <h3 className="mt-4 text-lg font-semibold">{person.name}</h3>
                <p className="text-gray-600">{person.role}</p>
                <p className="mt-2 text-sm text-gray-500">{person.text}</p>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
};

export default Reviews;
