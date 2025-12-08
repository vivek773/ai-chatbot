export async function sendToAI(message) {
  try {
    const response = await fetch(
      `${process.env.REACT_APP_API_URL}/api/chat/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      }
    );

    if (!response.ok) {
      throw new Error("Network error: " + response.status);
    }

    const data = await response.json();

    // return clean string instead of full object
    return data.reply;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}
