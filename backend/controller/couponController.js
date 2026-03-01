import couponModel from "../models/couponModel.js";

export const applyCoupon = async (req, res) => {
    try {
        const { couponCode, subtotal } = req.body;

        if (!couponCode) {
            return res.json({ success: false, message: "Coupon code is required" });
        }

        const coupon = await couponModel.findOne({ code: couponCode.toUpperCase(), isActive: true });

        if (coupon) {
            if (new Date() > coupon.expiry) {
                return res.json({ success: false, message: "Coupon has expired" });
            }

            const discount = (subtotal * (coupon.discount / 100)).toFixed(2);
            const newTotal = (subtotal - discount).toFixed(2);

            return res.json({
                success: true,
                message: `Coupon applied! ${coupon.discount}% OFF`,
                discount: parseFloat(discount),
                newTotal: parseFloat(newTotal)
            });
        }

        // Hardcoded Fallback for initial demo/migration
        if (couponCode.toUpperCase() === "WELCOME20" || couponCode.toUpperCase() === "THANKYOU20") {
            const discountValue = couponCode.toUpperCase() === "WELCOME20" ? 0.2 : 0.2;
            const discount = (subtotal * discountValue).toFixed(2);
            const newTotal = (subtotal - discount).toFixed(2);

            return res.json({
                success: true,
                message: "Applied! 20% OFF",
                discount: parseFloat(discount),
                newTotal: parseFloat(newTotal)
            });
        }

        return res.json({ success: false, message: "Invalid coupon code" });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Something went wrong" });
    }
}
