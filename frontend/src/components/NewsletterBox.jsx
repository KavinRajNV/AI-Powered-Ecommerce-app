import React from 'react';

const NewsletterBox = () => {

  const onSubmitHandler = (event) => {
    event.preventDefault();
    console.log("Form Submitted");
  };

  return (
    <div className="my-16 px-4 sm:px-8 lg:px-16">
      
      <div className="bg-gray-50 rounded-2xl shadow-sm hover:shadow-md transition-shadow p-8 sm:p-12 text-center">

        {/* Heading */}
        <h2 className="text-2xl sm:text-3xl font-semibold text-gray-700 mb-3">
          Subscribe Now & Get 
          <span className="text-rose-600 font-bold"> 20% OFF</span>
        </h2>

        {/* Description */}
        <p className="text-gray-600 text-sm sm:text-base w-3/4 mx-auto mb-6">
          Join our newsletter to receive exclusive discounts, early access to new collections, and special updates.
        </p>

        {/* FORM */}
        <form onSubmit={onSubmitHandler} className="flex flex-col sm:flex-row items-center justify-center gap-4">

          {/* INPUT */}
          <input
            type="email"
            required
            placeholder="Enter your email"
            className="w-full sm:w-80 px-4 py-3 rounded-xl border border-gray-300 focus:outline-none 
                       focus:border-rose-600 transition-all text-gray-700 shadow-sm"
          />

          {/* BUTTON */}
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-rose-600 text-white font-medium 
                       hover:bg-rose-700 transition-all shadow-sm hover:shadow 
                       w-full sm:w-auto"
          >
            Subscribe
          </button>

        </form>

      </div>

    </div>
  );
};

export default NewsletterBox;
