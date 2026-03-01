// src/components/AIAssistant.jsx
import React, { useState, useRef, useEffect, useContext } from 'react';
import { ShopContext } from '../context/ShopContext';
import { assets } from '../assets/frontend_assets/assets';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import io from 'socket.io-client';

const AIAssistant = () => {
    const { t } = useTranslation();
    const { isChatOpen, setIsChatOpen, backendUrl, currency, token, user } = useContext(ShopContext);

    const [input, setInput] = useState('');
    const [chatMessages, setChatMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [isThinking, setIsThinking] = useState(false);
    const [sizeSelection, setSizeSelection] = useState(null); // {id, sizes, product}
    const [chatMode, setChatMode] = useState('ai');
    const [socket, setSocket] = useState(null);

    const messagesEndRef = useRef(null);
    const userId = user?._id || localStorage.getItem('guest_id') || `guest_${Math.random().toString(36).substr(2, 9)}`;

    // Persistent storage for guest ID
    useEffect(() => {
        if (!user?._id && !localStorage.getItem('guest_id')) {
            localStorage.setItem('guest_id', userId);
        }
    }, [user, userId]);

    // Handle Contextual Product Queries
    useEffect(() => {
        const handleProductQuery = (e) => {
            const { query, product } = e.detail;
            const data = { userId, sender: 'user', text: query, type: 'product_context', productContext: product };
            socket.emit("send-message", data);
            setChatMessages(prev => [...prev, { ...data, timestamp: Date.now() }]);
            setIsThinking(true);
            setIsChatOpen(true);
        };
        window.addEventListener("ai-product-query", handleProductQuery);
        return () => window.removeEventListener("ai-product-query", handleProductQuery);
    }, [socket, userId, setIsChatOpen]);

    // Handle Style Profile Updates
    useEffect(() => {
        const handleStyleUpdate = (e) => {
            const { message, recommendations } = e.detail;
            const data = { userId, sender: 'user', text: message, recommendations };
            socket.emit("send-message", data);
            setChatMessages(prev => [...prev, { ...data, timestamp: Date.now() }]);
            setIsThinking(true);
            setIsChatOpen(true);
        };
        window.addEventListener("ai-style-update", handleStyleUpdate);
        return () => window.removeEventListener("ai-style-update", handleStyleUpdate);
    }, [socket, userId, setIsChatOpen]);

    // Initialize Socket
    useEffect(() => {
        const newSocket = io(backendUrl.replace('/api', '')); // Connect to base server
        setSocket(newSocket);

        newSocket.emit("join-user", { userId });

        newSocket.on("receive-message", (msg) => {
            setChatMessages(prev => [...prev, msg]);
            setIsTyping(false);
            setIsThinking(false);
        });

        newSocket.on("mode-switched", (data) => {
            setChatMode(data.mode);
        });

        return () => newSocket.close();
    }, [backendUrl, userId]);

    // Load History
    useEffect(() => {
        const loadHistory = async () => {
            try {
                const res = await axios.get(`${backendUrl}/api/chat-session/history/${userId}`);
                if (res.data.success) {
                    setChatMessages(res.data.messages || []);
                    setChatMode(res.data.mode || 'ai');
                }
            } catch (err) {
                console.error("History load error:", err);
            }
        };
        if (isChatOpen) loadHistory();
    }, [isChatOpen, backendUrl, userId]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [chatMessages, isTyping, isThinking]);

    const handleTyping = () => {
        if (socket) {
            socket.emit("typing", { userId, sender: 'user' });
        }
    };

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim() || !socket) return;

        // Get cart item IDs for exclusion
        const cartItems = user?.cartData || {};
        const excludeIds = Object.keys(cartItems);

        const data = { userId, sender: 'user', text: input, excludeIds };
        socket.emit("send-message", data);
        setChatMessages(prev => [...prev, { ...data, timestamp: Date.now() }]);
        setInput('');
        setIsThinking(true);
    };

    const switchMode = async (mode) => {
        try {
            const res = await axios.post(`${backendUrl}/api/chat-session/switch-mode`, { userId, mode });
            if (res.data.success) {
                setChatMode(mode);
                toast.info(mode === 'human' ? "Connecting to Support..." : "AI Assistant active");
            }
        } catch (err) {
            console.error("Switch Mode Error:", err);
            toast.error("Failed to switch mode");
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[999] flex flex-col items-end">
            {isChatOpen && (
                <div className="bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] rounded-[2.5rem] w-[90vw] sm:w-[420px] mb-4 border border-gray-100 overflow-hidden flex flex-col transition-all h-[650px] animate-fadeInUp">
                    {/* Premium Header */}
                    <div className="bg-black p-6 flex justify-between items-center text-white relative overflow-hidden">
                        <div className="flex items-center gap-4 relative z-10">
                            <div className="relative">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center overflow-hidden border-2 border-white/20 shadow-lg ${chatMode === 'ai' ? 'bg-rose-600' : 'bg-green-500'}`}>
                                    {chatMode === 'ai' ? (
                                        <img src={assets.chatbot_img} className="w-full h-full object-cover" alt="AI Agent" />
                                    ) : (
                                        <span className='text-xl'>Support</span>
                                    )}
                                </div>
                                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-black animate-pulse"></div>
                            </div>
                            <div>
                                <h3 className="font-black text-sm tracking-tight">{chatMode === 'ai' ? 'Personal Stylist' : 'Customer Support'}</h3>
                                <p className="text-[9px] opacity-40 uppercase tracking-[0.2em] font-black">
                                    {chatMode === 'ai' ? 'AI Matching System' : 'Support Online'}
                                </p>
                            </div>
                        </div>
                        <button onClick={() => setIsChatOpen(false)} className="hover:bg-white/10 rounded-full p-2 transition text-xl">✕</button>
                    </div>

                    {/* Chat Mode Status & Toggle */}
                    <div className='px-6 py-3 bg-gray-50 border-b border-gray-100 flex justify-between items-center'>
                        <div className='flex items-center gap-2'>
                            <span className={`w-1.5 h-1.5 rounded-full ${chatMode === 'ai' ? 'bg-rose-500' : 'bg-green-500'}`}></span>
                            <span className='text-[10px] font-black uppercase tracking-widest text-gray-400'>{chatMode} MODE</span>
                        </div>
                        {chatMode === 'ai' ? (
                            <button
                                onClick={() => switchMode('human')}
                                className='text-[9px] font-black uppercase tracking-widest bg-white border border-gray-200 px-3 py-1.5 rounded-full hover:border-black transition-colors shadow-sm'
                            >
                                Human Support
                            </button>
                        ) : (
                            <button
                                onClick={() => switchMode('ai')}
                                className='text-[9px] font-black uppercase tracking-widest bg-black text-white px-3 py-1.5 rounded-full hover:bg-rose-600 transition-colors shadow-sm'
                            >
                                AI Assistant
                            </button>
                        )}
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-6 bg-[#fcfcfc] space-y-6 scrollbar-hide">
                        {chatMessages.length === 0 && (
                            <div className='h-full flex flex-col items-center justify-center text-center opacity-30 select-none'>
                                <p className='text-xs font-black uppercase tracking-[0.3em] font-sans'>Vision Assistant</p>
                            </div>
                        )}

                        {chatMessages.map((msg, index) => (
                            <div key={index} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                                <div className={`max-w-[85%] px-5 py-3.5 rounded-[2rem] text-sm shadow-sm relative group ${msg.sender === 'user'
                                    ? 'bg-black text-white rounded-br-none'
                                    : msg.sender === 'ai' || msg.type === 'products' || msg.type === 'order'
                                        ? 'bg-white border border-gray-100 text-gray-800 rounded-bl-none'
                                        : 'bg-rose-50 border border-rose-100 text-rose-900 rounded-bl-none'
                                    }`}>
                                    <p className="leading-relaxed font-semibold">{msg.text || msg.message}</p>

                                    {/* Personalization Insights */}
                                    {msg.personalization && (
                                        <div className='mt-4 space-y-3 p-4 bg-gray-50 rounded-2xl border border-gray-100'>
                                            <p className='text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2'>Intelligence Data</p>
                                            <div className='flex flex-wrap gap-2'>
                                                {msg.personalization.colors?.map((c, i) => (
                                                    <span key={i} className='px-3 py-1 bg-white border border-gray-100 rounded-full text-[9px] font-bold text-gray-600 shadow-sm'>{c}</span>
                                                ))}
                                                {msg.personalization.styles?.map((s, i) => (
                                                    <span key={i} className='px-3 py-1 bg-black text-white rounded-full text-[9px] font-black uppercase tracking-widest shadow-lg shadow-black/10'>{s}</span>
                                                ))}
                                                {msg.personalization.fits?.map((f, i) => (
                                                    <span key={i} className='px-3 py-1 bg-rose-50 text-rose-600 border border-rose-100 rounded-full text-[9px] font-black uppercase tracking-widest'>{f} fit</span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Rich Product Cards */}
                                    {msg.products && msg.products.length > 0 && (
                                        <div className='flex gap-4 overflow-x-auto pb-4 mt-6 scrollbar-hide snap-x'>
                                            {msg.products.map((product, pIdx) => (
                                                <div key={pIdx} className='min-w-[180px] bg-gray-50 rounded-3xl p-3 border border-gray-100 snap-center transition-transform hover:scale-[1.02]'>
                                                    <img src={product.image} className='w-full h-32 object-cover rounded-2xl mb-3 shadow-sm' alt="" />
                                                    <h4 className='text-[10px] font-black line-clamp-1 uppercase tracking-tight mb-1'>{product.name}</h4>
                                                    <p className='text-rose-500 font-bold text-xs mb-3'>{currency}{product.price}</p>
                                                    <div className='flex gap-2'>
                                                        <button
                                                            onClick={() => {
                                                                if (product.sizes?.length > 1) {
                                                                    setSizeSelection({ product });
                                                                } else {
                                                                    const event = new CustomEvent('add-to-cart', { detail: { product: product, size: product.sizes?.[0] || 'M' } });
                                                                    window.dispatchEvent(event);
                                                                    toast.success("Added to Cart");
                                                                }
                                                            }}
                                                            className='flex-1 bg-black text-white py-2 rounded-xl text-[8px] font-black uppercase tracking-widest hover:bg-rose-600 transition-all'
                                                        >
                                                            Add to Cart
                                                        </button>
                                                        <button
                                                            onClick={() => window.location.href = `/product/${product.id}`}
                                                            className='p-2 bg-white border border-gray-200 rounded-xl hover:border-black transition-colors'
                                                        >
                                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Size Selection Prompt */}
                                    {sizeSelection && sizeSelection.product.id === msg.products?.[0]?.id && (
                                        <div className='mt-4 p-4 bg-black text-white rounded-2xl shadow-xl animate-bounce-short'>
                                            <p className='text-[10px] font-black uppercase tracking-widest mb-3 text-center'>Select Size</p>
                                            <div className='flex flex-wrap gap-2 justify-center'>
                                                {(() => {
                                                    // Normalize sizes: handle ["S|M|L"] -> ["S", "M", "L"]
                                                    const rawSizes = sizeSelection.product.sizes || [];
                                                    const normalizedSizes = [...new Set(rawSizes.flatMap(s => typeof s === 'string' ? s.split('|') : s))];

                                                    return normalizedSizes.map((s, idx) => (
                                                        <button
                                                            key={idx}
                                                            onClick={() => {
                                                                const event = new CustomEvent('add-to-cart', { detail: { product: sizeSelection.product, size: s } });
                                                                window.dispatchEvent(event);
                                                                toast.success(`Size ${s} Added!`);
                                                                setSizeSelection(null);
                                                            }}
                                                            className='px-4 py-2 bg-white text-black text-[10px] font-black rounded-lg hover:bg-rose-500 hover:text-white transition-all active:scale-90 border border-gray-800'
                                                        >
                                                            {s}
                                                        </button>
                                                    ));
                                                })()}
                                            </div>
                                            <button
                                                onClick={() => setSizeSelection(null)}
                                                className='w-full mt-4 text-[8px] font-black uppercase tracking-widest opacity-40 hover:opacity-100'
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    )}

                                    {/* Order Tracking Card */}
                                    {msg.order && (
                                        <div className='mt-4 bg-gray-50 p-4 rounded-2xl border border-gray-100 flex items-center gap-4'>
                                            <div className='w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center text-sm font-black uppercase tracking-tight'>Log</div>
                                            <div>
                                                <p className='text-[10px] font-black uppercase text-gray-400'>Order Status</p>
                                                <p className='text-xs font-bold'>{msg.order.status}</p>
                                                <p className='text-[9px] text-rose-500 font-bold uppercase tracking-widest'>Est: {msg.order.expectedDelivery}</p>
                                            </div>
                                        </div>
                                    )}

                                    <div className={`flex items-center gap-1 mt-2 justify-end opacity-20 group-hover:opacity-40 transition-opacity`}>
                                        <span className='text-[8px] font-bold'>{new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {(isTyping || isThinking) && (
                            <div className="flex justify-start">
                                <div className="bg-white border border-gray-100 px-6 py-4 rounded-[1.5rem] flex flex-col gap-2 shadow-sm animate-pulse">
                                    <div className="flex gap-1.5 items-center">
                                        <div className="w-1.5 h-1.5 bg-black rounded-full animate-bounce [animation-delay:0s]"></div>
                                        <div className="w-1.5 h-1.5 bg-black rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                        <div className="w-1.5 h-1.5 bg-black rounded-full animate-bounce [animation-delay:0.4s]"></div>
                                    </div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-300">
                                        {isThinking ? "Thinking" : "Typing"}
                                    </p>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* WhatsApp-Style Input */}
                    <form onSubmit={handleSend} className="p-6 bg-white border-t border-gray-50 flex gap-4 items-center">
                        <div className='flex-1 relative'>
                            <input
                                type="text" value={input}
                                onChange={(e) => { setInput(e.target.value); handleTyping(); }}
                                placeholder="Message Vision..."
                                className="w-full text-sm bg-gray-50 border-none rounded-3xl px-6 py-4 focus:ring-2 focus:ring-black/5 transition-all font-medium pr-12"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={!input.trim()}
                            className="bg-black text-white p-4 rounded-full disabled:opacity-20 hover:scale-105 active:scale-95 transition-all shadow-xl shadow-black/20"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                            </svg>
                        </button>
                    </form>
                </div>
            )}

            {!isChatOpen && (
                <button
                    onClick={() => setIsChatOpen(true)}
                    className="bg-black shadow-[0_15px_40px_-5px_rgba(0,0,0,0.4)] w-16 h-16 rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all group relative ring-4 ring-white overflow-hidden"
                >
                    <img src={assets.chatbot_img} className="w-full h-full object-cover group-hover:rotate-6 transition-transform" alt="Chat" />
                    <span className="absolute -top-14 right-0 bg-black text-white text-[10px] font-black px-4 py-2 rounded-full shadow-2xl opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100 whitespace-nowrap uppercase tracking-[0.2em] pointer-events-none">
                        Stylist
                    </span>
                    <div className='absolute -top-1 -right-1 w-2 h-2 bg-rose-600 rounded-full border-2 border-white flex items-center justify-center animate-pulse'></div>
                </button>
            )}
        </div>
    );
};

export default AIAssistant;
