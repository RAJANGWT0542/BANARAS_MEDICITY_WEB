function GlobalLoader({ 
  message = "Loading...", 
  fullScreen = false, 
  className = "",
  showLogo = true,
  loaderSize = "medium"
}) {
  // Size configurations
  const sizeClasses = {
    small: {
      container: "h-6 w-6",
      border: "border-2",
    },
    medium: {
      container: "h-10 w-10",
      border: "border-4",
    },
    large: {
      container: "h-16 w-16",
      border: "border-4",
    },
  };

  const selectedSize = sizeClasses[loaderSize] || sizeClasses.medium;

  return (
    <div
      className={`
        ${fullScreen ? "min-h-screen" : "min-h-40"} 
        flex items-center justify-center 
        ${className}
        bg-transparent
      `}
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-4 text-center">
        {/* Logo with Loader */}
        <div className="relative">
          {/* Spinner */}
          <span
            className={`
              ${selectedSize.container} 
              animate-spin 
              rounded-full 
              ${selectedSize.border}
              border-[#042E41] 
              border-t-transparent
              block
            `}
            aria-hidden="true"
          />
          
          {/* GWT Logo in Center */}
          {showLogo && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[#042E41] font-bold text-[10px] uppercase tracking-wider">
                GWT
              </span>
            </div>
          )}
        </div>

        {/* Loading Message */}
        {message && (
          <span className="text-sm font-medium text-[#042E41]">
            {message}
          </span>
        )}
      </div>
    </div>
  );
}

export function InlineLoader({ 
  message = "Loading...",
  size = "small"
}) {
  const sizeClasses = {
    small: "h-4 w-4 border-2",
    medium: "h-5 w-5 border-2",
    large: "h-6 w-6 border-[3px]",
  };

  return (
    <span 
      className="inline-flex items-center gap-2" 
      role="status" 
      aria-live="polite"
    >
      <span
        className={`
          ${sizeClasses[size] || sizeClasses.small} 
          animate-spin 
          rounded-full 
          border-[#042E41] 
          border-t-transparent
          block
        `}
        aria-hidden="true"
      />
      {message && (
        <span className="text-sm font-medium text-[#042E41]">
          {message}
        </span>
      )}
    </span>
  );
}

// Button Loader Component
export function ButtonLoader({ 
  text = "Loading...",
  size = "small"
}) {
  const sizeClasses = {
    small: "h-4 w-4 border-2",
    medium: "h-5 w-5 border-2",
    large: "h-6 w-6 border-[3px]",
  };

  return (
    <span className="inline-flex items-center gap-2" role="status" aria-live="polite">
      <span
        className={`
          ${sizeClasses[size] || sizeClasses.small} 
          animate-spin 
          rounded-full 
          border-white 
          border-t-transparent
          block
        `}
        aria-hidden="true"
      />
      <span>{text}</span>
    </span>
  );
}

// Page Loader with Overlay
export function PageLoader({ 
  message = "Loading...",
  transparent = true
}) {
  return (
    <div
      className={`
        fixed inset-0 
        ${transparent ? 'bg-transparent' : 'bg-white/80 backdrop-blur-sm'}
        flex items-center justify-center 
        z-50
      `}
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-4 text-center">
        {/* Logo with Loader */}
        <div className="relative">
          <span
            className="h-12 w-12 animate-spin rounded-full border-4 border-[#042E41] border-t-transparent block"
            aria-hidden="true"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[#042E41] font-bold text-xs uppercase tracking-wider">
              GWT
            </span>
          </div>
        </div>
        
        {message && (
          <span className="text-sm font-medium text-[#042E41]">
            {message}
          </span>
        )}
        
        {/* Loading Dots Animation */}
        <div className="flex gap-1.5 mt-2">
          <div className="w-2 h-2 bg-[#042E41] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-[#042E41] rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-[#042E41] rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  );
}

// Skeleton Loader
export function SkeletonLoader({ 
  count = 1,
  height = 20,
  width = "100%",
  className = ""
}) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse bg-[#042E41]/10 rounded"
          style={{
            height: `${height}px`,
            width: width,
          }}
        />
      ))}
    </div>
  );
}

export default GlobalLoader;