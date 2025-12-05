import React from 'react'

const LoadingStates = ({ 
  type = 'sending',
  size = 'medium',
  showText = true,
  customMessage = ''
}) => {
  const sizes = {
    small: { spinner: 'w-4 h-4', text: 'text-xs' },
    medium: { spinner: 'w-6 h-6', text: 'text-sm' },
    large: { spinner: 'w-8 h-8', text: 'text-base' }
  }
  
  const { spinner, text } = sizes[size] || sizes.medium
  
  const messages = {
    sending: 'Sending message...',
    thinking: 'AI is thinking...',
    processing: 'Processing your request...',
    generating: 'Generating response...',
    loading: 'Loading...',
    custom: customMessage
  }
  
  const currentMessage = messages[type] || messages.sending

  const getSpinnerColor = () => {
    switch(type) {
      case 'sending': return 'border-blue-500'
      case 'thinking': return 'border-purple-500'
      case 'processing': return 'border-green-500'
      case 'generating': return 'border-yellow-500'
      default: return 'border-gray-500'
    }
  }

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative">
        {/* Main spinner */}
        <div className={`${spinner} border-2 ${getSpinnerColor()} border-t-transparent rounded-full animate-spin`}></div>
        
        {/* Glow effect */}
        <div className={`absolute inset-0 ${spinner} ${getSpinnerColor()} rounded-full animate-ping opacity-20`}></div>
        
        {/* Outer ring for some types */}
        {(type === 'thinking' || type === 'generating') && (
          <div 
            className={`absolute -inset-2 border-2 ${getSpinnerColor()} rounded-full animate-pulse opacity-30`}
            style={{ animationDelay: '0.5s' }}
          ></div>
        )}
      </div>
      
      {showText && (
        <div className={`mt-3 ${text} text-gray-600 font-medium`}>
          {currentMessage}
        </div>
      )}
      
      {/* Subtle status for longer operations */}
      {(type === 'thinking' || type === 'generating') && (
        <div className="mt-2 text-xs text-gray-400">
          This may take a moment...
        </div>
      )}
      
      {/* Progress steps for complex operations */}
      {type === 'processing' && (
        <div className="mt-3 w-full max-w-xs">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Processing</span>
            <span>...</span>
          </div>
          <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 animate-[shimmer_2s_ease-in-out_infinite]"></div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LoadingStates