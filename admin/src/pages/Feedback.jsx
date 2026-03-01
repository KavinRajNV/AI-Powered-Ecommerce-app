// admin/src/pages/Feedback.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { backendUrl } from '../config';
import { toast } from 'react-toastify';

const Feedback = ({ token }) => {
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchFeedback = async () => {
        try {
            const response = await axios.get(backendUrl + '/api/feedback/all', { headers: { token } });
            if (response.data.success) {
                setFeedbacks(response.data.feedback);
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.log(error);
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFeedback();
    }, [token]);

    const getRatingColor = (rating) => {
        if (rating >= 4) return 'text-green-600';
        if (rating >= 3) return 'text-yellow-600';
        return 'text-red-600';
    };

    if (loading) return <div className="p-8">Loading Feedback...</div>;

    return (
        <div className="p-8">
            <h1 className="text-2xl font-black uppercase tracking-widest mb-8">Customer Intelligence <span className="text-gray-400 font-medium">/ Reviews</span></h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {feedbacks.map((f, index) => (
                    <div key={index} className="bg-white border rounded-[2rem] p-6 shadow-sm hover:shadow-md transition relative flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Order #{f.orderId.slice(-8).toUpperCase()}</p>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{new Date(f.date).toLocaleDateString()}</p>
                                </div>
                                <div className="bg-black text-white px-3 py-1 rounded-full text-[10px] font-black">
                                    {f.ratings.overall}/5
                                </div>
                            </div>

                            <p className="text-sm font-medium text-gray-700 italic border-l-4 border-gray-100 pl-4 mb-6 line-clamp-3">
                                "{f.review || "No written review provided."}"
                            </p>

                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    { label: 'Quality', val: f.ratings.quality },
                                    { label: 'Fit', val: f.ratings.fit },
                                    { label: 'Comfort', val: f.ratings.comfort },
                                    { label: 'Delivery', val: f.ratings.delivery }
                                ].map((item, idx) => (
                                    <div key={idx} className="bg-gray-50 p-3 rounded-xl">
                                        <p className="text-[8px] font-black uppercase tracking-wider text-gray-400 mb-1">{item.label}</p>
                                        <p className={`text-xs font-black ${getRatingColor(item.val)}`}>{item.val}/5</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-300">Customer ID: {f.userId.slice(-6)}</span>
                            <button className="text-[10px] font-black uppercase tracking-widest text-rose-600 hover:scale-110 transition">Reply</button>
                        </div>
                    </div>
                ))}
            </div>

            {feedbacks.length === 0 && (
                <div className="bg-white border-2 border-dashed rounded-[2rem] p-20 text-center">
                    <p className="text-gray-400 font-bold">No feedback received yet.</p>
                </div>
            )}
        </div>
    );
};

export default Feedback;
