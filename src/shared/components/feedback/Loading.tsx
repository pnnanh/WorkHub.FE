/**
 * Full-page loading indicator with smooth animations
 */

import React from 'react';

export interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  fullScreen?: boolean;
  variant?: 'spinner' | 'dots' | 'bars';
}

const LoadingVariants = {
  spinner: (size: number) => (
    <div className="relative" style={{ width: size, height: size }}>
      {Array.from({ length: 12 }).map((_, index) => (
        <div
          key={index}
          className="absolute w-1 h-3 bg-(--primary) dark:bg-blue-500 rounded-full"
          style={{
            left: '50%',
            top: '10%',
            marginLeft: '-0.125rem',
            transform: `rotate(${index * 30}deg) translateY(-${size / 2.5}px)`,
            opacity: 1 - index * 0.08,
            animation: `spin 1s linear infinite`,
            animationDelay: `${index * -0.083}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg) translateY(-${size / 2.5}px); }
          100% { transform: rotate(360deg) translateY(-${size / 2.5}px); }
        }
      `}</style>
    </div>
  ),

  dots: (size: number) => (
    <div className="flex items-center justify-center gap-1" style={{ width: size, height: size }}>
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="bg-(--primary) dark:bg-blue-500 rounded-full"
          style={{
            width: size / 4,
            height: size / 4,
            animation: `bounce 1.4s infinite ease-in-out`,
            animationDelay: `${index * 0.16}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% {
            opacity: 0.3;
            transform: scale(0.8);
          }
          40% {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  ),

  bars: (size: number) => (
    <div className="flex items-center justify-center gap-1" style={{ width: size, height: size }}>
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="bg-(--primary) dark:bg-blue-500 rounded-full"
          style={{
            width: size / 12,
            height: size / 2.5,
            animation: `pulse-bar 1.2s ease-in-out infinite`,
            animationDelay: `${index * 0.1}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes pulse-bar {
          0%, 100% {
            height: ${size / 2.5}px;
            opacity: 0.4;
          }
          50% {
            height: ${size}px;
            opacity: 1;
          }
        }
      `}</style>
    </div>
  ),
};

const sizeMap = {
  sm: 24,
  md: 40,
  lg: 60,
};

const Loading: React.FC<LoadingProps> = ({
  size = 'md',
  text,
  fullScreen = false,
  variant = 'spinner',
}) => {
  const sizeValue = typeof size === 'string' ? sizeMap[size] : size;
  const LoadingComponent = LoadingVariants[variant];

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-(--background)/80 dark:bg-slate-950/80 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-in fade-in duration-300">
            {LoadingComponent(sizeValue)}
          </div>
          {text && (
            <p className="text-sm font-medium text-(--foreground) dark:text-slate-200 animate-in fade-in duration-500">
              {text}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-50 flex-col items-center justify-center gap-3">
      <div className="animate-in fade-in duration-300">
        {LoadingComponent(sizeValue)}
      </div>
      {text && (
        <p className="text-sm font-medium text-(--muted-foreground) dark:text-slate-400 animate-in fade-in duration-500">
          {text}
        </p>
      )}
    </div>
  );
};

export default Loading;

/**
 * Cách Sử Dụng
 * // Basic
 * <Loading />
 *
 * // Với text
 * <Loading text="Đang tải..." />

// // Full screen
// <Loading fullScreen text="Vui lòng chờ..." />

// // Custom size
// <Loading size="lg" variant="dots" />

// // Các variant
// <Loading variant="spinner" />  // Mặc định
// <Loading variant="dots" />      // 3 chấm
// <Loading variant="bars" />      // 5 cột
**/