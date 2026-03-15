// src/components/AIAssistant.jsx
import React, { useState, useRef, useEffect, useContext } from 'react';
import { ShopContext } from '../context/ShopContext';
import { assets } from '../assets/frontend_assets/assets';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import io from 'socket.io-client';
import { useNavigate } from 'react-router-dom';

const AIAssistant = () => {
    const { t } = useTranslation();
    const { isChatOpen, setIsChatOpen, backendUrl, currency, token, user } = useContext(ShopContext);
    const navigate = useNavigate();

    const [input, setInput] = useState('');
    const [chatMessages, setChatMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [isThinking, setIsThinking] = useState(false);
    const [sizeSelection, setSizeSelection] = useState(null);
    const [chatMode, setChatMode] = useState('ai');
    const [socket, setSocket] = useState(null);
    const [showSizeChartModal, setShowSizeChartModal] = useState(false);
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [newsletterLoading, setNewsletterLoading] = useState(false);

    const messagesEndRef = useRef(null);
    const chatModeRef = useRef('ai'); // Track chatMode without dependency array issues
    const userId = user?._id || localStorage.getItem('guest_id') || `guest_${Math.random().toString(36).substr(2, 9)}`;

    // Persistent storage for guest ID
    useEffect(() => {
        if (!user?._id && !localStorage.getItem('guest_id')) {
            localStorage.setItem('guest_id', userId);
        }
    }, [user, userId]);

    // Keep chatModeRef in sync with chatMode state
    useEffect(() => {
        chatModeRef.current = chatMode;
    }, [chatMode]);

    // Handle Contextual Product Queries
    useEffect(() => {
        const handleProductQuery = (e) => {
            const { query, product } = e.detail;
            
            // If in human mode, switch to AI mode first (use ref to avoid re-registering listener)
            if (chatModeRef.current === 'human' && socket) {
                socket.emit("switch-mode", { userId, mode: 'ai' });
            }
            
            const data = { userId, sender: 'user', text: query, type: 'product_context', productContext: product };
            socket?.emit("send-message", data);
            setChatMessages(prev => [...prev, { ...data, timestamp: Date.now() }]);
            setIsThinking(true);
            setIsChatOpen(true);
        };
        window.addEventListener("ai-product-query", handleProductQuery);
        return () => window.removeEventListener("ai-product-query", handleProductQuery);
    }, [socket, userId, setIsChatOpen]); // Removed chatMode - not needed since we use ref

    // Handle Style Profile Updates
    useEffect(() => {
        const handleStyleUpdate = (e) => {
            const { message, recommendations } = e.detail;
            const data = { userId, sender: 'user', text: message, recommendations };
            socket?.emit("send-message", data);
            setChatMessages(prev => [...prev, { ...data, timestamp: Date.now() }]);
            setIsThinking(true);
            setIsChatOpen(true);
        };
        window.addEventListener("ai-style-update", handleStyleUpdate);
        return () => window.removeEventListener("ai-style-update", handleStyleUpdate);
    }, [socket, userId, setIsChatOpen]);

    // Initialize Socket
    useEffect(() => {
        const newSocket = io(backendUrl.replace('/api', ''));
        setSocket(newSocket);
        newSocket.emit("join-user", { userId });

        newSocket.on("receive-message", (msg) => {
            if (msg?.type === 'cart_action' && msg?.action === 'complete_add' && msg?.product && msg?.selectedSize) {
                const addEvent = new CustomEvent('add-to-cart', {
                    detail: { product: msg.product, size: msg.selectedSize }
                });
                window.dispatchEvent(addEvent);
            }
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
            } catch (err) { console.error("History load error:", err); }
        };
        if (isChatOpen) loadHistory();
    }, [isChatOpen, backendUrl, userId]);

    const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    useEffect(() => { scrollToBottom(); }, [chatMessages, isTyping, isThinking]);

    const handleTyping = () => {
        if (socket) socket.emit("typing", { userId, sender: 'user' });
    };

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim() || !socket) return;
        
        const cartItems = user?.cartData || {};
        const excludeIds = Object.keys(cartItems);
        const data = { userId, sender: 'user', text: input, excludeIds, token: token || null };
        socket.emit("send-message", data);
        setInput('');
        setIsThinking(true);
    };

    const switchMode = (mode) => {
        if (socket) {
            socket.emit("switch-mode", { userId, mode });
            setChatMode(mode);
        }
    };

    const handleNewsletterSubscribe = async (e) => {
        e.preventDefault();
        if (!newsletterEmail.trim()) return;
        setNewsletterLoading(true);
        try {
            const res = await axios.post(`${backendUrl}/api/newsletter/subscribe`, { email: newsletterEmail });
            if (res.data.success) {
                toast.success(res.data.message || "Subscribed successfully!");
                setNewsletterEmail('');
            } else {
                toast.error(res.data.message || "Failed to subscribe");
            }
        } catch (err) {
            toast.error("Failed to subscribe");
        } finally {
            setNewsletterLoading(false);
        }
    };

    const handleReturnConfirm = async (orderId, reason) => {
        try {
            const res = await axios.post(`${backendUrl}/api/order/return`, { orderId, reason, userId }, { headers: { token } });
            if (res.data.success) {
                toast.success("Return request submitted!");
                setChatMessages(prev => [...prev, {
                    sender: 'ai', type: 'text', timestamp: Date.now(),
                    text: "Your return request has been submitted successfully. Our team will review it within 24 hours. Refund will be processed within 5 business days after approval."
                }]);
            } else {
                toast.error(res.data.message);
            }
        } catch (err) {
            toast.error("Failed to submit return request");
        }
    };

    const handleAddToCart = (product, size) => {
        const event = new CustomEvent('add-to-cart', { detail: { product, size: size || product.sizes?.[0] || 'M' } });
        window.dispatchEvent(event);
        toast.success("Added to Cart!");
    };

    // ══════════════════════════════════════════════════════
    // ── MESSAGE RENDERERS ──
    // ══════════════════════════════════════════════════════

    const renderModeSwitch = (msg) => (
        <div className={`mx-auto my-3 px-5 py-2.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] text-center shadow-sm
            ${msg.mode === 'human'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
        >
            {msg.mode === 'human' ? '👨‍💼' : '✨'} {msg.text || msg.message}
        </div>
    );

    const renderProductCards = (products) => (
        <div className='flex gap-3 overflow-x-auto pb-3 mt-4 scrollbar-hide snap-x'>
            {products.map((product, pIdx) => (
                <div key={pIdx} className='min-w-[160px] max-w-[160px] bg-gray-50 rounded-2xl p-2.5 border border-gray-100 snap-center hover:shadow-md transition-all'>
                    <img src={product.image} className='w-full h-28 object-cover rounded-xl mb-2 shadow-sm' alt={product.name} />
                    <h4 className='text-[9px] font-black line-clamp-1 uppercase tracking-tight mb-0.5'>{product.name}</h4>
                    <p className='text-rose-500 font-bold text-xs mb-2'>{currency}{product.price}</p>
                    <div className='flex gap-1.5'>
                        <button
                            onClick={() => {
                                if (product.sizes?.length > 1) {
                                    setSizeSelection({ product });
                                } else {
                                    handleAddToCart(product, product.sizes?.[0] || 'M');
                                }
                            }}
                            className='flex-1 bg-black text-white py-1.5 rounded-lg text-[7px] font-black uppercase tracking-widest hover:bg-rose-600 transition-all'
                        >
                            Add
                        </button>
                        <button
                            onClick={() => navigate(`/product/${product.id}`)}
                            className='p-1.5 bg-white border border-gray-200 rounded-lg hover:border-black transition-colors'
                        >
                            <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );

    const renderSizeChart = (msg) => (
        <div className='mt-3'>
            <p className='text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2'>Size Guide</p>
            <button
                onClick={() => setShowSizeChartModal(true)}
                className='group relative rounded-xl overflow-hidden border border-gray-200 hover:border-rose-400 transition-all shadow-sm hover:shadow-md w-full'
            >
                <img src={assets.size_chart} alt="Size Chart" className='w-full h-24 object-cover opacity-80 group-hover:opacity-100 transition-opacity' />
                <div className='absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end justify-center pb-2'>
                    <span className='text-white text-[8px] font-black uppercase tracking-widest'>Tap to view full chart</span>
                </div>
            </button>
        </div>
    );

    const renderNewsletter = () => (
        <div className='mt-3 p-3 bg-gradient-to-br from-rose-50 to-pink-50 rounded-xl border border-rose-100'>
            <p className='text-[9px] font-black uppercase tracking-widest text-rose-400 mb-2'>Subscribe for Offers</p>
            <form onSubmit={handleNewsletterSubscribe} className='flex gap-2'>
                <input
                    type='email' required value={newsletterEmail}
                    onChange={e => setNewsletterEmail(e.target.value)}
                    placeholder='Your email address'
                    className='flex-1 px-3 py-2 rounded-lg text-xs border border-rose-200 focus:outline-none focus:border-rose-400 bg-white'
                />
                <button
                    type='submit' disabled={newsletterLoading}
                    className='px-3 py-2 bg-rose-600 text-white rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-rose-700 transition disabled:opacity-50'
                >
                    {newsletterLoading ? '...' : 'Subscribe'}
                </button>
            </form>
        </div>
    );

    const renderOrderCard = (order) => (
        <div className='mt-3 bg-gray-50 p-3 rounded-xl border border-gray-100'>
            <div className='flex items-center justify-between mb-2'>
                <p className='text-[9px] font-black uppercase tracking-widest text-gray-400'>Order Details</p>
                <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase ${order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                    order.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                        order.status === 'Out for delivery' ? 'bg-amber-100 text-amber-700' :
                            'bg-gray-100 text-gray-600'
                    }`}>{order.status}</span>
            </div>
            <div className='space-y-1 text-xs'>
                <div className='flex justify-between'><span className='text-gray-500'>Order ID</span><span className='font-bold'>#{String(order.id).slice(-8)}</span></div>
                {order.date && <div className='flex justify-between'><span className='text-gray-500'>Placed on</span><span className='font-semibold'>{order.date}</span></div>}
                {order.amount && <div className='flex justify-between'><span className='text-gray-500'>Amount</span><span className='font-bold text-rose-600'>{currency}{order.amount}</span></div>}
                {order.itemCount && <div className='flex justify-between'><span className='text-gray-500'>Items</span><span className='font-semibold'>{order.itemCount} items</span></div>}
                {order.paymentMethod && <div className='flex justify-between'><span className='text-gray-500'>Payment</span><span className='font-semibold'>{order.paymentMethod}</span></div>}
                {order.expectedDelivery && <div className='flex justify-between'><span className='text-gray-500'>Expected by</span><span className='font-bold text-emerald-600'>{order.expectedDelivery}</span></div>}
            </div>
            {/* Timeline bar */}
            <div className='mt-3 flex items-center gap-1'>
                {['Order placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'].map((step, i) => {
                    const statuses = ['Order placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];
                    const currentIdx = statuses.indexOf(order.status);
                    const isCompleted = i <= currentIdx;
                    return (
                        <React.Fragment key={step}>
                            <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[6px] font-black ${isCompleted ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                                {isCompleted ? '✓' : i + 1}
                            </div>
                            {i < 4 && <div className={`flex-1 h-0.5 ${i < currentIdx ? 'bg-emerald-500' : 'bg-gray-200'}`} />}
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );

    const renderOrderList = (orders) => (
        <div className='mt-3 space-y-2'>
            {orders.map((order, i) => (
                <div key={i} className='bg-gray-50 p-3 rounded-xl border border-gray-100 flex items-center justify-between hover:bg-gray-100 transition cursor-pointer'
                    onClick={() => {
                        setInput(`Track order ${order.id}`);
                        setTimeout(() => {
                            const fakeEvent = { preventDefault: () => { } };
                            handleSend(fakeEvent);
                        }, 100);
                    }}
                >
                    <div>
                        <p className='text-[9px] font-bold text-gray-500'>#{String(order.id).slice(-8)} · {order.date}</p>
                        <p className='text-xs font-bold'>{order.itemCount} items · {currency}{order.amount}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-[7px] font-black uppercase ${order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                        order.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                            'bg-gray-200 text-gray-600'
                        }`}>{order.status}</span>
                </div>
            ))}
        </div>
    );

    const renderReturnConfirm = (msg) => (
        <div className='mt-3 bg-amber-50 p-3 rounded-xl border border-amber-200'>
            <p className='text-[9px] font-black uppercase tracking-widest text-amber-600 mb-2'>Return Request</p>
            <div className='text-xs space-y-1 mb-3'>
                <div className='flex justify-between'><span className='text-gray-500'>Order</span><span className='font-bold'>#{String(msg.orderId).slice(-8)}</span></div>
                <div className='flex justify-between'><span className='text-gray-500'>Amount</span><span className='font-bold'>{currency}{msg.amount}</span></div>
            </div>
            <button
                onClick={() => handleReturnConfirm(msg.orderId, msg.reason)}
                className='w-full py-2 bg-amber-600 text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-amber-700 transition'
            >
                Confirm Return Request
            </button>
            <p className='text-[8px] text-amber-500 mt-2 text-center'>Refund within 5 business days after approval</p>
        </div>
    );

    const renderCartAction = (msg) => {
        if (msg.action === 'checkout') {
            return (
                <div className='mt-3'>
                    <button
                        onClick={() => { navigate('/place-order'); setIsChatOpen(false); }}
                        className='w-full py-3 bg-gradient-to-r from-black to-gray-800 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:from-rose-600 hover:to-rose-700 transition-all shadow-lg'
                    >
                        Go to Checkout →
                    </button>
                </div>
            );
        }
        if (msg.action === 'remove') {
            return (
                <div className='mt-3'>
                    <button
                        onClick={() => { navigate('/cart'); setIsChatOpen(false); }}
                        className='w-full py-2.5 bg-white border border-gray-200 text-gray-800 rounded-xl text-[9px] font-black uppercase tracking-widest hover:border-rose-400 transition'
                    >
                        Open Cart →
                    </button>
                </div>
            );
        }
        if (msg.action === 'apply_coupon') {
            return (
                <div className='mt-3 bg-emerald-50 p-3 rounded-xl border border-emerald-200'>
                    <div className='flex items-center gap-2'>
                        <span className='text-lg'>🎉</span>
                        <div>
                            <p className='text-xs font-bold text-emerald-700'>{msg.discount}% OFF Applied!</p>
                            <p className='text-[9px] text-emerald-600'>Code: {msg.couponCode}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => { navigate('/cart'); setIsChatOpen(false); }}
                        className='w-full mt-2 py-2 bg-emerald-600 text-white rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-emerald-700 transition'
                    >
                        View Cart with Discount →
                    </button>
                </div>
            );
        }
        return null;
    };

    const renderOutfitSections = (msg) => (
        <div className='mt-3 space-y-3'>
            {msg.outfitSections?.top?.length > 0 && (
                <div>
                    <p className='text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2'>Tops</p>
                    {renderProductCards(msg.outfitSections.top)}
                </div>
            )}
            {msg.outfitSections?.bottom?.length > 0 && (
                <div>
                    <p className='text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2'>Bottoms</p>
                    {renderProductCards(msg.outfitSections.bottom)}
                </div>
            )}
        </div>
    );

    const renderPolicyCard = (msg) => (
        <div className='mt-3 bg-blue-50 p-3 rounded-xl border border-blue-100'>
            <p className='text-[9px] font-black uppercase tracking-widest text-blue-400 mb-1'>Store Policy</p>
            <p className='text-xs leading-relaxed text-gray-700 whitespace-pre-wrap'>{msg.text || msg.message}</p>
        </div>
    );

    const renderCartView = (msg) => (
        <div className='mt-3 space-y-2'>
            <p className='text-[9px] font-black uppercase tracking-widest text-gray-400'>Your Cart</p>
            {msg.cartItems?.map((item, i) => (
                <div key={i} className='flex items-center gap-2 bg-gray-50 p-2 rounded-xl border border-gray-100'>
                    {item.image && <img src={item.image} className='w-10 h-10 object-cover rounded-lg' alt='' />}
                    <div className='flex-1 min-w-0'>
                        <p className='text-[10px] font-bold truncate'>{item.name}</p>
                        <p className='text-[8px] text-gray-500'>Size: {item.size} · Qty: {item.quantity}</p>
                    </div>
                    <p className='text-xs font-bold text-rose-600'>{currency}{item.price * item.quantity}</p>
                </div>
            ))}
            <div className='flex justify-between items-center pt-2 border-t border-gray-200'>
                <span className='text-[9px] font-black uppercase tracking-widest text-gray-400'>Total</span>
                <span className='text-sm font-black text-rose-600'>{currency}{msg.cartTotal}</span>
            </div>
            <button
                onClick={() => { navigate('/cart'); setIsChatOpen(false); }}
                className='w-full py-2 bg-black text-white rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-rose-600 transition'
            >
                View Full Cart →
            </button>
        </div>
    );

    const renderAddResolved = (msg) => {
        if (!msg.product) return null;
        const product = msg.product;
        return (
            <div className='mt-3'>
                <div className='flex items-center gap-2 bg-gray-50 p-2 rounded-xl border border-gray-100 mb-2'>
                    {product.image && <img src={product.image} className='w-12 h-12 object-cover rounded-lg' alt='' />}
                    <div className='flex-1'>
                        <p className='text-[10px] font-bold truncate'>{product.name}</p>
                        <p className='text-xs font-bold text-rose-600'>{currency}{product.price}</p>
                    </div>
                </div>
                <p className='text-[8px] text-gray-400 mb-1 text-center'>Select a size to add:</p>
                <div className='flex flex-wrap gap-1.5 justify-center'>
                    {(() => {
                        const rawSizes = product.sizes || ['S', 'M', 'L', 'XL', 'XXL'];
                        const normalizedSizes = [...new Set(rawSizes.flatMap(s => typeof s === 'string' ? s.split('|') : s))];
                        return normalizedSizes.map((s, idx) => (
                            <button
                                key={idx}
                                onClick={() => {
                                    handleAddToCart(product, s);
                                }}
                                className='px-3 py-1.5 bg-black text-white text-[9px] font-black rounded-lg hover:bg-rose-600 transition-all'
                            >
                                {s}
                            </button>
                        ));
                    })()}
                </div>
            </div>
        );
    };

    // ══════════════════════════════════════════════════════
    // ── MAIN RENDER ──
    // ══════════════════════════════════════════════════════

    return (
        <>
            {/* Size Chart Full Popup Modal */}
            {showSizeChartModal && (
                <div className='fixed inset-0 z-[9999] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn' onClick={() => setShowSizeChartModal(false)}>
                    <div className='relative max-w-2xl w-full max-h-[90vh] bg-white rounded-2xl overflow-hidden shadow-2xl' onClick={e => e.stopPropagation()}>
                        <button
                            onClick={() => setShowSizeChartModal(false)}
                            className='absolute top-3 right-3 z-10 w-8 h-8 bg-black text-white rounded-full flex items-center justify-center hover:bg-rose-600 transition text-sm font-bold shadow-lg'
                        >
                            ✕
                        </button>
                        <div className='p-4'>
                            <h3 className='text-sm font-black uppercase tracking-widest text-center mb-3'>Forever Size Guide</h3>
                            <img src={assets.size_chart} alt="Size Chart" className='w-full object-contain rounded-lg' />
                        </div>
                    </div>
                </div>
            )}

            <div className="fixed bottom-6 right-6 z-[999] flex flex-col items-end">
                {isChatOpen && (
                    <div className="bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] rounded-[2.5rem] w-[90vw] sm:w-[420px] mb-4 border border-gray-100 overflow-hidden flex flex-col transition-all h-[650px] animate-fadeInUp">
                        {/* ─── Header ─── */}
                        <div className={`p-5 flex justify-between items-center text-white relative overflow-hidden transition-colors duration-500 ${chatMode === 'ai' ? 'bg-black' : 'bg-emerald-700'}`}>
                            <div className="flex items-center gap-3 relative z-10">
                                <div className="relative">
                                    <div className={`w-11 h-11 rounded-full flex items-center justify-center overflow-hidden border-2 border-white/20 shadow-lg ${chatMode === 'ai' ? 'bg-rose-600' : 'bg-emerald-500'}`}>
                                        {chatMode === 'ai' ? (
                                            <img src={assets.chatbot_img} className="w-full h-full object-cover" alt="AI" />
                                        ) : (
                                            <span className='text-lg'>👨‍💼</span>
                                        )}
                                    </div>
                                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-black animate-pulse"></div>
                                </div>
                                <div>
                                    <h3 className="font-black text-sm tracking-tight">{chatMode === 'ai' ? 'Vision Stylist' : 'Support Team'}</h3>
                                    <p className="text-[8px] opacity-40 uppercase tracking-[0.2em] font-black">
                                        {chatMode === 'ai' ? 'AI Fashion Assistant' : 'Human Support · Online'}
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setIsChatOpen(false)} className="hover:bg-white/10 rounded-full p-2 transition text-lg">✕</button>
                        </div>

                        {/* ─── Mode Toggle ─── */}
                        <div className='px-5 py-2.5 bg-gray-50 border-b border-gray-100 flex justify-between items-center'>
                            <div className='flex items-center gap-2'>
                                <span className={`w-1.5 h-1.5 rounded-full ${chatMode === 'ai' ? 'bg-rose-500' : 'bg-emerald-500'}`}></span>
                                <span className='text-[9px] font-black uppercase tracking-widest text-gray-400'>{chatMode === 'ai' ? 'AI' : 'HUMAN'} MODE</span>
                            </div>
                            {chatMode === 'ai' ? (
                                <button onClick={() => switchMode('human')} className='text-[8px] font-black uppercase tracking-widest bg-white border border-gray-200 px-3 py-1.5 rounded-full hover:border-emerald-500 hover:text-emerald-600 transition-colors shadow-sm'>
                                    👨‍💼 Human Support
                                </button>
                            ) : (
                                <button onClick={() => switchMode('ai')} className='text-[8px] font-black uppercase tracking-widest bg-black text-white px-3 py-1.5 rounded-full hover:bg-rose-600 transition-colors shadow-sm'>
                                    ✨ AI Assistant
                                </button>
                            )}
                        </div>

                        {/* ─── Messages ─── */}
                        <div className="flex-1 overflow-y-auto p-5 bg-[#fcfcfc] space-y-4 scrollbar-hide">
                            {chatMessages.length === 0 && (
                                <div className='h-full flex flex-col items-center justify-center text-center gap-3 opacity-40 select-none'>
                                    <img src={assets.chatbot_img} className='w-14 h-14 rounded-full opacity-30' alt="" />
                                    <div>
                                        <p className='text-[10px] font-black uppercase tracking-[0.3em]'>Vision Assistant</p>
                                        <p className='text-[9px] text-gray-400 mt-1'>Ask me about products, sizing, orders, or styling</p>
                                    </div>
                                </div>
                            )}

                            {chatMessages.map((msg, index) => {
                                // Mode switch system messages
                                if (msg.sender === 'system' || msg.type === 'mode_switch') {
                                    return <div key={index}>{renderModeSwitch(msg)}</div>;
                                }

                                const isUser = msg.sender === 'user';
                                const isPolicy = msg.type === 'policy';
                                const isOutfit = msg.type === 'outfit';

                                return (
                                    <div key={index} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                                        <div className={`max-w-[88%] px-4 py-3 rounded-[1.8rem] text-sm shadow-sm relative group ${isUser
                                            ? 'bg-black text-white rounded-br-sm'
                                            : 'bg-white border border-gray-100 text-gray-800 rounded-bl-sm'
                                            }`}>
                                            {/* Message Text — hide for policy type since renderPolicyCard shows it */}
                                            {!isPolicy && <p className="leading-relaxed font-medium whitespace-pre-wrap">{msg.text || msg.message}</p>}

                                            {/* Personalization Tags */}
                                            {msg.personalization && (
                                                <div className='mt-3 flex flex-wrap gap-1.5'>
                                                    {msg.personalization.colors?.map((c, i) => (
                                                        <span key={i} className='px-2 py-0.5 bg-gray-50 border border-gray-100 rounded-full text-[8px] font-bold text-gray-600'>{c}</span>
                                                    ))}
                                                    {msg.personalization.styles?.map((s, i) => (
                                                        <span key={i} className='px-2 py-0.5 bg-black text-white rounded-full text-[8px] font-black uppercase tracking-wider'>{s}</span>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Product Cards (regular and outfit type) */}
                                            {msg.products && msg.products.length > 0 && !isOutfit && renderProductCards(msg.products)}

                                            {/* Outfit Sections */}
                                            {isOutfit && msg.outfitSections && renderOutfitSections(msg)}
                                            {isOutfit && !msg.outfitSections && msg.products && renderProductCards(msg.products)}

                                            {/* Size Chart */}
                                            {msg.showSizeChart && renderSizeChart(msg)}

                                            {/* Newsletter Subscribe */}
                                            {msg.showNewsletter && renderNewsletter()}

                                            {/* Order Card */}
                                            {msg.order && renderOrderCard(msg.order)}

                                            {/* Order List */}
                                            {msg.orders && renderOrderList(msg.orders)}

                                            {/* Return Confirm */}
                                            {msg.type === 'return_confirm' && renderReturnConfirm(msg)}

                                            {/* Return Info (policy display) */}
                                            {msg.type === 'return_info' && !msg.needsOrderId && msg.returnStatus && (
                                                <div className='mt-3 bg-amber-50 p-2 rounded-lg border border-amber-200 text-xs'>
                                                    <span className='font-bold'>Status: </span>{msg.returnStatus}
                                                </div>
                                            )}

                                            {/* Cart Action */}
                                            {msg.type === 'cart_action' && msg.action !== 'add_resolved' && renderCartAction(msg)}

                                            {/* Add Resolved (from context: "add this") */}
                                            {msg.type === 'cart_action' && msg.action === 'add_resolved' && renderAddResolved(msg)}

                                            {/* Cart View */}
                                            {msg.type === 'cart_view' && renderCartView(msg)}

                                            {/* Policy Card */}
                                            {isPolicy && renderPolicyCard(msg)}

                                            {/* Size Selection Pop-up */}
                                            {sizeSelection && msg.products && msg.products.some(p => p.id === sizeSelection.product.id) && (
                                                <div className='mt-3 p-3 bg-black text-white rounded-xl shadow-xl'>
                                                    <p className='text-[9px] font-black uppercase tracking-widest mb-2 text-center'>Select Size</p>
                                                    <div className='flex flex-wrap gap-2 justify-center'>
                                                        {(() => {
                                                            const rawSizes = sizeSelection.product.sizes || [];
                                                            const normalizedSizes = [...new Set(rawSizes.flatMap(s => typeof s === 'string' ? s.split('|') : s))];
                                                            return normalizedSizes.map((s, idx) => (
                                                                <button
                                                                    key={idx}
                                                                    onClick={() => {
                                                                        handleAddToCart(sizeSelection.product, s);
                                                                        setSizeSelection(null);
                                                                    }}
                                                                    className='px-3 py-1.5 bg-white text-black text-[9px] font-black rounded-lg hover:bg-rose-500 hover:text-white transition-all border border-gray-700'
                                                                >
                                                                    {s}
                                                                </button>
                                                            ));
                                                        })()}
                                                    </div>
                                                    <button onClick={() => setSizeSelection(null)} className='w-full mt-2 text-[7px] font-black uppercase tracking-widest opacity-40 hover:opacity-100'>
                                                        Cancel
                                                    </button>
                                                </div>
                                            )}

                                            {/* Timestamp */}
                                            <div className='flex items-center gap-1 mt-1.5 justify-end opacity-0 group-hover:opacity-30 transition-opacity'>
                                                <span className='text-[7px] font-bold'>{new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Thinking / Typing Indicator */}
                            {(isTyping || isThinking) && (
                                <div className="flex justify-start">
                                    <div className="bg-white border border-gray-100 px-5 py-3 rounded-[1.5rem] flex flex-col gap-1.5 shadow-sm animate-pulse">
                                        <div className="flex gap-1.5 items-center">
                                            <div className="w-1.5 h-1.5 bg-black rounded-full animate-bounce [animation-delay:0s]"></div>
                                            <div className="w-1.5 h-1.5 bg-black rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                            <div className="w-1.5 h-1.5 bg-black rounded-full animate-bounce [animation-delay:0.4s]"></div>
                                        </div>
                                        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-300">
                                            {isThinking ? "Thinking" : "Typing"}
                                        </p>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* ─── Input ─── */}
                        <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-50 flex gap-3 items-center">
                            <div className='flex-1 relative'>
                                <input
                                    type="text" value={input}
                                    onChange={(e) => { setInput(e.target.value); handleTyping(); }}
                                    placeholder={chatMode === 'ai' ? "Ask Vision anything..." : "Type your message..."}
                                    className="w-full text-sm bg-gray-50 border-none rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-black/5 transition-all font-medium"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={!input.trim()}
                                className="bg-black text-white p-3.5 rounded-full disabled:opacity-20 hover:scale-105 active:scale-95 transition-all shadow-xl shadow-black/20"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                                </svg>
                            </button>
                        </form>
                    </div>
                )}

                {/* ─── Chat Trigger Button ─── */}
                {!isChatOpen && (
                    <button
                        onClick={() => setIsChatOpen(true)}
                        className="bg-black shadow-[0_15px_40px_-5px_rgba(0,0,0,0.4)] w-16 h-16 rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all group relative ring-4 ring-white overflow-hidden"
                    >
                        <img src={assets.chatbot_img} className="w-full h-full object-cover group-hover:rotate-6 transition-transform" alt="Chat" />
                        <span className="absolute -top-14 right-0 bg-black text-white text-[10px] font-black px-4 py-2 rounded-full shadow-2xl opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100 whitespace-nowrap uppercase tracking-[0.2em] pointer-events-none">
                            Stylist
                        </span>
                        <div className='absolute -top-1 -right-1 w-2 h-2 bg-rose-600 rounded-full border-2 border-white animate-pulse'></div>
                    </button>
                )}
            </div>
        </>
    );
};

export default AIAssistant;
