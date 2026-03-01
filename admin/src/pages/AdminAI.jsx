import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { backendUrl, currency } from '../config';
import { toast } from 'react-toastify';
import ReactMarkdown from 'react-markdown';

const AdminAI = ({ token }) => {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Hello Admin! I am your **Agentic AI Analyst**. How can I help you grow your business today?' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [snapshot, setSnapshot] = useState(null);
    const scrollRef = useRef(null);

    const suggestions = [
        "Today's revenue?",
        "Top selling products?",
        "Which products need restock?",
        "Why sales dropped?",
        "Inventory health check?"
    ];

    const handleSendMessage = async (query) => {
        const question = query || input;
        if (!question.trim()) return;

        const userMessage = { role: 'user', content: question };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const response = await axios.post(`${backendUrl}/api/admin-agent/chat`, { question }, { headers: { token } });
            if (response.data.success) {
                setMessages(prev => [...prev, { role: 'assistant', content: response.data.reply }]);
                if (response.data.snapshot) setSnapshot(response.data.snapshot);
            }
        } catch (error) {
            console.error("AI Error:", error);
            toast.error("Assistant is busy. Try again soon.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, loading]);

    return (
        <div className="max-w-7xl mx-auto flex flex-col h-[calc(100vh-160px)] gap-6">
            <div className="flex flex-col md:flex-row gap-6 h-full">

                {/* Main Chat Interface */}
                <div className="flex-1 bg-white rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col overflow-hidden">
                    {/* Header */}
                    <div className="bg-rose-600 p-6 text-white flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl backdrop-blur-md">🤖</div>
                            <div>
                                <h2 className="font-black tracking-tight text-lg">AI Business Analyst</h2>
                                <p className="text-xs font-bold text-rose-100 uppercase tracking-widest leading-none">Agentic Decision Intelligence</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                            <span className="text-[10px] font-black tracking-tighter uppercase opacity-80 underline underline-offset-4 decoration-2">Connected to Database</span>
                        </div>
                    </div>

                    {/* Chat Area */}
                    <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 scroll-smooth bg-gray-50/50">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] p-5 rounded-3xl shadow-sm text-sm leading-relaxed ${msg.role === 'user'
                                        ? 'bg-rose-600 text-white rounded-tr-none font-medium'
                                        : 'bg-white text-gray-700 border border-gray-100 rounded-tl-none markdown-container'
                                    }`}>
                                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-white border border-gray-100 p-5 rounded-3xl rounded-tl-none shadow-sm flex items-center gap-3">
                                    <div className="flex gap-1">
                                        <div className="w-2 h-2 bg-rose-200 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                        <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                        <div className="w-2 h-2 bg-rose-600 rounded-full animate-bounce"></div>
                                    </div>
                                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Analyzing Live Data...</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Suggestions Area */}
                    <div className="px-6 py-4 bg-white border-t border-gray-50 overflow-x-auto whitespace-nowrap scrollbar-hide flex gap-2">
                        {suggestions.map((s, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSendMessage(s)}
                                className="px-4 py-2 bg-gray-50 hover:bg-rose-50 hover:text-rose-600 text-gray-500 rounded-xl text-xs font-bold border border-gray-100 transition-all uppercase tracking-tighter"
                            >
                                {s}
                            </button>
                        ))}
                    </div>

                    {/* Input Area */}
                    <div className="p-6 bg-white border-t border-gray-100">
                        <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex gap-4">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask your business analyst anything..."
                                className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl px-6 py-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-200 transition-all"
                            />
                            <button
                                disabled={loading}
                                className="bg-rose-600 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg disabled:opacity-50"
                            >
                                Send
                            </button>
                        </form>
                    </div>
                </div>

                {/* Sidebar Metrics Panel */}
                <div className="w-full md:w-80 space-y-6">
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 text-center relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] relative z-10 mb-2">Today's Pulse</p>
                        <h3 className="text-3xl font-black text-gray-800 relative z-10">{snapshot ? `${currency}${snapshot.today.toLocaleString()}` : "---"}</h3>
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black mt-4 relative z-10 ${snapshot ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-400'}`}>
                            {snapshot ? "LIVE" : "AWAITING QUESTION"}
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 relative overflow-hidden group">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Hot Product</p>
                        {snapshot ? (
                            <div>
                                <h4 className="font-black text-gray-800 leading-tight group-hover:text-rose-600 transition-colors uppercase italic">{snapshot.top}</h4>
                                <p className="text-[10px] font-bold text-gray-400 mt-2">Currently trending across all categories</p>
                            </div>
                        ) : (
                            <p className="text-xs text-gray-400 font-medium italic">Ask AI for top performers...</p>
                        )}
                    </div>

                    <div className="bg-gray-800 p-8 rounded-[2.5rem] shadow-xl text-white relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-rose-500 to-transparent"></div>
                        <h4 className="text-sm font-black tracking-tight mb-2">Agentic Reasoning</h4>
                        <p className="text-[10px] text-gray-400 font-medium leading-relaxed">This analyst combines sales velocity, inventory status, and revenue trends to provide human-like strategic advice.</p>
                        <div className="mt-6 flex items-center justify-between">
                            <span className="text-[9px] font-bold text-rose-400 uppercase tracking-widest italic decoration-2 underline">GPT-4o-mini Engine</span>
                            <div className="w-6 h-6 bg-white/10 rounded-lg flex items-center justify-center text-[10px]">🧠</div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdminAI;
