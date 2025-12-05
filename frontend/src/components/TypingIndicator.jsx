import React from 'react'

const TypingIndicator = ({ 
  thinking = false, 
  text = '', 
  speed = 'normal',
  showCursor = true,
  onComplete = () => {}
}) => {
  const [displayText, setDisplayText] = React.useState('')
  const [currentWordIndex, setCurrentWordIndex] = React.useState(0)
  const [isComplete, setIsComplete] = React.useState(false)
  const [charIndex, setCharIndex] = React.useState(0)
  
  const speedMap = {
    slow: 60,
    normal: 40,
    fast: 20,
    veryFast: 10
  }
  
  const currentSpeed = speedMap[speed] || speedMap.normal

  // Simulate thinking time based on text length
  const thinkingTime = React.useMemo(() => {
    if (!thinking) return 0
    const wordCount = text.split(' ').length
    return Math.min(2000, Math.max(500, wordCount * 100))
  }, [text, thinking])

  React.useEffect(() => {
    if (!text || isComplete) return

    let timeoutId
    let currentCharIndex = 0
    
    const typeNextChar = () => {
      if (currentCharIndex < text.length) {
        // Sometimes "delete" and retype for realism
        if (Math.random() < 0.02 && currentCharIndex > 5) {
          // Simulate backspace
          const backspaceCount = Math.floor(Math.random() * 3) + 1
          const newIndex = Math.max(0, currentCharIndex - backspaceCount)
          setDisplayText(text.substring(0, newIndex))
          currentCharIndex = newIndex
          timeoutId = setTimeout(typeNextChar, currentSpeed * 2)
        } else {
          // Type next character
          setDisplayText(text.substring(0, currentCharIndex + 1))
          currentCharIndex++
          timeoutId = setTimeout(typeNextChar, currentSpeed)
        }
      } else {
        setIsComplete(true)
        setTimeout(onComplete, 500)
      }
    }

    // Start typing after thinking delay
    timeoutId = setTimeout(typeNextChar, thinkingTime)

    return () => {
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [text, thinkingTime, currentSpeed, isComplete, onComplete])

  // If thinking, show thinking indicator
  if (thinking && !displayText) {
    return (
      <div className="flex flex-col items-start">
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
          <span className="text-sm text-gray-600">Thinking...</span>
        </div>
        <div className="mt-2 text-xs text-gray-400">
          Processing your request...
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <div className="flex items-center">
        <div className="mr-2 flex space-x-1">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
        <div className="flex-1">
          <div className="inline-block bg-gray-100 rounded-lg px-3 py-2">
            <span className="text-gray-800">{displayText}</span>
            {showCursor && !isComplete && (
              <span className="inline-block w-[2px] h-4 bg-blue-500 ml-1 animate-pulse align-middle"></span>
            )}
          </div>
        </div>
      </div>
      
      {!isComplete && (
        <div className="mt-2 flex items-center space-x-3 text-xs text-gray-500">
          <div className="flex items-center">
            <div className="w-16 h-1 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500 animate-[progress_2s_ease-in-out_infinite]"
                style={{ 
                  width: `${(displayText.length / text.length) * 100}%` 
                }}
              ></div>
            </div>
            <span className="ml-2">
              {Math.round((displayText.length / text.length) * 100)}%
            </span>
          </div>
          <div className="text-gray-400">
            Typing speed: {speed}
          </div>
        </div>
      )}
      
      {isComplete && (
        <div className="mt-2 text-xs text-green-600 flex items-center">
          <span className="mr-1">✓</span>
          Message complete
        </div>
      )}
    </div>
  )
}

export default TypingIndicator