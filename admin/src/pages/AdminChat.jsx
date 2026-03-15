import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { backendUrl } from '../config';
import { toast } from 'react-toastify';

const AdminChat = ({ token }) => {
    const [messages, setMessages] = useState([
        { role: 'ai', text: "Hello Admin! I'm your Business Intelligence Assistant. Ask me about your revenue, top categories, or customer trends.", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const chatEndRef = useRef(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, loading]);

    const handleSend = async (e) => {
        if (e) e.preventDefault();
        if (!input.trim() || loading) return;

        const userMessage = { role: 'user', text: input.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
        setMessages(prev => [...prev, userMessage]);
        const currentInput = input;
        setInput("");
        setLoading(true);

        try {
            const response = await axios.post(`${backendUrl}/api/admin-ai/chat`, { message: currentInput }, { headers: { token } });
            if (response.data.success) {
                const aiMessage = { role: 'ai', text: response.data.reply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
                setMessages(prev => [...prev, aiMessage]);
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error("Admin Chat Error:", error);
            toast.error("AI is currently unavailable.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-[calc(100vh-160px)] flex flex-col space-y-2 lg:space-y-4 p-2 lg:p-4">
            <div className="flex items-center justify-between px-2 lg:px-4 flex-shrink-0">
                <div className="min-w-0">
                    <h1 className="text-2xl lg:text-3xl font-black text-gray-800 tracking-tight flex items-center gap-2 lg:gap-3">
                        <span className="text-3xl lg:text-4xl">💬</span> <span className="truncate">Admin AI Consultant</span>
                    </h1>
                    <p className="text-gray-500 font-medium text-xs lg:text-sm mt-1">Real-time business intelligence via natural language</p>
                </div>
                <div className="hidden md:flex items-center gap-2 bg-green-50 px-2 lg:px-3 py-1 rounded-full border border-green-100 flex-shrink-0">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-[9px] lg:text-[10px] font-black text-green-700 uppercase tracking-tighter whitespace-nowrap">Live Connection</span>
                </div>
            </div>

            {/* Chat Window */}
            <div className="flex-1 bg-white rounded-lg lg:rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col overflow-hidden relative min-h-0">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#e11d48 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

                <div className="flex-1 overflow-y-auto p-3 lg:p-10 space-y-4 lg:space-y-6 custom-scrollbar relative z-10 min-h-0">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[90%] md:max-w-[80%] lg:max-w-[70%] group flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                <div className={`
                                    px-4 lg:px-6 py-3 lg:py-4 rounded-lg lg:rounded-3xl shadow-sm relative text-sm lg:text-base
                                    ${msg.role === 'user'
                                        ? 'bg-gradient-to-br from-rose-600 to-rose-500 text-white rounded-tr-none'
                                        : 'bg-gray-50 text-gray-800 rounded-tl-none border border-gray-100'}
                                `}>
                                    <p className="font-medium leading-relaxed whitespace-pre-wrap break-words">{msg.text}</p>
                                </div>
                                <span className="text-[8px] lg:text-[10px] font-bold text-gray-400 mt-1 lg:mt-2 px-2 uppercase tracking-widest">{msg.role === 'user' ? 'You' : 'AI Consultant'} • {msg.time}</span>
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div className="flex justify-start">
                            <div className="bg-gray-50 border border-gray-100 px-4 lg:px-6 py-3 lg:py-4 rounded-lg lg:rounded-3xl rounded-tl-none shadow-sm flex items-center gap-2">
                                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-3 lg:p-6 bg-white border-t border-gray-100 relative z-10 flex-shrink-0">
                    <form onSubmit={handleSend} className="relative flex items-center gap-2 lg:gap-3">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask me anything..."
                            className="flex-1 bg-gray-50 border-none rounded-lg lg:rounded-2xl px-3 lg:px-6 py-3 lg:py-4 text-sm lg:text-base text-gray-700 font-medium placeholder:text-gray-400 focus:ring-2 focus:ring-rose-500 outline-none transition-all"
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className={`
                                w-10 lg:w-14 h-10 lg:h-14 rounded-lg lg:rounded-2xl flex items-center justify-center text-lg lg:text-xl transition-all active:scale-90 flex-shrink-0
                                ${loading || !input.trim()
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-rose-600 text-white shadow-lg shadow-rose-200 hover:translate-y-[-2px]'}
                            `}
                        >
                            <svg className="w-5 lg:w-6 h-5 lg:h-6 rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                        </button>
                    </form>
                    <div className="mt-2 lg:mt-3 flex gap-2 lg:gap-4 overflow-x-auto pb-1 no-scrollbar">
                        {['Today Sales', 'Worst Category', 'Top Products', 'User Trends'].map((suggestion, idx) => (
                            <button
                                key={idx}
                                onClick={() => setInput(suggestion)}
                                className="whitespace-nowrap bg-gray-50 border border-gray-100 px-2 lg:px-3 py-1 lg:py-1.5 rounded-lg lg:rounded-xl text-[8px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition-all flex-shrink-0"
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            <style>{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #f3f4f6; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #e5e7eb; }
            `}</style>
        </div>
    );
};

export default AdminChat;
