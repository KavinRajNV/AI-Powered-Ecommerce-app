import userModel from "../models/userModel.js";

// ============================
// ADD PRODUCT TO CART
// ============================
const addToCart = async (req, res) => {
  try {
    const { userId, itemId, size } = req.body;

    if (!itemId || !size) {
      return res.json({ success: false, message: "Invalid cart data: itemId and size are required" });
    }

    const userData = await userModel.findById(userId);
    if (!userData) {
      return res.json({ success: false, message: "User not found" });
    }

    let cartData = userData.cartData || {};

    if (cartData[itemId]) {
      if (cartData[itemId][size]) {
        cartData[itemId][size] += 1;
      } else {
        cartData[itemId][size] = 1;
      }
    } else {
      cartData[itemId] = {};
      cartData[itemId][size] = 1;
    }

    await userModel.findByIdAndUpdate(userId, { cartData });

    res.json({ success: true, message: "Item added to cart" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Something went wrong" });
  }
};

// ============================
// UPDATE CART (INCREMENT / DECREMENT / REMOVE)
// ============================
const updateCart = async (req, res) => {
  try {
    const { userId, itemId, size, quantity } = req.body;

    if (!itemId || !size) {
      return res.json({ success: false, message: "Invalid cart data: itemId and size are required" });
    }

    const userData = await userModel.findById(userId);
    if (!userData) {
      return res.json({ success: false, message: "User not found" });
    }

    let cartData = userData.cartData || {};

    // If item or size doesn't exist
    if (!cartData[itemId] || !cartData[itemId][size]) {
      return res.json({ success: false, message: "Item not found in cart" });
    }

    // If quantity is 0 → remove size
    if (quantity <= 0) {
      delete cartData[itemId][size];

      // If no sizes left → remove item
      if (Object.keys(cartData[itemId]).length === 0) {
        delete cartData[itemId];
      }
    } else {
      cartData[itemId][size] = quantity;
    }

    await userModel.findByIdAndUpdate(userId, { cartData });

    res.json({ success: true, message: "Cart updated" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Something went wrong" });
  }
};

// ============================
// GET USER CART DATA
// ============================
const getUserCart = async (req, res) => {
  try {
    const { userId } = req.body;

    const userData = await userModel.findById(userId);
    if (!userData) {
      return res.json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      cartData: userData.cartData || {}
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Something went wrong" });
  }
};

// ============================
// MERGE GUEST CART
// ============================
const mergeCart = async (req, res) => {
  try {
    const { userId, guestCart } = req.body;

    const userData = await userModel.findById(userId);
    if (!userData) {
      return res.json({ success: false, message: "User not found" });
    }

    let cartData = userData.cartData || {};

    // guestCart expected format: { itemId: { size: quantity } }
    for (const [itemId, sizes] of Object.entries(guestCart)) {
      if (!cartData[itemId]) {
        cartData[itemId] = {};
      }

      for (const [size, quantity] of Object.entries(sizes)) {
        if (cartData[itemId][size]) {
          cartData[itemId][size] += quantity;
        } else {
          cartData[itemId][size] = quantity;
        }
      }
    }

    await userModel.findByIdAndUpdate(userId, { cartData });
    res.json({ success: true, message: "Cart merged", cartData });

  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error merging cart" });
  }
};

export { addToCart, updateCart, getUserCart, mergeCart };
