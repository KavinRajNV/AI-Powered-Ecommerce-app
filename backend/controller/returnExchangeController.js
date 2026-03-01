import returnRequestModel from "../models/returnModel.js";
import exchangeRequestModel from "../models/exchangeModel.js";
import orderModel from "../models/orderModel.js";

// User: Request Return
const requestReturn = async (req, res) => {
    try {
        const { orderId, reason } = req.body;
        const userId = req.body.userId;

        const order = await orderModel.findById(orderId);
        if (!order || order.userId !== userId) {
            return res.json({ success: false, message: "Order not found" });
        }

        if (order.status !== "Delivered") {
            return res.json({ success: false, message: "Only delivered orders can be returned" });
        }

        // 7 days check
        const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;
        if (Date.now() - order.date > sevenDaysInMs) {
            return res.json({ success: false, message: "Return window (7 days) has expired" });
        }

        // Prevent duplicate
        const existing = await returnRequestModel.findOne({ orderId });
        if (existing) {
            return res.json({ success: false, message: "Return request already submitted" });
        }

        const newRequest = new returnRequestModel({ orderId, userId, reason, date: Date.now() });
        await newRequest.save();

        res.json({ success: true, message: "Return request submitted successfully" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// User: Request Exchange
const requestExchange = async (req, res) => {
    try {
        const { orderId, reason, newSize } = req.body;
        const userId = req.body.userId;

        const order = await orderModel.findById(orderId);
        if (!order || order.userId !== userId) {
            return res.json({ success: false, message: "Order not found" });
        }

        if (order.status !== "Delivered") {
            return res.json({ success: false, message: "Only delivered orders can be exchanged" });
        }

        const existing = await exchangeRequestModel.findOne({ orderId });
        if (existing) {
            return res.json({ success: false, message: "Exchange request already submitted" });
        }

        const newRequest = new exchangeRequestModel({ orderId, userId, reason, newSize, date: Date.now() });
        await newRequest.save();

        res.json({ success: true, message: "Exchange request submitted successfully" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// Admin: Get all requests
const getAllRequests = async (req, res) => {
    try {
        const returns = await returnRequestModel.find({}).sort({ date: -1 });
        const exchanges = await exchangeRequestModel.find({}).sort({ date: -1 });
        res.json({ success: true, returns, exchanges });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// Admin: Update Status
const updateRequestStatus = async (req, res) => {
    try {
        const { requestId, type, status } = req.body; // type: 'return' or 'exchange'

        let updated;
        if (type === 'return') {
            updated = await returnRequestModel.findByIdAndUpdate(requestId, { status }, { new: true });
        } else {
            updated = await exchangeRequestModel.findByIdAndUpdate(requestId, { status }, { new: true });
        }

        if (!updated) {
            return res.json({ success: false, message: "Request not found" });
        }

        res.json({ success: true, message: `Request ${status}` });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

export { requestReturn, requestExchange, getAllRequests, updateRequestStatus };
