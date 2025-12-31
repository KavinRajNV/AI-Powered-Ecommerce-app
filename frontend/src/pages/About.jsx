// src/pages/About.jsx
import React from "react";
import { assets } from "../assets/frontend_assets/assets";
import Title from "../components/Title";
import NewsletterBox from "../components/NewsletterBox";

const About = () => {
  return (
    <div className="px-4 sm:px-8 lg:px-16 py-16 space-y-20">

      {/* ------------------ ABOUT IMAGE + CONTENT ------------------ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        {/* LEFT IMAGE */}
        <div>
          <img
            src={assets.about_img}
            alt="About Us"
            className="rounded-2xl shadow-lg object-cover w-full h-full"
          />
        </div>

        {/* RIGHT CONTENT */}
        <div className="space-y-6">
          <Title text1="ABOUT" text2="US" />
          <p className="text-gray-700 leading-relaxed">
            Welcome to <span className="font-semibold text-rose-600">Forever</span>! We are a premium clothing shop dedicated to bringing you the finest apparel for every occasion. Our passion is to combine quality, comfort, and style in every product we offer.
          </p>

          <h3 className="text-xl font-semibold text-gray-800 mt-4">Our Mission</h3>
          <p className="text-gray-700 leading-relaxed">
            Our mission is to provide high-quality clothing that empowers individuals to express themselves confidently. We strive to offer a seamless shopping experience with exceptional customer support and timely deliveries.
          </p>
        </div>
      </div>

      {/* ------------------ WHY CHOOSE US ------------------ */}
      <div className="space-y-10">
        <Title text1="WHY" text2="CHOOSE US?" />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* BOX 1 */}
          <div className="p-6 border rounded-xl shadow-md hover:shadow-[0_8px_20px_rgba(236,72,153,0.3)] transition bg-white text-center space-y-3">
            <img src={assets.quality_icon} alt="Quality Assurance" className="w-16 mx-auto" />
            <h4 className="font-semibold text-gray-800">Quality Assurance</h4>
            <p className="text-gray-600 text-sm">
              Each product is carefully selected and crafted to ensure premium quality and durability.
            </p>
          </div>

          {/* BOX 2 */}
          <div className="p-6 border rounded-xl shadow-md hover:shadow-[0_8px_20px_rgba(236,72,153,0.3)] transition bg-white text-center space-y-3">
            <img src={assets.support_img} alt="Customer Support" className="w-16 mx-auto" />
            <h4 className="font-semibold text-gray-800">Excellent Support</h4>
            <p className="text-gray-600 text-sm">
              Our dedicated support team is always here to help you with your queries and orders.
            </p>
          </div>

          {/* BOX 3 */}
          <div className="p-6 border rounded-xl shadow-md hover:shadow-[0_8px_20px_rgba(236,72,153,0.3)] transition bg-white text-center space-y-3">
            <img src={assets.delivery_img} alt="Fast Delivery" className="w-20 mx-auto" />
            <h4 className="font-semibold text-gray-800">Fast Delivery</h4>
            <p className="text-gray-600 text-sm">
              We ensure your favorite products reach your doorstep quickly and safely.
            </p>
          </div>
        </div>

      </div>

      {/* ------------------ NEWSLETTER BOX ------------------ */}
      <div>
        <NewsletterBox />
      </div>

    </div>
  );
};

export default About;
