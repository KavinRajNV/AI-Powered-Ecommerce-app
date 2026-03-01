import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { backendUrl } from '../config';
import { toast } from 'react-toastify';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const Predictions = ({ token }) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchPredictions = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${backendUrl}/api/predict/sales`, { headers: { token } });
            if (response.data.success) {
                setData(response.data);
            } else if (response.data.message === "Not enough historical data points.") {
                setData({ error: "Need at least 5 days of sales data to generate accurate AI predictions." });
            }
        } catch (error) {
            console.error("Prediction Fetch Error:", error);
            toast.error("Failed to load sales predictions");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchPredictions();
    }, [token]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-600"></div>
            </div>
        );
    }

    if (!data || data.error) {
        return (
            <div className="p-12 bg-white rounded-[2.5rem] border-2 border-dashed border-gray-100 flex flex-col items-center text-center space-y-4 max-w-2xl mx-auto shadow-sm">
                <div className="text-5xl">⏳</div>
                <h2 className="text-2xl font-black text-gray-800 tracking-tight">Data Warming Up...</h2>
                <p className="text-gray-500 font-medium leading-relaxed">
                    {data?.error || "We're gathering historical data to calibrate our prediction engine. Please check back after you've made a few more sales across different days."}
                </p>
            </div>
        );
    }

    // Combine Historical and Predictions for the chart
    const chartData = [
        ...data.historicalData.map(d => ({ name: d.date, revenue: d.revenue, type: 'Historical' })),
        ...data.predictions.map((p, i) => ({
            name: `Day ${i + 1} (F)`,
            predicted: p.predictedRevenue,
            type: 'Forecast'
        }))
    ];

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-800 tracking-tight flex items-center gap-3">
                        <span className="text-4xl text-rose-600">🚀</span> Revenue Forecasting
                    </h1>
                    <p className="text-gray-500 font-medium">AI-driven sales predictions & anomaly detection</p>
                </div>
                <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
                    <span className="text-xs font-black text-gray-400 uppercase tracking-widest pl-2">Trend Status:</span>
                    <span className={`px-4 py-1.5 rounded-xl font-black text-sm ${data.trend === 'Upward' ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}>
                        {data.trend === 'Upward' ? '↗ UPWARD GROWTH' : '↘ DOWNWARD TREND'}
                    </span>
                </div>
            </div>

            {/* Prediction Chart Area */}
            <div className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-gray-100">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest leading-none">Historical vs. Forecasted Revenue</h3>
                    <div className="flex gap-4">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-gray-200"></div>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Past Revenue</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-rose-600"></div>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">AI Prediction</span>
                        </div>
                    </div>
                </div>

                <div className="w-full h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#9ca3af', fontWeight: 600, fontSize: 10 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#9ca3af', fontWeight: 600, fontSize: 10 }}
                                tickFormatter={(val) => `₹${val}`}
                            />
                            <Tooltip
                                contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
                                itemStyle={{ fontWeight: 800, color: '#e11d48' }}
                            />
                            <Line
                                type="monotone"
                                dataKey="revenue"
                                stroke="#d1d5db"
                                strokeWidth={4}
                                dot={{ r: 6, fill: '#d1d5db', strokeWidth: 0 }}
                                activeDot={{ r: 8, strokeWidth: 0 }}
                            />
                            <Line
                                type="monotone"
                                dataKey="predicted"
                                stroke="#e11d48"
                                strokeWidth={4}
                                strokeDasharray="8 8"
                                dot={{ r: 6, fill: '#e11d48', strokeWidth: 0 }}
                                activeDot={{ r: 8, strokeWidth: 0 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Next 7 Days Cards */}
            <div className="space-y-6">
                <h3 className="text-xl font-black text-gray-800 tracking-tight">Next 7 Days Forecast 📅</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                    {data.predictions.map((p, idx) => (
                        <div key={idx} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 group hover:shadow-lg hover:translate-y-[-4px] transition-all duration-300">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Day {idx + 1}</p>
                            <h4 className="text-xl font-black text-gray-800">₹{p.predictedRevenue.toLocaleString()}</h4>
                            <div className="mt-3 w-full bg-rose-50 h-1 rounded-full overflow-hidden">
                                <div
                                    className="bg-rose-400 h-full transition-all duration-1000 ease-out"
                                    style={{ width: `${Math.min(100, (p.predictedRevenue / Math.max(...data.predictions.map(pred => pred.predictedRevenue))) * 100)}%` }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Alert Center */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-8 rounded-[2.5rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-rose-600 rounded-full blur-[120px] opacity-20 translate-x-1/2 translate-y--1/2"></div>
                <div className="flex items-center gap-6 relative z-10 text-center md:text-left">
                    <div className="w-16 h-16 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center text-3xl border border-white/10 shadow-inner">📬</div>
                    <div>
                        <h3 className="text-xl font-black tracking-tight">Automated AI Monitoring</h3>
                        <p className="text-gray-400 font-medium">We're scanning your store every 6 hours for anomalies.</p>
                    </div>
                </div>
                <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-3xl backdrop-blur-md relative z-10 text-center md:text-right">
                    <p className="text-[10px] font-black text-rose-400 uppercase tracking-[0.2em] mb-1 leading-none">Status</p>
                    <p className="font-bold">Alerts Active • {process.env.Email || "admin@forever.com"}</p>
                </div>
            </div>
        </div>
    );
};

export default Predictions;
