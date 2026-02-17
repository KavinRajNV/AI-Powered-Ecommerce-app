import axios from "axios";

// Access environment variable for backend URL
const backendUrl = import.meta.env.VITE_BACKEND_URL;

export const semanticSearch = async (query) => {
    try {
        const response = await axios.post(
            `${backendUrl}/api/ai/semantic-search`,
            { query }
        );
        return response.data;
    } catch (error) {
        console.error("AI Search Error:", error);
        return { success: false, message: error.message };
    }
};
