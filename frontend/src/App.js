import { useState } from "react";
import { sendToAI } from "./api";
import toast from "react-hot-toast";
import { useRef, useEffect } from "react";

function App() {
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem("chatHistory");
    return saved ? JSON.parse(saved) : [];
  });
  
  const [input, setInput] = useState("");

  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    localStorage.setItem("chatHistory", JSON.stringify(messages));
  }, [messages]);
  

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const simulateTypingResponse = (text, callback) => {
    let index = 0;
    const interval = setInterval(() => {
      callback(text.slice(0, index));
      index++;
      if (index > text.length) clearInterval(interval);
    }, 40);
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);

    let userInput = input;
    setInput("");

    let botMessage = { sender: "bot", text: "" };
    setMessages((prev) => [...prev, botMessage]);

    try {
      const reply = await sendToAI(userInput);

      // Typing animation
      simulateTypingResponse(reply, (typed) => {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1].text = typed;
          return updated;
        });
      });
    } catch (error) {
      toast.error("Backend error — check Django logs");
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Chat header */}
      <div className="bg-blue-600 text-white p-4 text-center font-semibold text-lg">
        AI Chatbot
      </div>

      {/* Message area */}

      <div className="flex flex-col p-4 gap-2 overflow-auto flex-grow">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`p-2 rounded-lg max-w-xs ${
              msg.sender === "user"
                ? "bg-blue-500 text-white self-end"
                : "bg-gray-200 text-black self-start"
            }`}
          >
            {msg.text}
          </div>
        ))}

        {/* Auto scroll anchor */}
        <div ref={chatEndRef}></div>
      </div>

      {/* Input area */}
      <div className="p-4 bg-white flex gap-2 border-t">
        <input
          type="text"
          className="flex-grow px-3 py-2 border rounded-lg outline-none"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <button
          onClick={sendMessage}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;
