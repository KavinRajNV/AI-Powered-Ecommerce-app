import { Server } from "socket.io";
import chatSessionModel from "../models/chatSessionModel.js";
import { getAIResponse } from "../utils/chatAI.js";

let io;

// ─── Per-User Conversation State (Issues #6, #7) ───
// Tracks lastProducts, lastProductId, lastCategory, userHeight, userWeight
const sessionStates = new Map();

const getSessionState = (userId) => {
    if (!sessionStates.has(userId)) {
        sessionStates.set(userId, {
            lastProducts: [],
            lastProductId: null,
            lastProductName: null,
            lastCategory: null,
            lastFilters: {},
            awaitingSize: false,
            awaitingSizeProduct: null,
            userHeight: null,
            userWeight: null
        });
    }
    return sessionStates.get(userId);
};

const updateSessionState = (userId, updates) => {
    if (!updates || Object.keys(updates).length === 0) return;
    const state = getSessionState(userId);
    for (const [key, value] of Object.entries(updates)) {
        if (value !== undefined) {
            state[key] = value;
        }
    }
};

const initSocket = (server) => {

// Accept allowed origins as parameter
const initSocket = (server, allowedOrigins = []) => {
    io = new Server(server, {
        cors: {
            origin: function(origin, callback) {
                // Allow requests with no origin (like Postman, curl)
                if (!origin) return callback(null, true)
                if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
                    return callback(null, true)
                }
                return callback(new Error('Not allowed by CORS'))
            },
            methods: ["GET", "POST"],
            credentials: true
        }
    });

    io.on("connection", (socket) => {
        console.log("User connected:", socket.id);

        socket.on("join-user", async ({ userId }) => {
            socket.join(userId);
            socket.userId = userId;
            console.log(`User ${userId} joined room`);
        });

        socket.on("join-admin", () => {
            socket.join("admin-room");
            console.log("Admin joined admin-room");
        });

        socket.on("send-message", async (data) => {
            const { userId, sender, text, type, productContext, excludeIds } = data;

            // 1. Find or Create Session
            let session = await chatSessionModel.findOne({ userId, status: "active" });
            if (!session) {
                session = new chatSessionModel({ userId, messages: [] });
            }

            // 2. Add Message to DB
            const newMessage = { sender, text, type: type || "text", timestamp: Date.now(), seen: false };
            session.messages.push(newMessage);
            session.lastMessage = text;
            session.updatedAt = Date.now();
            await session.save();


            // 3. Emit message appropriately
            if (sender === "admin") {
                // Send to user only
                io.to(userId).emit("receive-message", { userId, ...newMessage });
                // Also update admin room (for other admins)
                io.to("admin-room").emit("receive-message", { userId, ...newMessage });
            } else {
                // User message: update admin room only (AI/user logic handled below)
                io.to("admin-room").emit("receive-message", { userId, ...newMessage });
            }

            // 4. Handle AI Logic if in AI Mode
            if (session.mode === "ai" && sender === "user") {
                const triggers = ["not helpful", "wrong answer", "talk to human", "human agent", "real person", "representative", "speak to someone"];
                if (triggers.some(t => text.toLowerCase().includes(t))) {
                    session.mode = "human";
                    await session.save();

                    const escalationMsg = {
                        sender: "system", type: "mode_switch",
                        text: "Connecting you with a human agent. Please hold on...",
                        mode: "human", timestamp: Date.now()
                    };
                    session.messages.push(escalationMsg);
                    await session.save();

                    io.to(userId).emit("receive-message", escalationMsg);
                    io.to("admin-room").emit("mode-switched", { userId, mode: "human" });
                } else {
                    try {
                        io.to(userId).emit("typing", { sender: "ai" });

                        // Build message object with context
                        const messageObj = type === 'product_context'
                            ? { text, type, productContext, excludeIds: excludeIds || [] }
                            : { text, excludeIds: excludeIds || [] };

                        // Pass session state for conversation context (Issues #6, #7)
                        const aiResponse = await getAIResponse(
                            messageObj,
                            session.messages.slice(-20),
                            {
                                userId,
                                token: data.token || null,
                                sessionState: getSessionState(userId)
                            }
                        );

                        // Update session state from AI response (Issues #6, #7)
                        if (aiResponse._updateState) {
                            updateSessionState(userId, aiResponse._updateState);
                        }

                        const aiMessage = {
                            sender: "ai",
                            type: aiResponse.type || "text",
                            text: aiResponse.message || aiResponse.text || "",
                            message: aiResponse.message || aiResponse.text || "",
                            products: aiResponse.products,
                            order: aiResponse.order,
                            orders: aiResponse.orders,
                            showSizeChart: aiResponse.showSizeChart,
                            showNewsletter: aiResponse.showNewsletter,
                            outfitSections: aiResponse.outfitSections,
                            returnStatus: aiResponse.returnStatus,
                            needsOrderId: aiResponse.needsOrderId,
                            orderId: aiResponse.orderId,
                            reason: aiResponse.reason,
                            amount: aiResponse.amount,
                            action: aiResponse.action,
                            couponCode: aiResponse.couponCode,
                            discount: aiResponse.discount,
                            // New fields
                            product: aiResponse.product,
                            selectedSize: aiResponse.selectedSize,
                            quantity: aiResponse.quantity,
                            cartItems: aiResponse.cartItems,
                            cartTotal: aiResponse.cartTotal,
                            mode: aiResponse.mode,
                            timestamp: Date.now()
                        };

                        // Emit to user first
                        io.to(userId).emit("receive-message", aiMessage);

                        // Save to DB safely
                        try {
                            session.messages.push(aiMessage);
                            session.lastMessage = aiMessage.message || "Rich Response";
                            await session.save();
                        } catch (saveErr) {
                            console.warn("Session save warning (non-critical):", saveErr.message);
                        }
                    } catch (err) {
                        console.error("AI Socket Error:", err);
                        io.to(userId).emit("receive-message", {
                            sender: "ai",
                            text: "I'm having a moment. Could you try again?",
                            timestamp: Date.now()
                        });
                    }
                }
            }
        });

        // ── Mode Switch Handler ──
        socket.on("switch-mode", async ({ userId, mode }) => {
            try {
                const session = await chatSessionModel.findOneAndUpdate(
                    { userId, status: "active" },
                    { mode },
                    { new: true, upsert: true }
                );

                const switchMsg = {
                    sender: "system", type: "mode_switch",
                    text: mode === "human"
                        ? "You are now connected with our support team. A human agent will respond shortly."
                        : "You are now chatting with Vision, our AI fashion assistant.",
                    mode: mode, timestamp: Date.now()
                };

                session.messages.push(switchMsg);
                await session.save();

                io.to(userId).emit("receive-message", switchMsg);
                io.to(userId).emit("mode-switched", { mode });

                if (mode === "human") {
                    io.to("admin-room").emit("mode-switched", { userId, mode: "human" });
                }
            } catch (err) {
                console.error("Switch mode error:", err);
            }
        });

        socket.on("typing", ({ userId, sender }) => {
            if (sender === "user") {
                io.to("admin-room").emit("typing", { userId, sender });
            } else {
                io.to(userId).emit("typing", { sender });
            }
        });

        socket.on("seen", async ({ userId, messageId }) => {
            await chatSessionModel.updateOne(
                { userId, "messages._id": messageId },
                { $set: { "messages.$.seen": true } }
            );
            io.to(userId).emit("seen", { messageId });
        });

        socket.on("disconnect", () => {
            console.log("User disconnected");
        });
    });

    return io;
};

export { initSocket, io };
