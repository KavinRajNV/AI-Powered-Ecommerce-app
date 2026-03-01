/**
 * Analyzes product sales velocity over different time periods.
 */
export const analyzeProductSales = (orders) => {
    const productStats = {};

    orders.forEach(order => {
        order.items?.forEach(item => {
            if (!productStats[item.productId]) {
                productStats[item.productId] = {
                    totalSold: 0,
                    last7Days: 0,
                    last30Days: 0
                };
            }

            productStats[item.productId].totalSold += item.quantity;

            const daysAgo = (Date.now() - new Date(order.date).getTime()) / (1000 * 60 * 60 * 24);

            if (daysAgo <= 7) {
                productStats[item.productId].last7Days += item.quantity;
            }

            if (daysAgo <= 30) {
                productStats[item.productId].last30Days += item.quantity;
            }
        });
    });

    return productStats;
};

/**
 * Classifies products based on their sales performance.
 */
export const classifyProducts = (stats, products) => {
    return products.map(product => {
        const prodId = product._id.toString();
        const data = stats[prodId] || {
            totalSold: 0,
            last7Days: 0,
            last30Days: 0
        };

        let status = "normal";

        // Logic-based classification
        if (data.last7Days > 10) status = "hot";
        else if (data.last30Days < 2) status = "dead";
        else if (data.last7Days > 5) status = "rising";

        return {
            ...product.toObject(),
            stats: data,
            status
        };
    });
};

/**
 * Predicts whether a product needs restocking and suggests a quantity.
 */
export const predictStockNeed = (products) => {
    return products.map(p => {
        let recommendation = "stable";
        let restockQty = 0;

        if (p.status === "hot") {
            recommendation = "restock";
            // Suggest 3 weeks worth of stock based on last 7 days velocity
            restockQty = Math.ceil(p.stats.last7Days * 3);
        } else if (p.status === "rising") {
            recommendation = "monitor";
            restockQty = Math.ceil(p.stats.last7Days * 2);
        } else if (p.status === "dead") {
            recommendation = "stop";
        }

        return {
            ...p,
            recommendation,
            restockQty
        };
    });
};
