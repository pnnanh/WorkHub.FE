import React from 'react';
import clsx from 'clsx';

export interface LoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: number;
}

export const Loader: React.FC<LoaderProps> = ({ size = 24, className, ...props }) => {
  return (
    <div
      className={clsx('relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
      {...props}
    >
      {Array.from({ length: 10 }).map((_, index) => {
        const angle = index * 36;
        return (
          <span
            key={index}
            className="absolute h-[40%] w-0.75 rounded-full bg-(--primary)"
            style={{
              transform: `rotate(${angle}deg) translateY(-${size * 0.32}px)`,
              opacity: (index + 1) / 10,
              animation: 'loaderPulse 1s linear infinite',
              animationDelay: `${index * 0.08}s`,
            }}
          />
        );
      })}
      <style>
        {`@keyframes loaderPulse { 0% { opacity: .2 } 50% { opacity: 1 } 100% { opacity: .2 } }`}
      </style>
    </div>
  );
};

export default Loader;
