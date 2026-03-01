// src/pages/Feedback.jsx
import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import Title from '../components/Title';
import axios from 'axios';
import { toast } from 'react-toastify';

const Feedback = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const { backendUrl, token, currency } = useContext(ShopContext);

    const [ratings, setRatings] = useState({
        quality: 5,
        fit: 5,
        comfort: 5,
        delivery: 5,
        overall: 5
    });
    const [review, setReview] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleRating = (category, value) => {
        setRatings(prev => ({ ...prev, [category]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setIsSubmitting(true);
            const res = await axios.post(`${backendUrl}/api/feedback/submit`, {
                orderId,
                ratings,
                review
            }, { headers: { token } });

            if (res.data.success) {
                setIsSubmitted(true);
                toast.success("Feedback submitted! 🎁");
            } else {
                toast.error(res.data.message);
            }
        } catch (err) {
            toast.error("Feedback submission failed");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSubmitted) {
        return (
            <div className="px-4 sm:px-8 lg:px-32 py-20 text-center animate-fadeIn">
                <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-8 shadow-inner">🏆</div>
                <h1 className="text-4xl font-black uppercase tracking-widest mb-4">You're Amazing!</h1>
                <p className="text-gray-400 text-xs font-black uppercase tracking-[0.3em] mb-12">Your feedback helps us evolve</p>

                <div className="max-w-md mx-auto bg-black p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-rose-600 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] mb-4 opacity-40">Your Loyalty Reward</p>
                    <h3 className="text-2xl font-black mb-6">GRAB 20% OFF</h3>
                    <div className="border-2 border-dashed border-rose-600 p-6 rounded-2xl mb-8 group-hover:scale-105 transition-transform bg-white/5">
                        <span className="text-3xl font-black tracking-widest text-rose-500">THANKYOU20</span>
                    </div>
                    <button
                        onClick={() => navigate('/collection')}
                        className="w-full bg-rose-600 text-white font-black uppercase tracking-widest text-xs py-4 rounded-full hover:bg-rose-700 transition shadow-lg shadow-rose-900/40"
                    >
                        Use Now
                    </button>
                    <p className="text-[8px] font-bold text-white/30 mt-6 uppercase tracking-widest">Code also sent to your registered email</p>
                </div>
            </div>
        );
    }

    return (
        <div className="px-4 sm:px-8 lg:px-32 py-10">
            <Title text1={"YOUR"} text2={"FEEDBACK"} />
            <p className="text-center text-xs font-black uppercase tracking-[0.3em] text-gray-400 -mt-6 mb-16">Help us perfectionize your experience</p>

            <form onSubmit={handleSubmit} className="max-w-2xl mx-auto bg-white p-8 sm:p-12 rounded-[3.5rem] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.05)] border border-gray-50">
                <div className="space-y-10">
                    {/* Rating Blocks */}
                    {[
                        { key: 'quality', label: 'Product Quality', icon: '💎' },
                        { key: 'fit', label: 'True to Size / Fit', icon: '📏' },
                        { key: 'comfort', label: 'Daily Comfort', icon: '☁️' },
                        { key: 'delivery', label: 'Delivery Speed', icon: '🚚' },
                        { key: 'overall', label: 'Overall Satisfaction', icon: '⭐' }
                    ].map((item) => (
                        <div key={item.key} className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 group">
                            <div className="flex items-center gap-3">
                                <span className="text-xl grayscale group-hover:grayscale-0 transition-all">{item.icon}</span>
                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-black transition-colors">{item.label}</p>
                            </div>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map((val) => (
                                    <button
                                        key={val}
                                        type="button"
                                        onClick={() => handleRating(item.key, val)}
                                        className={`w-10 h-10 rounded-full flex items-center justify-center font-black transition-all ${ratings[item.key] >= val ? 'bg-black text-white shadow-lg scale-110' : 'bg-gray-50 text-gray-300 hover:bg-gray-100'
                                            }`}
                                    >
                                        {val}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}

                    <div className="pt-6 border-t border-gray-100">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-4">Detailed Review (Optional)</label>
                        <textarea
                            value={review}
                            onChange={(e) => setReview(e.target.value)}
                            placeholder="Tell us what you loved or what we can fix..."
                            className="w-full bg-gray-50 border-none rounded-3xl p-6 text-sm font-medium focus:ring-2 focus:ring-black/5 h-40 resize-none transition-all placeholder:text-gray-300"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-black text-white font-black uppercase tracking-widest text-sm py-5 rounded-full hover:bg-rose-600 transition shadow-[0_15px_30px_-5px_rgba(0,0,0,0.2)] active:scale-95 disabled:opacity-20 flex items-center justify-center gap-3"
                    >
                        {isSubmitting ? "Submitting Experience..." : "Unlock 20% Discount Reward"}
                        <span className="text-lg">🎁</span>
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Feedback;
