import orderModel from "../models/orderModel.js";
import { prepareData, trainModel, predictNextDays } from "../ml/salesPredictor.js";
import { sendEmail } from "../utils/emailService.js";

/**
 * Internal logic for generating predictions and checking for alerts.
 * Used by both the API endpoint and the background cron job.
 */
export const processSalesPredictions = async () => {
    try {
        const orders = await orderModel.find();
        const data = prepareData(orders);

        if (data.length < 5) {
            console.log("Prediction System: Not enough data points (need at least 5 days) to train model.");
            return { success: false, message: "Not enough historical data points." };
        }

        const model = trainModel(data);
        const lastDayIndex = data[data.length - 1].day;
        const lastRevenue = data[data.length - 1].revenue;

        const predictions = predictNextDays(model, lastDayIndex);

        // Alert Logic: Anomalies check
        const nextDayPredicted = predictions[0].predictedRevenue;

        if (nextDayPredicted < lastRevenue * 0.7 && lastRevenue > 0) {
            await sendEmail(
                "⚠️ AI Alert: Sales Drop Predicted",
                `Our AI has detected a potential significant drop in sales for tomorrow. 
                \nYesterday's Revenue: ₹${lastRevenue.toLocaleString()}
                \nPredicted for Tomorrow: ₹${nextDayPredicted.toLocaleString()}
                \nPlease review your active inventory and marketing campaigns.`
            );
        } else if (nextDayPredicted > lastRevenue * 1.5 && lastRevenue > 0) {
            await sendEmail(
                "🚀 AI Alert: Sales Spike Incoming",
                `Great news! Our AI predicts a major surge in sales for tomorrow. 
                \nYesterday's Revenue: ₹${lastRevenue.toLocaleString()}
                \nPredicted for Tomorrow: ₹${nextDayPredicted.toLocaleString()}
                \nEnsure your top-selling products are well-stocked for the demand!`
            );
        }

        return {
            success: true,
            historicalData: data,
            predictions,
            trend: model.slope > 0 ? "Upward" : "Downward"
        };

    } catch (error) {
        console.error("Prediction Process Error:", error);
        throw error;
    }
};

/**
 * API handler to return predictions for the Admin Dashboard
 */
export const getPredictions = async (req, res) => {
    try {
        const result = await processSalesPredictions();
        res.json(result);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
