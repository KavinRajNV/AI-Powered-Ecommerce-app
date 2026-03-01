import productModel from "../models/productModel.js";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";

/**
 * Fetches global stats for the admin dashboard
 */
export const getAdminStats = async (req, res) => {
    try {
        const totalProducts = await productModel.countDocuments();
        const totalOrders = await orderModel.countDocuments();
        const totalUsers = await userModel.countDocuments();

        const orders = await orderModel.find();
        const totalRevenue = orders.reduce((sum, order) => sum + (order.amount || 0), 0);

        // Advanced Stats
        const today = new Date().toDateString();
        const todayOrders = orders.filter(o => new Date(o.date).toDateString() === today);
        const todayRevenue = todayOrders.reduce((sum, o) => sum + (o.amount || 0), 0);

        const conversionRate = totalUsers > 0 ? ((totalOrders / totalUsers) * 100).toFixed(2) : 0;

        // Top Products Logic
        const productSales = {};
        orders.forEach(order => {
            order.items?.forEach(item => {
                if (!productSales[item._id]) productSales[item._id] = { name: item.name, quantity: 0, revenue: 0, image: item.image };
                productSales[item._id].quantity += (item.quantity || 1);
                productSales[item._id].revenue += (item.price * (item.quantity || 1));
            });
        });

        const topProducts = Object.values(productSales)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);

        res.json({
            success: true,
            totalProducts,
            totalOrders,
            totalUsers,
            totalRevenue,
            todayOrders: todayOrders.length,
            todayRevenue,
            conversionRate,
            topProducts
        });
    } catch (error) {
        console.error("Error fetching admin stats:", error);
        res.status(500).json({ success: false, message: "Error fetching stats" });
    }
};

/**
 * Fetches sales trend data for charts
 */
export const getSalesTrend = async (req, res) => {
    try {
        const orders = await orderModel.find().sort({ date: 1 });
        const grouped = {};

        orders.forEach(order => {
            const dateStr = new Date(order.date).toLocaleDateString();
            if (!grouped[dateStr]) grouped[dateStr] = 0;
            grouped[dateStr] += (order.amount || 0);
        });

        const result = Object.keys(grouped).map(date => ({
            date,
            sales: grouped[date]
        }));

        res.json({
            success: true,
            trend: result
        });
    } catch (error) {
        console.error("Error fetching sales trend:", error);
        res.status(500).json({ success: false, message: "Error fetching sales data" });
    }
};

/**
 * Fetches category distribution data
 */
export const getCategoryDistribution = async (req, res) => {
    try {
        const orders = await orderModel.find();
        const distribution = {};

        orders.forEach(order => {
            order.items?.forEach(item => {
                const cat = item.category || "General";
                if (!distribution[cat]) distribution[cat] = 0;
                distribution[cat] += (item.quantity || 1);
            });
        });

        const result = Object.keys(distribution).map(name => ({
            name,
            value: distribution[name]
        }));

        res.json({
            success: true,
            distribution: result
        });
    } catch (error) {
        console.error("Error fetching category distribution:", error);
        res.status(500).json({ success: false, message: "Error fetching distribution" });
    }
};
