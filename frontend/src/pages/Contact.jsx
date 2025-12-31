// src/pages/Contact.jsx
import React from "react";
import { assets } from "../assets/frontend_assets/assets";
import Title from "../components/Title";
import NewsletterBox from "../components/NewsletterBox";

const Contact = () => {
  return (
    <div className="px-4 sm:px-8 lg:px-16 py-16 space-y-20">

      {/* ------------------ IMAGE + STORE INFO ------------------ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        {/* LEFT IMAGE */}
        <div>
          <img
            src={assets.contact_img}
            alt="Contact Us"
            className="rounded-2xl shadow-lg object-cover w-full h-full"
          />
        </div>

        {/* RIGHT CONTENT */}
        <div className="space-y-6">
          <Title text1="OUR" text2="STORE" />
          <p className="text-gray-700 leading-relaxed">
            29 Old, No 15, New, Purasaivakkam High Rd, next to Saravana Stores, Purasaiwakkam, Chennai, Tamil Nadu 600007
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">Tel:</span> 044 6790 6790
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">Email:</span> admin@forever.com
          </p>
        </div>
      </div>

      {/* ------------------ CAREERS ------------------ */}
      <div className="space-y-6">
        <Title text1="CAREERS" text2="AT FOREVER" />
        <p className="text-gray-700 leading-relaxed">
          Learn more about our teams and job openings. Join us in shaping the future of premium clothing!
        </p>
        <div className="flex flex-wrap gap-4 mt-4">
          <button className="bg-rose-600 text-white px-6 py-3 rounded-xl shadow-md hover:bg-rose-700 transition">
            Explore Jobs
          </button>
          <button className="bg-gray-200 text-gray-800 px-6 py-3 rounded-xl shadow-md hover:bg-gray-300 transition">
            Learn More
          </button>
        </div>
      </div>

      {/* ------------------ NEWSLETTER ------------------ */}
      <div>
        <NewsletterBox />
      </div>

    </div>
  );
};

export default Contact;
