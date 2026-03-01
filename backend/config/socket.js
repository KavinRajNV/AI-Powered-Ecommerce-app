import { Server } from "socket.io";
import chatSessionModel from "../models/chatSessionModel.js";
import { getAIResponse } from "../utils/chatAI.js";

let io;

const initSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    io.on("connection", (socket) => {
        console.log("User connected:", socket.id);

        socket.on("join-user", async ({ userId }) => {
            socket.join(userId);
            console.log(`User ${userId} joined room`);
        });

        socket.on("join-admin", () => {
            socket.join("admin-room");
            console.log("Admin joined admin-room");
        });

        socket.on("send-message", async (data) => {
            const { userId, sender, text } = data;

            // 1. Find or Create Session
            let session = await chatSessionModel.findOne({ userId, status: "active" });
            if (!session) {
                session = new chatSessionModel({ userId, messages: [] });
            }

            // 2. Add Message to DB
            const newMessage = { sender, text, timestamp: Date.now(), seen: false };
            session.messages.push(newMessage);
            session.lastMessage = text;
            session.updatedAt = Date.now();
            await session.save();

            // 3. Emit to admin room only (user already sees their own message locally)
            io.to("admin-room").emit("receive-message", { userId, ...newMessage });

            // 4. Handle AI Logic if in AI Mode
            if (session.mode === "ai" && sender === "user") {
                // Check for auto-escalation
                const triggers = ["not helpful", "wrong", "talk to human", "human", "agent", "person", "representative"];
                if (triggers.some(t => text.toLowerCase().includes(t))) {
                    session.mode = "human";
                    await session.save();

                    const escalationMsg = {
                        sender: "ai",
                        text: "I'm connecting you with a human agent right now. Please wait a moment... 👨‍💼",
                        timestamp: Date.now()
                    };
                    session.messages.push(escalationMsg);
                    await session.save();

                    io.to(userId).emit("receive-message", escalationMsg);
                    io.to("admin-room").emit("mode-switched", { userId, mode: "human" });
                } else {
                    // Get AI Response using Centralized Utility
                    try {
                        // Emit typing indicator
                        io.to(userId).emit("typing", { sender: "ai" });

                        const aiResponse = await getAIResponse(text, session.messages);

                        const aiMessage = {
                            sender: "ai",
                            type: aiResponse.type || "text",
                            text: aiResponse.message || aiResponse.text || "",
                            message: aiResponse.message || aiResponse.text || "",
                            products: aiResponse.products,
                            order: aiResponse.order,
                            timestamp: Date.now()
                        };

                        // Always emit to user first, then try to save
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
                            text: "I'm having a bit of trouble right now. Could you try again in a second? 🙏",
                            timestamp: Date.now()
                        });
                    }
                }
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
            // Update seen status in DB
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
