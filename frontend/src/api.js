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

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}
