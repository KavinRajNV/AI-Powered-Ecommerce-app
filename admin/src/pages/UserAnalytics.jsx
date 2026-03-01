import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { backendUrl, currency } from '../config';
import { toast } from 'react-toastify';
import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const COLORS = ['#e11d48', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#6366f1'];

const UserAnalytics = ({ token }) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${backendUrl}/api/analytics/users`, { headers: { token } });
            if (response.data.success) {
                setData(response.data);
            }
        } catch (error) {
            console.error("Analytics Fetch Error:", error);
            toast.error("Failed to load user intelligence data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchAnalytics();
    }, [token]);

    const formatForChart = (obj) => {
        return Object.keys(obj).map(key => ({
            name: key.toUpperCase(),
            value: obj[key]
        }));
    };

    const getTopCategory = (obj) => {
        if (!obj || Object.keys(obj).length === 0) return "N/A";
        return Object.keys(obj).reduce((a, b) => obj[a] > obj[b] ? a : b);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-600"></div>
            </div>
        );
    }

    if (!data) return <div className="p-10 text-center">No data available</div>;

    const insights = [
        { label: "Top Skin Tone", value: getTopCategory(data.skinToneCount), icon: "🎨" },
        { label: "Top Body Type", value: getTopCategory(data.bodyTypeCount), icon: "👕" },
        { label: "Top Gender", value: getTopCategory(data.genderCount), icon: "👥" },
        { label: "Top Age Group", value: getTopCategory(data.ageGroupCount), icon: "📅" },
    ];

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-800 tracking-tight">User Intelligence Dashboard</h1>
                    <p className="text-gray-500 font-medium">Data-driven demographics & style insights</p>
                </div>
                <button
                    onClick={fetchAnalytics}
                    className="bg-white border border-gray-200 px-4 py-2 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition shadow-sm"
                >
                    Refresh Data
                </button>
            </div>

            {/* Key Insights Header */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {insights.map((insight, idx) => (
                    <div key={idx} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 hover:scale-105 transition-all duration-300">
                        <div className="text-2xl mb-2">{insight.icon}</div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">{insight.label}</p>
                        <p className="text-xl font-black text-gray-800 uppercase">{insight.value}</p>
                    </div>
                ))}
            </div>

            {/* AI Suggestion Card */}
            <div className="bg-gradient-to-r from-rose-50 to-blue-50 p-6 rounded-[2rem] border border-rose-100 flex items-start gap-5">
                <div className="bg-white w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm">💡</div>
                <div>
                    <h3 className="text-lg font-black text-gray-800 uppercase tracking-tight">AI Business Suggestion</h3>
                    <p className="text-gray-600 font-medium leading-relaxed">
                        {getTopCategory(data.bodyTypeCount) === 'average'
                            ? "👉 Focus on Regular Fit products — majority of your users are Average body type."
                            : "👉 Diversity in sizing is key — your user base shows varied body types."}
                        <br />
                        {getTopCategory(data.ageGroupCount) === '18-25'
                            ? "👉 Stock more Gen-Z trendy streetwear — your primary audience is in the 18-25 age range."
                            : "👉 Curate more classic and formal collections for your mature audience."}
                    </p>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Skin Tone Chart */}
                <ChartSection
                    title="Skin Tone Distribution"
                    data={formatForChart(data.skinToneCount)}
                    insight={`Most users have ${getTopCategory(data.skinToneCount)} skin tone`}
                />

                {/* Body Type Chart */}
                <ChartSection
                    title="Body Type Distribution"
                    data={formatForChart(data.bodyTypeCount)}
                    insight={`Majority users are ${getTopCategory(data.bodyTypeCount)} body type`}
                />

                {/* Gender Chart */}
                <ChartSection
                    title="Gender Distribution"
                    data={formatForChart(data.genderCount)}
                    insight={`${getTopCategory(data.genderCount)} audience is dominant`}
                />

                {/* Age Group Chart */}
                <ChartSection
                    title="Age Group Distribution"
                    data={formatForChart(data.ageGroupCount)}
                    insight={`The ${getTopCategory(data.ageGroupCount)} segment is your largest demographic`}
                />
            </div>
        </div>
    );
};

const ChartSection = ({ title, data, insight }) => (
    <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-50 flex flex-col items-center">
        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-6 w-full text-center">{title}</h3>
        <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                    />
                    <Legend iconType="circle" />
                </PieChart>
            </ResponsiveContainer>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-50 w-full text-center">
            <p className="text-gray-700 font-bold">📢 {insight}</p>
        </div>
    </div>
);

export default UserAnalytics;
