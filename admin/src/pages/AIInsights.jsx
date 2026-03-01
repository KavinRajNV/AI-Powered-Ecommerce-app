import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { backendUrl } from '../config';
import { toast } from 'react-toastify';
import ReactMarkdown from 'react-markdown';

const AIInsights = ({ token }) => {
    const [insights, setInsights] = useState("");
    const [loading, setLoading] = useState(false);
    const [hasGenerated, setHasGenerated] = useState(false);

    const generateInsights = async () => {
        try {
            setLoading(true);
            setInsights("");
            const response = await axios.get(`${backendUrl}/api/ai/insights`, { headers: { token } });
            if (response.data.success) {
                setInsights(response.data.insights);
                setHasGenerated(true);
                toast.success("Analysis Complete!");
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error("AI Insights Error:", error);
            toast.error("Failed to generate AI insights. Check API key.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-gray-800 tracking-tight flex items-center gap-3">
                        <span className="text-4xl">🧠</span> AI Business Insights
                    </h1>
                    <p className="text-gray-500 font-medium">Strategic intelligence powered by GPT-4o-mini</p>
                </div>

                <button
                    onClick={generateInsights}
                    disabled={loading}
                    className={`
                        px-8 py-4 rounded-2xl font-black text-white shadow-lg transition-all active:scale-95 flex items-center gap-3
                        ${loading
                            ? 'bg-rose-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-rose-600 to-rose-500 hover:shadow-rose-200 hover:translate-y-[-2px]'}
                    `}
                >
                    {loading ? (
                        <>
                            <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                            ANALYZING...
                        </>
                    ) : (
                        <>✨ GENERATE INSIGHTS</>
                    )}
                </button>
            </div>

            {!hasGenerated && !loading && (
                <div className="bg-white p-12 rounded-[2.5rem] border-2 border-dashed border-gray-100 flex flex-col items-center text-center space-y-4">
                    <div className="w-20 h-20 bg-rose-50 rounded-3xl flex items-center justify-center text-4xl shadow-inner">📊</div>
                    <h2 className="text-2xl font-black text-gray-800">Ready for Strategy?</h2>
                    <p className="text-gray-500 max-w-sm font-medium">
                        Click the button above to let AI analyze your sales, trends, and user demographics to provide actionable growth suggestions.
                    </p>
                </div>
            )}

            {loading && (
                <div className="bg-white p-20 rounded-[2.5rem] shadow-sm border border-gray-50 flex flex-col items-center space-y-6">
                    <div className="animate-bounce text-6xl">🔍</div>
                    <div className="text-center space-y-2">
                        <h3 className="text-xl font-black text-gray-800 animate-pulse">Analyzing your business DNA...</h3>
                        <p className="text-gray-400 font-medium">This usually takes about 5-10 seconds</p>
                    </div>
                    <div className="w-full max-w-xs bg-gray-100 h-2 rounded-full overflow-hidden">
                        <div className="bg-rose-600 h-full animate-[loading_2s_ease-in-out_infinite]" style={{ width: '60%' }}></div>
                    </div>
                </div>
            )}

            {insights && (
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-6 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-3 h-3 rounded-full bg-red-400"></div>
                            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                            <div className="w-3 h-3 rounded-full bg-green-400"></div>
                            <span className="ml-4 text-xs font-black text-gray-400 uppercase tracking-widest">Growth Strategy Report</span>
                        </div>
                        <span className="text-[10px] bg-rose-600 text-white px-3 py-1 rounded-full font-black">LIVE AI ANALYSIS</span>
                    </div>

                    <div className="p-8 md:p-12 prose prose-rose max-w-none prose-headings:font-black prose-headings:tracking-tight prose-p:text-gray-600 prose-p:leading-relaxed prose-li:text-gray-600">
                        <ReactMarkdown>{insights}</ReactMarkdown>
                    </div>

                    <div className="bg-gray-50 p-6 border-t border-gray-100 text-center">
                        <p className="text-xs text-gray-400 font-bold italic">
                            Artificial Intelligence can provide high-level suggestions. Always verify critical metrics manually.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AIInsights;
