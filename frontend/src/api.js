import axios from "axios";

const API_BASE = process.env.REACT_APP_API_BASE || "http://127.0.0.1:8000/api";

export const sendToAI = async (message) => {
  try {
    const response = await axios.post(`${API_BASE}/chat/`, {
      message: message,
    });

    return response.data.reply; // assuming backend sends {reply: "..."}
  } catch (error) {
    console.error("API ERROR:", error);
    throw error;
  }
};
