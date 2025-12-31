import React from "react";
import { assets } from "../assets/frontend_assets/assets";

const Footer = () => {
  return (
    <div className="mt-20 bg-gray-50 pt-12 pb-6 border-t border-gray-200">
      <div className="px-4 sm:px-8 lg:px-16">

        {/* Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">

          {/* LOGO + ABOUT */}
          <div>
            <img 
              src={assets.logo} 
              alt="Forever Logo" 
              className="w-28 mb-4"
            />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">
              Forever
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Forever is your trusted destination for stylish, premium-quality clothing.
              We focus on comfort, design, and affordability to bring you a delightful shopping experience.
            </p>
          </div>

          {/* COMPANY LINKS */}
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-3 relative inline-block">
              Company
              <span className="absolute left-0 -bottom-1 w-10 h-[2px] bg-rose-600 rounded"></span>
            </h3>

            <ul className="text-gray-600 text-sm space-y-2 mt-4">
              <li className="hover:text-rose-600 transition cursor-pointer">Home</li>
              <li className="hover:text-rose-600 transition cursor-pointer">About Us</li>
              <li className="hover:text-rose-600 transition cursor-pointer">Delivery</li>
              <li className="hover:text-rose-600 transition cursor-pointer">Privacy Policy</li>
            </ul>
          </div>

          {/* GET IN TOUCH */}
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-3 relative inline-block">
              Get In Touch
              <span className="absolute left-0 -bottom-1 w-12 h-[2px] bg-rose-600 rounded"></span>
            </h3>

            <div className="mt-4 space-y-3 text-gray-600 text-sm">

              {/* PHONE */}
              <div className="flex items-center gap-3">
                <img
                  src={assets.phone_img}
                  alt="phone"
                  className="w-4 opacity-80"   // Reduced size
                />
                <span className="text-gray-700 font-medium">044 6790 6790</span>
              </div>

              {/* EMAIL */}
              <div className="flex items-center gap-3">
                <img
                  src={assets.mail_img}
                  alt="email"
                  className="w-5 opacity-90"  // Slightly increased size
                />
                <span className="text-gray-700 font-medium">contact@forever.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="w-full h-[1px] bg-gray-200 my-8"></div>

        {/* COPYRIGHT */}
        <p className="text-center text-gray-600 text-sm">
          © 2026 <span className="text-rose-600 font-medium">Forever.com</span> — All rights reserved.
        </p>

      </div>
    </div>
  );
};

export default Footer;
