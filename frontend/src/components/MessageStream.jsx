import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import TypingIndicator from './TypingIndicator'

const MessageStream = ({ 
  content = '',
  isStreaming = false,
  streamingSpeed = 'normal',
  showThinking = true,
  onStreamComplete = () => {}
}) => {
  const [displayedContent, setDisplayedContent] = React.useState('')
  const [isComplete, setIsComplete] = React.useState(false)
  const [isThinking, setIsThinking] = React.useState(false)
  const [streamProgress, setStreamProgress] = React.useState(0)
  
  const simulateStreaming = React.useCallback(() => {
    if (!content || isComplete) return
    
    setIsThinking(true)
    
    // Simulate thinking time based on content length
    const thinkingTime = Math.min(2000, Math.max(800, content.length * 2))
    
    setTimeout(() => {
      setIsThinking(false)
      
      let currentIndex = 0
      const chunkSize = streamingSpeed === 'fast' ? 3 : 
                       streamingSpeed === 'slow' ? 1 : 2
      
      const streamInterval = setInterval(() => {
        if (currentIndex < content.length) {
          // Occasionally add "typing mistakes" for realism
          if (Math.random() < 0.03 && currentIndex > 10) {
            // Simulate correction
            const mistakeLength = Math.floor(Math.random() * 5) + 1
            const correctedText = content.substring(0, currentIndex - mistakeLength)
            setDisplayedContent(correctedText)
            currentIndex = currentIndex - mistakeLength
            setTimeout(() => {
              setDisplayedContent(content.substring(0, currentIndex + chunkSize))
              currentIndex += chunkSize
            }, 100)
          } else {
            setDisplayedContent(content.substring(0, currentIndex + chunkSize))
            currentIndex += chunkSize
          }
          
          // Update progress
          const progress = Math.round((currentIndex / content.length) * 100)
          setStreamProgress(progress)
          
          // Vary typing speed for realism
          if (Math.random() < 0.1) {
            clearInterval(streamInterval)
            setTimeout(() => {
              simulateStreaming()
            }, Math.random() * 300 + 100)
          }
        } else {
          clearInterval(streamInterval)
          setIsComplete(true)
          setStreamProgress(100)
          setTimeout(() => onStreamComplete(), 500)
        }
      }, streamingSpeed === 'fast' ? 20 : 
         streamingSpeed === 'slow' ? 60 : 40)
      
    }, thinkingTime)
  }, [content, isComplete, streamingSpeed, onStreamComplete])
  
  React.useEffect(() => {
    if (isStreaming && content) {
      simulateStreaming()
    } else if (content) {
      setDisplayedContent(content)
      setIsComplete(true)
    }
    
    return () => {
      setIsComplete(false)
      setDisplayedContent('')
      setStreamProgress(0)
    }
  }, [content, isStreaming, simulateStreaming])

  if (isThinking && showThinking) {
    return (
      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
          <div className="text-sm text-gray-600">
            Thinking about your question...
          </div>
        </div>
        <div className="mt-2 text-xs text-gray-400">
          Generating a thoughtful response...
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      <div className="prose prose-sm max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {displayedContent}
        </ReactMarkdown>
      </div>
      
      {/* Typing cursor when streaming */}
      {isStreaming && !isComplete && (
        <span className="inline-block w-[2px] h-5 bg-blue-500 ml-1 animate-pulse align-middle"></span>
      )}
      
      {/* Progress indicator */}
      {isStreaming && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span>Streaming response...</span>
            <span>{streamProgress}%</span>
          </div>
          <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300 ease-out"
              style={{ width: `${streamProgress}%` }}
            ></div>
          </div>
        </div>
      )}
      
      {/* Complete indicator */}
      {isComplete && isStreaming && (
        <div className="mt-2 text-xs text-green-600 flex items-center">
          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Response complete
        </div>
      )}
    </div>
  )
}

export default MessageStream