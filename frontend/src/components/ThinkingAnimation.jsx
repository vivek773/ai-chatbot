import React from 'react'

const ThinkingAnimation = ({ 
  intensity = 'medium',
  message = 'AI is thinking...',
  showBrain = true 
}) => {
  const intensities = {
    low: { dots: 3, speed: 1.5, size: 'sm' },
    medium: { dots: 5, speed: 1, size: 'md' },
    high: { dots: 7, speed: 0.7, size: 'lg' }
  }
  
  const { dots, speed, size } = intensities[intensity] || intensities.medium
  
  const dotSize = {
    sm: 'w-1 h-1',
    md: 'w-2 h-2',
    lg: 'w-3 h-3'
  }

  return (
    <div className="flex flex-col items-center justify-center p-4">
      {showBrain && (
        <div className="relative mb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center">
            <div className="text-2xl">🧠</div>
          </div>
          
          {/* Animated rings */}
          <div className="absolute inset-0 rounded-full border-2 border-purple-300 animate-ping opacity-20"></div>
          <div 
            className="absolute inset-0 rounded-full border-2 border-blue-300 animate-ping"
            style={{ animationDelay: '0.5s', opacity: 0.15 }}
          ></div>
        </div>
      )}
      
      <div className="text-sm font-medium text-gray-700 mb-3">{message}</div>
      
      {/* Animated dots */}
      <div className="flex items-center justify-center space-x-1">
        {Array.from({ length: dots }).map((_, index) => (
          <div
            key={index}
            className={`${dotSize[size]} bg-gradient-to-r from-purple-500 to-blue-500 rounded-full animate-bounce`}
            style={{
              animationDelay: `${index * 0.1}s`,
              animationDuration: `${speed}s`
            }}
          ></div>
        ))}
      </div>
      
      {/* Subtle status messages */}
      <div className="mt-4 text-xs text-gray-500 space-y-1 text-center">
        <div className="animate-pulse">
          {intensity === 'high' && 'Analyzing complex query...'}
          {intensity === 'medium' && 'Processing your request...'}
          {intensity === 'low' && 'Thinking...'}
        </div>
        <div className="text-gray-400">
          This usually takes a few seconds
        </div>
      </div>
    </div>
  )
}

export default ThinkingAnimation