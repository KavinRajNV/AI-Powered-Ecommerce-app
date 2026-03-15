import React, { useState } from 'react';

const BackendNotice = () => {
    const [isVisible, setIsVisible] = useState(true);

    if (!isVisible) return null;

    return (
        <div className='bg-gradient-to-r from-amber-50 to-orange-50 border-b-2 border-amber-200 px-4 sm:px-8 lg:px-16 py-4 text-sm md:text-base'>
            <div className='max-w-7xl mx-auto flex items-start justify-between gap-4'>
                <div className='flex items-start gap-3 flex-1'>
                    <span className='text-2xl mt-1'>⚠️</span>
                    <div className='space-y-2'>
                        <p className='font-bold text-gray-900'>Notice</p>
                        <p className='text-gray-700 leading-relaxed'>
                            This project uses <span className='font-semibold'>Render free-tier hosting</span>. The backend may take 40–60 seconds to wake up.
                        </p>
                        <p className='text-gray-700 leading-relaxed'>
                            If products do not load, please  
                            <a 
                                href="https://ecommerce-backend-8grs.onrender.com/" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className='ml-1 font-semibold text-blue-600 hover:text-blue-800 underline'
                            >
                                Click here
                            </a>
                            {' '}and wait a few seconds.
                        </p>
                        <p className='text-gray-700 leading-relaxed'>
                            <span className='font-semibold'>And Login is required</span> to use AI features and Cart.
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => setIsVisible(false)}
                    className='text-gray-400 hover:text-gray-600 transition-colors mt-1 text-xl'
                    aria-label="Close notice"
                >
                    ✕
                </button>
            </div>
        </div>
    );
};

export default BackendNotice;
