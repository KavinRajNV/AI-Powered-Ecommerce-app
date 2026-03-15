import orderModel from '../models/orderModel.js';
import userModel from '../models/userModel.js';
import { sendEmail } from "../utils/mailService.js";
import { generateTemplate } from "../utils/emailTemplates.js";
import Razorpay from 'razorpay';
import crypto from 'crypto';

// Placing orders using COD method
const placeOrder = async (req, res) => {
    try {
        const { userId, items, amount, address, couponCode, discount } = req.body;

        if (!userId || !items || !amount || !address) {
            return res.json({ success: false, message: "Missing required fields" });
        }

        const orderData = {
            userId,
            items,
            amount,
            address,
            couponCode: couponCode || "",
            discount: discount || 0,
            paymentMethod: "COD",
            payment: false,
            orderDate: Date.now(),
            date: Date.now(),
            status: "Order placed"
        }

        const newOrder = new orderModel(orderData);
        await newOrder.save();
        await userModel.findByIdAndUpdate(userId, { cartData: {} });

        res.json({ success: true, message: "Order placed successfully", order: newOrder });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Something went wrong" });
    }
}


// Placing orders using Stripe method
const placeOrderStripe = async (req, res) => {
    try {
        const { userId, items, amount, address, paymentMethod } = req.body;
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Something went wrong" });
    }
}

// Create Razorpay order
const createRazorpayOrder = async (req, res) => {
    try {
        const { amount } = req.body;

        console.log("Creating Razorpay order for amount:", amount);

        if (!amount || amount <= 0) {
            return res.json({ success: false, message: "Invalid amount" });
        }

        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            console.log("Razorpay credentials missing:", {
                keyId: process.env.RAZORPAY_KEY_ID ? "present" : "missing",
                keySecret: process.env.RAZORPAY_KEY_SECRET ? "present" : "missing"
            });
            return res.json({ success: false, message: "Razorpay credentials not configured" });
        }

        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        const options = {
            amount: Math.round(amount * 100), // Convert to paise
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        };

        console.log("Razorpay options:", options);

        const order = await razorpay.orders.create(options);

        console.log("Razorpay order created:", order.id);

        res.json({
            success: true,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
        });
    } catch (error) {
        console.error("Razorpay order creation error:", error.message, error);
        res.json({ success: false, message: `Failed to create Razorpay order: ${error.message}` });
    }
}

// Placing order using Razorpay method (after payment verification)
const placeOrderRazorpay = async (req, res) => {
    try {
        const { userId, items, amount, address, paymentMethod, razorpayOrderId, razorpayPaymentId, razorpaySignature, couponCode, discount } = req.body;

        if (!userId || !items || !amount || !address) {
            return res.json({ success: false, message: "Missing required fields" });
        }

        // Verify payment signature
        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            console.log("Razorpay credentials missing");
            return res.json({ success: false, message: "Razorpay credentials not configured" });
        }

        if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
            console.log("Missing payment details:", { razorpayOrderId, razorpayPaymentId, razorpaySignature: razorpaySignature ? "present" : "missing" });
            return res.json({ success: false, message: "Invalid payment response" });
        }

        const generatedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpayOrderId}|${razorpayPaymentId}`)
            .digest('hex');

        console.log("Signature verification:", {
            expected: generatedSignature,
            received: razorpaySignature,
            match: generatedSignature === razorpaySignature
        });

        if (generatedSignature !== razorpaySignature) {
            console.log("Payment signature verification failed");
            return res.json({ success: false, message: "Payment verification failed" });
        }

        const orderData = {
            userId,
            items,
            amount,
            address,
            couponCode: couponCode || "",
            discount: discount || 0,
            paymentMethod: "Razorpay",
            payment: true,
            orderDate: Date.now(),
            date: Date.now(),
            status: "Order placed",
            razorpayOrderId,
            razorpayPaymentId,
        }

        const newOrder = new orderModel(orderData);
        await newOrder.save();
        await userModel.findByIdAndUpdate(userId, { cartData: {} });

        console.log("Order created successfully:", newOrder._id);
        res.json({ success: true, message: "Order placed successfully", order: newOrder });
    } catch (error) {
        console.log("Razorpay order error:", error);
        res.json({ success: false, message: error.message || "Something went wrong" });
    }
}

// All orders data for Admin Panel
const allOrders = async (req, res) => {
    try {
        const orders = await orderModel.find().sort({ date: -1 });
        res.json({ success: true, orders });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Something went wrong" });
    }
}

// User order Data for Frontend
const userOrders = async (req, res) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.json({ success: false, message: "User ID is required" });
        }

        const orders = await orderModel.find({ userId }).sort({ date: -1 });
        res.json({ success: true, orders });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Something went wrong" });
    }
}

// Update order status
const updateStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body;

        if (!orderId || !status) {
            return res.json({ success: false, message: "Order ID and status are required" });
        }

        const validStatuses = ["Order placed", "Packed", "Shipped", "Out for delivery", "Delivered"];
        if (!validStatuses.includes(status)) {
            return res.json({ success: false, message: "Invalid status" });
        }

        const updatedOrder = await orderModel.findByIdAndUpdate(
            orderId,
            { status },
            { new: true }
        );

        if (!updatedOrder) {
            return res.json({ success: false, message: "Order not found" });
        }

        // --- STEP 5 & 6: OPERATIONAL EMAILS ---
        try {
            const user = await userModel.findById(updatedOrder.userId);
            if (user && user.email) {
                let subject = "";
                let title = "";
                let message = "";
                let buttonText = "";
                let buttonLink = "";

                if (status === "Shipped") {
                    subject = "🚚 Your Order is on the way!";
                    title = "Order Dispatched!";
                    message = `Great news! Your order <b>#${orderId}</b> has been dispatched and is currently on its way to you. 
                              <br><br>📦 <b>Items</b>: ${updatedOrder.items.length} items
                              <br>🚚 <b>Expected Delivery</b>: 3-5 Business Days`;
                    buttonText = "Track Order";
                    buttonLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/orders`;
                } else if (status === "Delivered") {
                    subject = "📦 Delivered! Tell us how it was ❤️";
                    title = "Order Delivered!";
                    message = `Your order <b>#${orderId}</b> has been successfully delivered. We hope you love your new Forever fashion! 
                              <br><br>Please take a moment to share your feedback so we can keep improving.`;
                    buttonText = "Give Feedback";
                    buttonLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/feedback/${orderId}`;
                }

                if (subject) {
                    const html = generateTemplate(title, message, buttonText, buttonLink);
                    await sendEmail(user.email, subject, html);
                }
            }
        } catch (emailError) {
            console.error("Order Status Email Error:", emailError);
        }

        res.json({ success: true, message: "Order status updated", order: updatedOrder });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Something went wrong" });
    }
}

const trackOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const order = await orderModel.findById(orderId);
        if (!order) {
            return res.json({ success: false, message: "Order not found" });
        }
        res.json({ success: true, order });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Invalid Order ID" });
    }
}

export { placeOrder, placeOrderStripe, placeOrderRazorpay, createRazorpayOrder, allOrders, userOrders, updateStatus, trackOrder };