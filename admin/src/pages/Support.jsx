// pages/Support.jsx
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import io from 'socket.io-client';
import { backendUrl } from '../config';

const Support = ({ token }) => {
    const [sessions, setSessions] = useState([]);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [socket, setSocket] = useState(null);
    const [typingUsers, setTypingUsers] = useState({});

    const messagesEndRef = useRef(null);

    // Socket Initialization
    useEffect(() => {
        const newSocket = io(backendUrl.replace('/api', ''));
        setSocket(newSocket);

        newSocket.emit("join-admin");

        return () => newSocket.close();
    }, [backendUrl]);

    // Message Listener - separate from socket creation to avoid recreating on selectedUserId change
    useEffect(() => {
        if (!socket) return;

        const handleReceiveMessage = (data) => {
            // Update session list with last message
            setSessions(prev => prev.map(s =>
                s.userId === data.userId || s.userId === data.recipient ? { ...s, lastMessage: data.text, updatedAt: Date.now() } : s
            ));

            // If it's the current selected user, update message list
            if (data.userId === selectedUserId || data.recipient === selectedUserId) {
                setMessages(prev => [...prev, data]);
            }
        };

        const handleTyping = ({ userId }) => {
            setTypingUsers(prev => ({ ...prev, [userId]: true }));
            setTimeout(() => {
                setTypingUsers(prev => {
                    const next = { ...prev };
                    delete next[userId];
                    return next;
                });
            }, 3000);
        };

        socket.on("receive-message", handleReceiveMessage);
        socket.on("typing", handleTyping);

        return () => {
            socket.off("receive-message", handleReceiveMessage);
            socket.off("typing", handleTyping);
        };
    }, [socket, selectedUserId]);

    // Fetch Active Sessions
    const fetchSessions = async () => {
        try {
            const res = await axios.get(`${backendUrl}/api/chat-session/active`, { headers: { token } });
            if (res.data.success) {
                setSessions(res.data.sessions);
            }
        } catch (err) {
            console.error("Fetch sessions error:", err);
        }
    };

    useEffect(() => {
        fetchSessions();
        const interval = setInterval(fetchSessions, 10000); // Poll list updates
        return () => clearInterval(interval);
    }, [token]);

    // Fetch History for selected user
    useEffect(() => {
        const fetchHistory = async () => {
            if (!selectedUserId) return;
            try {
                const res = await axios.get(`${backendUrl}/api/chat-session/history/${selectedUserId}`, { headers: { token } });
                if (res.data.success) {
                    setMessages(res.data.messages);
                }
            } catch (err) {
                toast.error("Failed to load history");
            }
        };
        fetchHistory();
    }, [selectedUserId, token]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim() || !selectedUserId || !socket) return;

        const data = { userId: selectedUserId, sender: 'admin', text: input };
        socket.emit("send-message", data);
        setInput('');
    };

    const handleAdminTyping = () => {
        if (socket && selectedUserId) {
            socket.emit("typing", { userId: selectedUserId, sender: 'admin' });
        }
    };

    const switchMode = async (userId, mode) => {
        try {
            const res = await axios.post(`${backendUrl}/api/chat-session/switch-mode`, { userId, mode }, { headers: { token } });
            if (res.data.success) {
                toast.info(`Switched to ${mode} mode`);
                fetchSessions();
            }
        } catch (err) {
            toast.error("Failed to switch mode");
        }
    };

    return (
        <div className="flex flex-col lg:flex-row bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-[calc(100vh-160px)]">
            {/* Left Panel: User List */}
            <div className="w-full lg:w-80 border-r border-gray-100 flex flex-col min-h-0 lg:max-h-full">
                <div className="p-4 lg:p-6 bg-gray-50/50 border-b border-gray-100 flex justify-between items-center flex-shrink-0">
                    <h2 className="text-xs lg:text-sm font-black uppercase tracking-widest text-gray-500">Active Support Chats</h2>
                    <span className='bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full text-[10px] font-bold'>{sessions.length}</span>
                </div>
                <div className="flex-1 overflow-y-auto min-h-0">
                    {sessions.length === 0 ? (
                        <div className="flex items-center justify-center h-full text-gray-400 text-xs p-4 text-center">
                            No active sessions yet
                        </div>
                    ) : (
                        sessions.map(s => (
                            <div
                                key={s._id}
                                onClick={() => setSelectedUserId(s.userId)}
                                className={`p-3 lg:p-6 border-b border-gray-50 cursor-pointer transition-all hover:bg-gray-50 flex items-center gap-3 lg:gap-4 ${selectedUserId === s.userId ? 'bg-black text-white hover:bg-black/90' : ''}`}
                            >
                                <div className="relative flex-shrink-0">
                                    <div className={`w-10 lg:w-12 h-10 lg:h-12 rounded-full flex items-center justify-center font-bold text-[10px] lg:text-xs ring-2 lg:ring-4 ring-gray-100 ${s.mode === 'ai' ? 'bg-gray-300' : 'bg-green-500'}`}>
                                        {s.userId.substring(0, 2).toUpperCase()}
                                    </div>
                                    {typingUsers[s.userId] && (
                                        <div className="absolute -top-1 -right-1 w-3 lg:w-4 h-3 lg:h-4 bg-rose-500 border-2 border-white rounded-full animate-pulse"></div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0 hidden sm:block">
                                    <div className="flex justify-between items-start mb-1">
                                        <p className={`text-[10px] lg:text-xs font-black truncate uppercase tracking-tighter ${selectedUserId === s.userId ? 'text-white' : 'text-gray-900'}`}>{s.userId}</p>
                                        <span className={`text-[8px] font-bold flex-shrink-0 ml-2 ${selectedUserId === s.userId ? 'text-white/40' : 'text-gray-300'}`}>
                                            {new Date(s.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                    <p className={`text-[9px] lg:text-[10px] truncate font-medium ${selectedUserId === s.userId ? 'text-white/60' : 'text-gray-400'}`}>
                                        {typingUsers[s.userId] ? <span className='italic font-bold text-rose-400'>Typing...</span> : s.lastMessage || 'No messages yet'}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Right Panel: Chat Window */}
            {selectedUserId ? (
                <div className="flex-1 flex flex-col bg-[#fcfcfc] min-h-0">
                    {/* Chat Header */}
                    <div className="p-3 lg:p-6 bg-white border-b border-gray-100 flex justify-between items-center shadow-sm flex-shrink-0">
                        <div className="flex items-center gap-2 lg:gap-4 min-w-0">
                            <div className="w-8 lg:w-10 h-8 lg:h-10 rounded-full bg-black text-white flex items-center justify-center font-bold text-[9px] lg:text-[10px] flex-shrink-0">
                                {selectedUserId.substring(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-[9px] lg:text-xs font-black uppercase tracking-widest truncate">{selectedUserId}</h3>
                                <div className='flex items-center gap-1.5'>
                                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${typingUsers[selectedUserId] ? 'bg-rose-500' : 'bg-green-500'}`}></span>
                                    <span className="text-[8px] lg:text-[9px] font-black text-gray-400 uppercase tracking-widest">
                                        {typingUsers[selectedUserId] ? 'User is typing...' : 'Active Now'}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className='flex gap-1 lg:gap-2 flex-shrink-0'>
                            <button
                                onClick={() => switchMode(selectedUserId, 'ai')}
                                className={`text-[7px] lg:text-[9px] font-black uppercase tracking-widest px-2 lg:px-4 py-1 lg:py-2 rounded-full border transition-all whitespace-nowrap ${sessions.find(s => s.userId === selectedUserId)?.mode === 'ai' ? 'bg-black text-white border-black' : 'bg-white text-gray-400 border-gray-200'}`}
                            >
                                AI Mode
                            </button>
                            <button
                                onClick={() => switchMode(selectedUserId, 'human')}
                                className={`text-[7px] lg:text-[9px] font-black uppercase tracking-widest px-2 lg:px-4 py-1 lg:py-2 rounded-full border transition-all whitespace-nowrap ${sessions.find(s => s.userId === selectedUserId)?.mode === 'human' ? 'bg-green-500 text-white border-green-500' : 'bg-white text-gray-400 border-gray-200'}`}
                            >
                                Human
                            </button>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-3 lg:p-4 space-y-2 lg:space-y-3 min-h-0">
                        {messages.length === 0 ? (
                            <div className="flex items-center justify-center h-full text-gray-400 text-xs text-center">
                                No messages yet. Start the conversation!
                            </div>
                        ) : (
                            messages.map((m, idx) => (
                                <div key={idx} className={`flex flex-col ${m.sender === 'admin' ? 'items-end' : 'items-start'}`}>
                                    <div className={`max-w-[85%] lg:max-w-[70%] px-3 lg:px-4 py-2 rounded-lg lg:rounded-[1.5rem] shadow-sm relative group text-sm ${m.sender === 'admin'
                                            ? 'bg-black text-white rounded-br-none'
                                            : m.sender === 'ai'
                                                ? 'bg-gray-100 text-gray-500 italic rounded-bl-none'
                                                : 'bg-white border text-gray-900 rounded-bl-none'
                                        }`}>
                                        <p className="text-xs lg:text-sm leading-relaxed font-medium break-words">{m.text}</p>
                                        <div className="flex items-center justify-end gap-1 mt-1 opacity-40 group-hover:opacity-60 transition-opacity">
                                            <span className="text-[7px] lg:text-[8px] font-black uppercase tracking-tighter">{m.sender}</span>
                                            <span className="text-[7px] lg:text-[8px] font-black">
                                                {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Block */}
                    <div className='p-3 lg:p-6 bg-white border-t border-gray-100 flex-shrink-0'>
                        <form onSubmit={handleSend} className="flex gap-2 lg:gap-4 items-center">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => { setInput(e.target.value); handleAdminTyping(); }}
                                placeholder="Reply to customer..."
                                className='flex-1 bg-gray-50 border-none rounded-lg lg:rounded-2xl px-3 lg:px-6 py-3 lg:py-4 text-xs lg:text-sm font-bold focus:ring-2 focus:ring-black/10 transition-all outline-none'
                            />
                            <button
                                type="submit"
                                disabled={!input.trim()}
                                className="bg-black text-white p-2 lg:p-4 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-20 flex-shrink-0"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 lg:h-5 w-4 lg:w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                                </svg>
                            </button>
                        </form>
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center bg-gray-50/50 p-6 lg:p-20 text-center select-none min-h-0">
                    <div className='w-16 lg:w-24 h-16 lg:h-24 bg-white rounded-full shadow-sm flex items-center justify-center text-2xl lg:text-4xl mb-4 lg:mb-6 grayscale opacity-20'>👋</div>
                    <h3 className="text-xs lg:text-sm font-black uppercase tracking-widest text-gray-300">Select a conversation to start helping</h3>
                    <p className='text-[9px] lg:text-[10px] text-gray-300 mt-2 font-black uppercase tracking-widest'>All user chats will appear in the left panel instantly</p>
                </div>
            )}
        </div>
    );
};

export default Support;
