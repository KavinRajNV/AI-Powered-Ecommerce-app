import React from 'react';
import { assets } from '../assets/frontend_assets/assets';

const OurPolicy = () => {
  return (
    <div className="my-14 px-4 sm:px-8 lg:px-16">

      {/* Grid Container */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

        {/* Policy Card 1 */}
        <div className="
          flex flex-col items-center text-center p-6 rounded-2xl 
          shadow-sm hover:shadow-md transition-all bg-gray-50 
          hover:border-rose-300 border border-transparent
          hover:bg-rose-50/30
        ">
          <img 
            src={assets.exchange_icon} 
            alt="Easy Exchange" 
            className="w-14 mb-4"
          />
          <h3 className="text-lg font-semibold text-gray-700">Easy Exchange</h3>
          <p className="text-gray-600 text-sm mt-2">
            We offer a hassle-free exchange policy to ensure your satisfaction.
          </p>

          {/* Pink underline */}
          <div className="w-0 h-[2px] mt-4 bg-rose-600 transition-all duration-300 group-hover:w-full"></div>
        </div>

        {/* Policy Card 2 */}
        <div className="
          flex flex-col items-center text-center p-6 rounded-2xl 
          shadow-sm hover:shadow-md transition-all bg-gray-50 
          hover:border-rose-300 border border-transparent
          hover:bg-rose-50/30
        ">
          <img 
            src={assets.quality_icon} 
            alt="Premium Quality" 
            className="w-14 mb-4"
          />
          <h3 className="text-lg font-semibold text-gray-700">7 Day Return</h3>
          <p className="text-gray-600 text-sm mt-2">
            Not satisfied? You can return the product within 7 days without complications.
          </p>

          {/* Pink underline */}
          <div className="w-0 h-[2px] mt-4 bg-rose-600 transition-all duration-300 group-hover:w-full"></div>
        </div>

        {/* Policy Card 3 */}
        <div className="
          flex flex-col items-center text-center p-6 rounded-2xl 
          shadow-sm hover:shadow-md transition-all bg-gray-50 
          hover:border-rose-300 border border-transparent
          hover:bg-rose-50/30
        ">
          <img 
            src={assets.support_img} 
            alt="Support" 
            className="w-14 mb-4"
          />
          <h3 className="text-lg font-semibold text-gray-700">24/7 Support</h3>
          <p className="text-gray-600 text-sm mt-2">
            Our support team is available 24/7 to assist you anytime.
          </p>

          {/* Pink underline */}
          <div className="w-0 h-[2px] mt-4 bg-rose-600 transition-all duration-300 group-hover:w-full"></div>
        </div>

      </div>

    </div>
  );
};

export default OurPolicy;
