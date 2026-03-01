/**
 * Fashion Intelligence Rules Engine
 */

const colorMap = {
    Light: ["peach", "pastel blue", "mint", "lavender", "beige"],
    Medium: ["teal", "olive", "maroon", "navy", "mustard"],
    Dark: ["white", "sky blue", "yellow", "cream", "light grey"]
};

/**
 * STEP 4: Body Type Logic
 */
const getBodyFit = (bodyType) => {
    const fits = {
        "Slim": ["Slim Fit", "Layered"],
        "Average": ["Regular Fit"],
        "Heavy": ["Loose Fit", "Vertical Stripes"]
    };
    return fits[bodyType] || ["Regular Fit"];
};

/**
 * STEP 5: Style Logic
 */
const getStyle = (age, gender) => {
    let styles = [];
    const ageVal = parseInt(age);

    if (ageVal < 18) {
        styles = ["Playful", "Comfort"];
    } else if (ageVal >= 18 && ageVal <= 30) {
        styles = ["Streetwear", "Smart Casual"];
    } else {
        styles = ["Formal", "Minimal"];
    }

    if (gender === "Female") {
        styles.push("Elegant");
    }

    return styles;
};

/**
 * Helper to shuffle and pick N items
 */
const getRandomItems = (arr, n = 3) => {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, n);
};

export { colorMap, getBodyFit, getStyle, getRandomItems };
