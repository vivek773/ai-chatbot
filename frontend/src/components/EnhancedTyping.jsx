import React, { useState, useEffect } from 'react';

const EnhancedTyping = ({ 
  text = '', 
  speed = 'normal',
  onComplete = () => {},
  showThinking = true
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isThinking, setIsThinking] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [progress, setProgress] = useState(0);

  const speedMap = {
    slow: 60,
    normal: 40,
    fast: 20,
    veryFast: 10
  };

  const typingSpeed = speedMap[speed] || speedMap.normal;

  useEffect(() => {
    if (!text) return;

    // Show thinking animation first
    setIsThinking(true);
    const thinkingTime = Math.min(1500, Math.max(500, text.length * 2));
    
    const thinkingTimer = setTimeout(() => {
      setIsThinking(false);
      setIsTyping(true);
      startTyping();
    }, thinkingTime);

    return () => clearTimeout(thinkingTimer);
  }, [text]);

  const startTyping = () => {
    let currentIndex = 0;
    const words = text.split(' ');
    let wordIndex = 0;

    const typeNextWord = () => {
      if (wordIndex < words.length) {
        // Type word by word for more natural feel
        const nextText = words.slice(0, wordIndex + 1).join(' ');
        setDisplayedText(nextText);
        wordIndex++;
        
        // Calculate progress
        const newProgress = Math.round((wordIndex / words.length) * 100);
        setProgress(newProgress);

        // Add random typing delays for realism
        const delay = typingSpeed + Math.random() * 30;
        
        // Occasionally "pause" to think (for longer sentences)
        if (Math.random() < 0.1 && wordIndex > words.length * 0.3) {
          setTimeout(typeNextWord, delay * 3);
        } else {
          setTimeout(typeNextWord, delay);
        }
      } else {
        // Typing complete
        setIsTyping(false);
        setTimeout(() => onComplete(), 300);
      }
    };

    typeNextWord();
  };

  if (isThinking && showThinking) {
    return (
      <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-gray-700">Thinking...</span>
          <span className="text-xs text-gray-500">Processing your request</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="bg-gray-100 border border-gray-200 rounded-lg p-4">
        {/* Display text with typing cursor */}
        <div className="whitespace-pre-wrap">
          {displayedText}
          {isTyping && (
            <span className="inline-block w-[2px] h-5 bg-blue-500 ml-1 animate-pulse align-middle"></span>
          )}
        </div>

        {/* Progress indicator */}
        {isTyping && (
          <div className="mt-3">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>AI is typing...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300 ease-out rounded-full"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Speed indicator */}
        {isTyping && (
          <div className="mt-2 flex items-center text-xs text-gray-400">
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
            </svg>
            Typing speed: {speed}
          </div>
        )}

        {/* Complete indicator */}
        {!isTyping && !isThinking && displayedText === text && (
          <div className="mt-2 text-xs text-green-600 flex items-center">
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Message complete
          </div>
        )}
      </div>
    </div>
  );
};

export default EnhancedTyping;