// admin/src/pages/ReturnExchanges.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { backendUrl } from '../config';
import { toast } from 'react-toastify';

const ReturnExchanges = ({ token }) => {
    const [returns, setReturns] = useState([]);
    const [exchanges, setExchanges] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchRequests = async () => {
        try {
            const response = await axios.get(backendUrl + '/api/order/requests', { headers: { token } });
            if (response.data.success) {
                setReturns(response.data.returns);
                setExchanges(response.data.exchanges);
            }
        } catch (error) {
            console.log(error);
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, [token]);

    const handleStatusUpdate = async (requestId, type, status) => {
        try {
            const response = await axios.post(backendUrl + '/api/order/request-status', { requestId, type, status }, { headers: { token } });
            if (response.data.success) {
                toast.success(response.data.message);
                fetchRequests();
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.log(error);
            toast.error(error.message);
        }
    };

    if (loading) return <div className="p-8">Loading requests...</div>;

    return (
        <div className="p-8">
            <h1 className="text-2xl font-black uppercase tracking-widest mb-8">Post-Order <span className="text-gray-400 font-medium">/ Requests</span></h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* RETURNS COLUMN */}
                <div className="space-y-6">
                    <h2 className="text-rose-600 font-black uppercase tracking-widest text-xs mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse"></span>
                        Return Requests ({returns.length})
                    </h2>
                    {returns.map((item, index) => (
                        <div key={index} className="bg-white border rounded-[2rem] p-6 shadow-sm">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 text-rose-600">PENDING RETURN</p>
                                    <h4 className="font-bold text-gray-900">Order #{item.orderId.slice(-8).toUpperCase()}</h4>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${item.status === 'pending' ? 'bg-yellow-50 text-yellow-600' :
                                    item.status === 'approved' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                                    }`}>
                                    {item.status}
                                </div>
                            </div>
                            <p className="text-xs font-bold text-gray-500 mb-4 bg-gray-50 p-4 rounded-xl">Reason: <span className="text-gray-900 font-medium">{item.reason}</span></p>

                            {item.status === 'pending' && (
                                <div className="flex gap-2">
                                    <button onClick={() => handleStatusUpdate(item._id, 'return', 'approved')} className="flex-1 bg-black text-white text-[10px] font-black uppercase py-3 rounded-full hover:bg-green-600 transition">Approve</button>
                                    <button onClick={() => handleStatusUpdate(item._id, 'return', 'rejected')} className="flex-1 border text-[10px] font-black uppercase py-3 rounded-full hover:bg-red-50 hover:text-red-600 transition">Reject</button>
                                </div>
                            )}
                        </div>
                    ))}
                    {returns.length === 0 && <p className="text-xs text-gray-300 font-bold text-center py-10">No pending returns</p>}
                </div>

                {/* EXCHANGES COLUMN */}
                <div className="space-y-6">
                    <h2 className="text-blue-600 font-black uppercase tracking-widest text-xs mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
                        Exchange Requests ({exchanges.length})
                    </h2>
                    {exchanges.map((item, index) => (
                        <div key={index} className="bg-white border rounded-[2rem] p-6 shadow-sm">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 text-blue-600">PENDING EXCHANGE (Size {item.newSize})</p>
                                    <h4 className="font-bold text-gray-900">Order #{item.orderId.slice(-8).toUpperCase()}</h4>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${item.status === 'pending' ? 'bg-yellow-50 text-yellow-600' :
                                    item.status === 'approved' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                                    }`}>
                                    {item.status}
                                </div>
                            </div>
                            <p className="text-xs font-bold text-gray-500 mb-4 bg-gray-50 p-4 rounded-xl">Reason: <span className="text-gray-900 font-medium">{item.reason}</span></p>

                            {item.status === 'pending' && (
                                <div className="flex gap-2">
                                    <button onClick={() => handleStatusUpdate(item._id, 'exchange', 'approved')} className="flex-1 bg-black text-white text-[10px] font-black uppercase py-3 rounded-full hover:bg-green-600 transition">Approve</button>
                                    <button onClick={() => handleStatusUpdate(item._id, 'exchange', 'rejected')} className="flex-1 border text-[10px] font-black uppercase py-3 rounded-full hover:bg-red-50 hover:text-red-600 transition">Reject</button>
                                </div>
                            )}
                        </div>
                    ))}
                    {exchanges.length === 0 && <p className="text-xs text-gray-300 font-bold text-center py-10">No pending exchanges</p>}
                </div>
            </div>
        </div>
    );
};

export default ReturnExchanges;
