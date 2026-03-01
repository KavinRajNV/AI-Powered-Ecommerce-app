import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { backendUrl, currency } from '../config';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { toast } from 'react-toastify';

const Dashboard = ({ token }) => {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        totalUsers: 0,
        totalProducts: 0,
        todayOrders: 0,
        todayRevenue: 0,
        conversionRate: 0,
        topProducts: []
    });
    const [trendData, setTrendData] = useState([]);
    const [distributionData, setDistributionData] = useState([]);
    const [feedbackStats, setFeedbackStats] = useState({ avgRating: 0, totalFeedback: 0, alerts: [] });
    const [loading, setLoading] = useState(true);

    const COLORS = ['#e11d48', '#fb7185', '#fda4af', '#fff1f2', '#f43f5e'];

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [statsRes, trendRes, distRes, feedbackRes] = await Promise.all([
                axios.get(`${backendUrl}/api/admin/stats`),
                axios.get(`${backendUrl}/api/admin/sales-trend`),
                axios.get(`${backendUrl}/api/admin/category-distribution`),
                axios.get(`${backendUrl}/api/feedback/all`, { headers: { token } })
            ]);

            if (statsRes.data.success) {
                setStats(statsRes.data);
            }
            if (trendRes.data.success) {
                setTrendData(trendRes.data.trend);
            }
            if (distRes.data.success) {
                setDistributionData(distRes.data.distribution);
            }
            if (feedbackRes.data.success) {
                const feeds = feedbackRes.data.feedback || [];
                const avg = feeds.length > 0 ? (feeds.reduce((acc, f) => acc + f.ratings.overall, 0) / feeds.length).toFixed(1) : 0;
                const alerts = feeds.filter(f => f.ratings.overall < 3).slice(0, 3);
                setFeedbackStats({ avgRating: avg, totalFeedback: feeds.length, alerts });
            }
        } catch (error) {
            console.error("Dashboard Data Fetch Error:", error);
            toast.error("Failed to load dashboard statistics");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchDashboardData();
        }
    }, [token]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-rose-100 border-t-rose-600 rounded-full animate-spin"></div>
                    <p className="text-gray-500 font-medium animate-pulse">Loading dashboard intelligence...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-fadeIn pb-20">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-black text-gray-800 tracking-tight">Executive Dashboard</h1>
                    <p className="text-gray-500 mt-1 font-medium italic">Real-time business intelligence and performance mapping.</p>
                </div>
                <div className="bg-white px-4 py-2 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Live Sync</span>
                </div>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Revenue" value={`${currency}${stats.totalRevenue.toLocaleString()}`} icon="💰" color="text-emerald-600" bgColor="bg-emerald-50" />
                <StatCard title="Orders Today" value={stats.todayOrders} icon="⚡️" color="text-rose-600" bgColor="bg-rose-50" />
                <StatCard title="Conversion Rate" value={`${stats.conversionRate}%`} icon="📈" color="text-blue-600" bgColor="bg-blue-50" />
                <StatCard title="Total Users" value={stats.totalUsers} icon="👥" color="text-purple-600" bgColor="bg-purple-50" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Sales Analytics Chart */}
                <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-10">
                        <h2 className="text-xl font-black text-gray-800 uppercase tracking-tighter">Sales Analytics</h2>
                        <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                            Revenue Trend
                        </div>
                    </div>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trendData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 900 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 900 }} tickFormatter={(val) => `${currency}${val}`} />
                                <Tooltip contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: '900', fontSize: '10px' }} />
                                <Line type="monotone" dataKey="sales" stroke="#e11d48" strokeWidth={5} dot={{ r: 4, fill: '#e11d48', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8, strokeWidth: 0 }} animationDuration={2000} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Category Distribution (Pie Chart) */}
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col">
                    <h2 className="text-xl font-black text-gray-800 uppercase tracking-tighter mb-10 text-center">Department Focus</h2>
                    <div className="flex-1 min-h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={distributionData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                                    {distributionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontWeight: '900', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Customer Sentiment & Intelligence */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-black text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
                    <div className="absolute -right-10 -top-10 w-40 h-40 bg-rose-600 rounded-full blur-[80px] opacity-20 group-hover:opacity-40 transition-opacity"></div>
                    <div className="relative z-10">
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] mb-4 opacity-40">Sentiment Analysis</p>
                        <div className="flex items-end gap-4 mb-8">
                            <h2 className="text-6xl font-black tracking-tighter">{feedbackStats.avgRating}</h2>
                            <div className="pb-2">
                                <p className="text-rose-500 font-black text-xs uppercase tracking-widest">Average Store Rating</p>
                                <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest">Based on {feedbackStats.totalFeedback} Reviews</p>
                            </div>
                        </div>
                        <div className="flex gap-2 mb-8">
                            {[1, 2, 3, 4, 5].map(star => (
                                <span key={star} className={`text-2xl ${star <= Math.round(feedbackStats.avgRating) ? 'text-rose-500' : 'text-white/10'}`}>★</span>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                    <h2 className="text-xl font-black text-gray-800 uppercase tracking-tighter mb-6 flex items-center gap-2">
                        <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                        Dissatisfaction Alerts
                    </h2>
                    <div className="space-y-4">
                        {feedbackStats.alerts.length > 0 ? feedbackStats.alerts.map((alert, idx) => (
                            <div key={idx} className="flex items-center justify-between p-4 bg-red-50 rounded-2xl border border-red-100">
                                <div className="flex-1">
                                    <p className="text-[9px] font-black text-red-400 uppercase tracking-widest">Order #{alert.orderId.slice(-8).toUpperCase()}</p>
                                    <p className="text-xs font-bold text-red-900 line-clamp-1">"{alert.review}"</p>
                                </div>
                                <span className="bg-red-500 text-white px-2 py-1 rounded-lg text-[10px] font-black ml-4">{alert.ratings.overall}/5</span>
                            </div>
                        )) : (
                            <div className="py-8 text-center bg-gray-50 rounded-2xl border border-dashed">
                                <p className="text-gray-400 text-xs font-bold italic">No critical quality alerts detected.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Top Products Performance Table */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                <div className="flex items-center gap-4 mb-10">
                    <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-xl">🏆</div>
                    <h2 className="text-xl font-black text-gray-800 uppercase tracking-tighter">High Performance Assets</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                                <th className="pb-6">Product Information</th>
                                <th className="pb-6">Units Sold</th>
                                <th className="pb-6 text-right">Revenue Generated</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {stats.topProducts.map((p, idx) => (
                                <tr key={idx} className="group hover:bg-gray-50/50 transition-all duration-300">
                                    <td className="py-6 pr-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-14 h-14 rounded-2xl overflow-hidden bg-gray-50 flex-shrink-0 shadow-sm transition-transform group-hover:scale-110">
                                                <img src={p.image} alt="" className="w-full h-full object-cover" />
                                            </div>
                                            <p className="font-black text-gray-800 text-sm tracking-tight">{p.name}</p>
                                        </div>
                                    </td>
                                    <td className="py-6">
                                        <div className="flex flex-col">
                                            <span className="font-black text-gray-700">{p.quantity} Units</span>
                                            <span className="text-[9px] font-bold text-gray-300 uppercase tracking-widest">Global Volume</span>
                                        </div>
                                    </td>
                                    <td className="py-6 text-right">
                                        <span className="font-black text-rose-600 text-lg tracking-tighter">{currency}{p.revenue.toLocaleString()}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon, color, bgColor }) => (
    <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col gap-6 hover:translate-y-[-5px] hover:shadow-xl transition-all duration-500 group overflow-hidden relative">
        <div className={`absolute -right-4 -bottom-4 text-8xl opacity-5 grayscale transition-all group-hover:grayscale-0 group-hover:scale-110`}>{icon}</div>
        <div className={`w-14 h-14 ${bgColor} rounded-2xl flex items-center justify-center text-2xl shadow-inner relative z-10`}>
            {icon}
        </div>
        <div className="relative z-10">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] leading-none mb-2">{title}</p>
            <p className={`text-3xl font-black ${color} tracking-tighter`}>{value}</p>
        </div>
    </div>
);

export default Dashboard;
