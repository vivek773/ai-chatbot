import { useState, useEffect, useRef } from "react";
import { sendToAI } from "./api";
import { Toaster, toast } from "react-hot-toast";
import EnhancedTyping from "./components/EnhancedTyping";

function App() {
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem("chatHistory");
    return saved ? JSON.parse(saved) : [];
  });
  
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState("normal"); // slow, normal, fast, veryFast
  const [isEnhancedTyping, setIsEnhancedTyping] = useState(true);

  const chatEndRef = useRef(null);

  // Save messages to localStorage
  useEffect(() => {
    localStorage.setItem("chatHistory", JSON.stringify(messages));
  }, [messages]);
  
  // Auto scroll to bottom
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    // Add user message
    const userMsg = { 
      sender: "user", 
      text: input,
      timestamp: Date.now()
    };
    setMessages((prev) => [...prev, userMsg]);

    const userInput = input;
    setInput("");
    setIsLoading(true);

    try {
      // Create placeholder for bot message
      const botMessageId = Date.now();
      const botMessage = { 
        sender: "bot", 
        text: "",
        id: botMessageId,
        isEnhanced: isEnhancedTyping,
        isTyping: isEnhancedTyping
      };
      setMessages((prev) => [...prev, botMessage]);

      // Call AI API
      const reply = await sendToAI(userInput);

      if (isEnhancedTyping) {
        // Update with enhanced typing
        setMessages((prev) => 
          prev.map(msg => 
            msg.id === botMessageId 
              ? { 
                  ...msg, 
                  enhancedText: reply,
                  speed: typingSpeed,
                  isTyping: true 
                } 
              : msg
          )
        );
      } else {
        // Fallback to old typing animation
        simulateTypingResponse(reply, (typed) => {
          setMessages((prev) => {
            const updated = [...prev];
            const lastMessage = updated[updated.length - 1];
            if (lastMessage.sender === "bot") {
              lastMessage.text = typed;
            }
            return updated;
          });
        });
      }

    } catch (error) {
      toast.error("Backend error — check Django logs");
      // Remove the loading message on error
      setMessages((prev) => prev.filter(msg => !msg.isTyping));
    } finally {
      setIsLoading(false);
    }
  };

  // Old typing animation (fallback)
  const simulateTypingResponse = (text, callback) => {
    let index = 0;
    const interval = setInterval(() => {
      callback(text.slice(0, index));
      index++;
      if (index > text.length) clearInterval(interval);
    }, 40);
  };

  const handleTypingComplete = (messageId) => {
    setMessages((prev) =>
      prev.map(msg =>
        msg.id === messageId
          ? {
              ...msg,
              text: msg.enhancedText || msg.text,
              isTyping: false,
              enhancedText: undefined
            }
          : msg
      )
    );
  };

  const clearChat = () => {
    setMessages([]);
    toast.success("Chat cleared!");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      <Toaster position="top-right" />
      
      {/* Header with controls */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 flex justify-between items-center">
        <div className="flex items-center">
          <div className="mr-3 text-2xl">🤖</div>
          <h1 className="text-xl font-bold">AI Chatbot</h1>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm">Enhanced Typing:</span>
            <button
              onClick={() => setIsEnhancedTyping(!isEnhancedTyping)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isEnhancedTyping ? 'bg-green-500' : 'bg-gray-300'
              }`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                isEnhancedTyping ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>
          
          <button
            onClick={clearChat}
            className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-sm rounded-lg transition-colors"
          >
            Clear Chat
          </button>
        </div>
      </div>

      {/* Typing speed selector */}
      <div className="bg-white border-b px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Typing Speed:</span>
            <select
              value={typingSpeed}
              onChange={(e) => setTypingSpeed(e.target.value)}
              className="text-sm border rounded-lg px-3 py-1"
              disabled={!isEnhancedTyping}
            >
              <option value="slow">Slow</option>
              <option value="normal">Normal</option>
              <option value="fast">Fast</option>
              <option value="veryFast">Very Fast</option>
            </select>
          </div>
          
          {isEnhancedTyping && (
            <div className="text-xs text-gray-500">
              Current: <span className="font-medium">{typingSpeed}</span>
            </div>
          )}
        </div>
        
        <div className="text-xs text-gray-500">
          {messages.length} messages
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <div className="text-6xl mb-4">🤖</div>
            <h3 className="text-xl font-semibold mb-2">Start a conversation</h3>
            <p className="text-center mb-6 max-w-md">
              I'm your AI assistant. Ask me anything and I'll respond with realistic typing!
            </p>
            <div className="text-sm text-gray-400">
              {isEnhancedTyping ? "Enhanced typing is ON" : "Basic typing is ON"}
            </div>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.sender === "user" ? (
                <div className="max-w-[70%]">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-3 rounded-2xl rounded-br-none">
                    {msg.text}
                  </div>
                  <div className="text-xs text-gray-500 text-right mt-1">
                    {new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                </div>
              ) : msg.isTyping && msg.isEnhanced ? (
                <div className="max-w-[80%]">
                  <EnhancedTyping
                    text={msg.enhancedText || ""}
                    speed={msg.speed || typingSpeed}
                    onComplete={() => handleTypingComplete(msg.id)}
                    showThinking={true}
                  />
                </div>
              ) : (
                <div className="max-w-[70%]">
                  <div className="bg-gray-100 border border-gray-200 text-gray-800 p-3 rounded-2xl rounded-bl-none">
                    {msg.text}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t bg-white p-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <textarea
                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none pr-12"
                placeholder="Type your message... (Press Enter to send)"
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
              />
              <div className="absolute right-3 bottom-3 text-xs text-gray-400">
                {input.length}/1000
              </div>
            </div>
            
            <button
              onClick={sendMessage}
              disabled={isLoading || !input.trim()}
              className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  <span>Sending...</span>
                </div>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                  <span>Send</span>
                </>
              )}
            </button>
          </div>
          
          <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
            <div>
              {isEnhancedTyping ? (
                <span className="flex items-center text-green-600">
                  <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Enhanced typing enabled
                </span>
              ) : (
                <span className="text-gray-500">Basic typing mode</span>
              )}
            </div>
            <div className="space-x-4">
              <span>Press Enter to send</span>
              <span>•</span>
              <span>Shift + Enter for new line</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;