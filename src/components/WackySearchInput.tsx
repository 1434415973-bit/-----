import React, { useState, useRef, useEffect } from "react";

type WackySearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

export const WackySearchInput: React.FC<WackySearchInputProps> = ({
  value,
  onChange,
  placeholder = "搜索...",
  className = "",
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 自动滚动到末尾
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [value]);

  // 处理输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  // 点击渲染区域时聚焦到真实输入框
  const handleContainerClick = () => {
    inputRef.current?.focus();
  };

  return (
    <div
      className={`relative flex items-center w-full cursor-text overflow-hidden ${className}`}
      onClick={handleContainerClick}
    >
      {/* 隐藏的真实输入框，用于捕捉输入和焦点 */}
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleInputChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="absolute inset-0 opacity-0 z-[1] cursor-text outline-none focus:outline-none focus:ring-0"
        aria-label="搜索"
      />

      {/* 优雅现代文字渲染层 */}
      <div className="relative z-0 flex items-center min-h-[44px] w-full px-4 overflow-hidden">
        {(value.length === 0 && !isFocused) && (
          <span className="text-zinc-400 text-sm font-medium transition-opacity duration-300">
            {placeholder}
          </span>
        )}

        <div 
          ref={scrollRef}
          className="flex items-center whitespace-nowrap overflow-x-auto no-scrollbar scroll-smooth"
        >
          {value.split("").map((char, index) => (
            <span
              key={`${index}-${char}`}
              className="animate-letter-pop text-zinc-800 dark:text-zinc-100 text-base sm:text-lg font-medium inline-block select-none"
              style={{
                opacity: 0,
                animationDelay: `0s`,
                marginRight: char === " " ? "0.25em" : "0.01em",
              }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
          
          {/* 现代光标动效 */}
          {isFocused && (
            <span className="ml-0.5 w-[2px] h-[20px] bg-zinc-800 dark:bg-zinc-200 rounded-full animate-cursor-blink" />
          )}
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @keyframes letter-pop {
          0% { 
            opacity: 0; 
            transform: translateY(6px) scale(0.9) rotate(-4deg); 
            filter: blur(4px);
          }
          100% { 
            opacity: 1; 
            transform: translateY(0) scale(1) rotate(0deg); 
            filter: blur(0);
          }
        }
        .animate-letter-pop {
          animation: letter-pop 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        @keyframes cursor-blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .animate-cursor-blink {
          animation: cursor-blink 1s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
};
