import axios from "axios";

// Get backend API URL from environment or fallback to local backend

const API_BASE = process.env.REACT_APP_API_BASE || "http://127.0.0.1:8000/api/";


// Create axios instance for reusable config
const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // enables CORS cookie handling
});

// Send user message to backend AI API
export const sendToAI = async (message) => {
  try {
    const response = await api.post("/chat/", { message });

    // Backend sends { reply: "text" }
    return response.data.reply || "⚠ No response received.";
  } catch (error) {
    console.error("API ERROR:", error);

    // Return readable error messages
    if (error.response) {
      return `❌ Server Error: ${error.response.data?.error || "Something went wrong"}`;
    } else if (error.request) {
      return "⚠ No response received. Check backend availability.";
    } else {
      return `⚠ Error: ${error.message}`;
    }
  }
};

export default api;
