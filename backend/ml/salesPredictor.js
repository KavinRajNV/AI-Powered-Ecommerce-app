/**
 * Prepares historical order data for ML analysis by grouping revenue by date.
 */
export const prepareData = (orders) => {
    const daily = {};

    orders.forEach(order => {
        const date = new Date(order.date).toISOString().split("T")[0];
        if (!daily[date]) daily[date] = 0;
        daily[date] += (order.amount || 0);
    });

    const dates = Object.keys(daily).sort();

    return dates.map((date, index) => ({
        day: index,
        date: date,
        revenue: daily[date]
    }));
};

/**
 * Trains a simple Linear Regression model on given revenue data.
 * y = slope * x + intercept
 */
export const trainModel = (data) => {
    let xSum = 0, ySum = 0, xySum = 0, xxSum = 0;
    const n = data.length;

    data.forEach(p => {
        xSum += p.day;
        ySum += p.revenue;
        xySum += p.day * p.revenue;
        xxSum += p.day * p.day;
    });

    // Calculate slope and intercept
    const slope = (n * xySum - xSum * ySum) / (n * xxSum - xSum * xSum);
    const intercept = (ySum - slope * xSum) / n;

    return { slope, intercept };
};

/**
 * Predicts revenue for the next 7 days using the trained model.
 */
export const predictNextDays = (model, lastDay) => {
    const predictions = [];

    for (let i = 1; i <= 7; i++) {
        const day = lastDay + i;
        const revenue = model.slope * day + model.intercept;

        predictions.push({
            day,
            predictedRevenue: Math.max(0, Math.round(revenue))
        });
    }

    return predictions;
};
