import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { backendUrl, currency } from '../config';
import { toast } from 'react-toastify';

const InventoryAI = ({ token }) => {
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchInventoryInsights = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${backendUrl}/api/inventory/insights`, { headers: { token } });
            if (response.data.success) {
                setInventory(response.data.insights || []);
            }
        } catch (error) {
            console.error("Inventory Insight Error:", error);
            toast.error("Failed to load inventory insights");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchInventoryInsights();
    }, [token]);

    const getStatusStyles = (status) => {
        switch (status) {
            case 'hot': return 'bg-rose-50 text-rose-600 border-rose-100';
            case 'rising': return 'bg-amber-50 text-amber-600 border-amber-100';
            case 'dead': return 'bg-gray-50 text-gray-500 border-gray-100';
            default: return 'bg-blue-50 text-blue-600 border-blue-100';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'hot': return '🔥 HIGH DEMAND';
            case 'rising': return '📈 RISING TREND';
            case 'dead': return '🧊 DEAD STOCK';
            default: return '✅ STABLE';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-20">
            <div>
                <h1 className="text-3xl font-black text-gray-800 tracking-tight flex items-center gap-3">
                    <span className="text-4xl text-rose-600">📦</span> Inventory Intelligence
                </h1>
                <p className="text-gray-500 font-medium">Auto-restock logic & demand forecasting engine</p>
            </div>

            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-2xl text-rose-600">🔥</div>
                    <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Hot Items</p>
                        <h3 className="text-2xl font-black text-gray-800">{inventory.filter(i => i.status === 'hot').length}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-2xl text-amber-600">📈</div>
                    <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Rising Interest</p>
                        <h3 className="text-2xl font-black text-gray-800">{inventory.filter(i => i.status === 'rising').length}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-2xl text-gray-500">🧊</div>
                    <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Dead Stock</p>
                        <h3 className="text-2xl font-black text-gray-800">{inventory.filter(i => i.status === 'dead').length}</h3>
                    </div>
                </div>
            </div>

            {/* Inventory List */}
            <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Product</th>
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Velocity (7D)</th>
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">AI Suggestion</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {inventory.map((item, idx) => (
                                <tr key={idx} className="group hover:bg-gray-50 transition-colors">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <img src={(item.image && item.image[0]) || ""} alt="" className="w-12 h-12 rounded-xl object-cover bg-gray-100" />
                                            <div>
                                                <h4 className="font-bold text-gray-800 leading-none mb-1 group-hover:text-rose-600 transition-colors">{item.name || "Unnamed Product"}</h4>
                                                <p className="text-xs text-gray-400 font-medium">{item.category || "General"} • {currency}{item.price || 0}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <span className="font-black text-gray-800 text-lg">{item.stats?.last7Days || 0}</span>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Units sold</p>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black border ${getStatusStyles(item.status)}`}>
                                            {getStatusLabel(item.status)}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex flex-col items-end">
                                            {item.recommendation === 'restock' ? (
                                                <div className="animate-pulse">
                                                    <span className="text-rose-600 font-black text-lg">+{item.restockQty || 0} units</span>
                                                    <p className="text-[10px] font-bold text-rose-400 uppercase tracking-tighter">Immediate Reorder</p>
                                                </div>
                                            ) : item.recommendation === 'monitor' ? (
                                                <div>
                                                    <span className="text-amber-600 font-black text-lg">Monitor</span>
                                                    <p className="text-[10px] font-bold text-amber-400 uppercase tracking-tighter">Velocity Rising</p>
                                                </div>
                                            ) : item.recommendation === 'stop' ? (
                                                <div>
                                                    <span className="text-gray-400 font-black text-lg">Freeze</span>
                                                    <p className="text-[10px] font-bold text-gray-300 uppercase tracking-tighter">Liquidate stock</p>
                                                </div>
                                            ) : (
                                                <div>
                                                    <span className="text-green-600 font-black text-lg">Optimal</span>
                                                    <p className="text-[10px] font-bold text-green-400 uppercase tracking-tighter">Stock Sufficient</p>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {inventory.length === 0 && (
                    <div className="p-20 text-center">
                        <p className="text-gray-400 font-medium italic">No inventory analysis available yet. Start making sales to trigger AI insights!</p>
                    </div>
                )}
            </div>

            {/* Proactive Tip */}
            <div className="bg-rose-600 p-8 rounded-[2.5rem] shadow-xl text-white flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-[120px] opacity-10 translate-x-1/2 translate-y--1/2"></div>
                <div className="flex items-center gap-6 relative z-10">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center text-3xl">💡</div>
                    <div>
                        <h3 className="text-xl font-black tracking-tight">AI Restock Strategy</h3>
                        <p className="text-rose-100 font-medium">Our suggestions are based on 7-day velocity multiplication for a 3-week safety buffer.</p>
                    </div>
                </div>
                <button
                    onClick={fetchInventoryInsights}
                    className="bg-white text-rose-600 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-105 active:scale-95 transition-all relative z-10 shadow-lg"
                >
                    Recalibrate Engine
                </button>
            </div>
        </div>
    );
};

export default InventoryAI;
