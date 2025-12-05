import React from 'react'
import ThinkingAnimation from './ThinkingAnimation'
import LoadingStates from './LoadingStates'
import MessageStream from './MessageStream'

const ChatLoadingWrapper = ({ 
  children,
  isLoading = false,
  isTyping = false,
  thinkingIntensity = 'medium',
  typingSpeed = 'normal',
  messageContent = '',
  onTypingComplete = () => {}
}) => {
  const [showThinking, setShowThinking] = React.useState(false)
  
  React.useEffect(() => {
    if (isLoading) {
      setShowThinking(true)
      // Show thinking for a minimum time for better UX
      const timer = setTimeout(() => {
        setShowThinking(false)
      }, 1500)
      return () => clearTimeout(timer)
    } else {
      setShowThinking(false)
    }
  }, [isLoading])

  if (isLoading && showThinking) {
    return (
      <div className="my-4">
        <ThinkingAnimation 
          intensity={thinkingIntensity}
          message="Analyzing your question..."
          showBrain={true}
        />
      </div>
    )
  }

  if (isLoading && !showThinking) {
    return (
      <div className="my-4">
        <LoadingStates 
          type="generating"
          size="medium"
          showText={true}
          customMessage="Crafting response..."
        />
      </div>
    )
  }

  if (isTyping && messageContent) {
    return (
      <div className="my-4">
        <MessageStream 
          content={messageContent}
          isStreaming={true}
          streamingSpeed={typingSpeed}
          showThinking={false}
          onStreamComplete={onTypingComplete}
        />
      </div>
    )
  }

  return children
}

export default ChatLoadingWrapper