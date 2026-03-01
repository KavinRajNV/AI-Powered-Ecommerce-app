/**
 * Automatically generates AI tags based on product metadata
 * @param {Object} product 
 * @returns {Array} tags
 */
export function autoTagProduct(product) {
    const tags = new Set();
    const name = (product.name || "").toLowerCase();
    const desc = (product.description || "").toLowerCase();
    const category = (product.category || "").toLowerCase();
    const subCategory = (product.subCategory || "").toLowerCase();

    // 1. Seasonality
    if (name.includes("winter") || desc.includes("winter") || name.includes("hoodie") || name.includes("jacket")) {
        tags.add("winter");
    }
    if (name.includes("summer") || desc.includes("summer") || name.includes("lightweight") || name.includes("cotton")) {
        tags.add("summer");
        tags.add("breathable");
    }

    // 2. Gender
    if (category === "men") tags.add("male");
    if (category === "women") tags.add("female");
    if (category === "kids") tags.add("child");

    // 3. Style/Occasion
    if (name.includes("formal") || desc.includes("formal") || name.includes("shirt")) {
        tags.add("formal");
    }
    if (name.includes("casual") || desc.includes("casual") || name.includes("t-shirt")) {
        tags.add("casual");
    }
    if (name.includes("streetwear") || name.includes("oversized") || name.includes("graphic")) {
        tags.add("streetwear");
        tags.add("trendy");
    }

    // 4. Material
    if (name.includes("denim") || desc.includes("denim")) tags.add("denim");
    if (name.includes("leather") || desc.includes("leather")) tags.add("leatherseries");

    return Array.from(tags);
}
