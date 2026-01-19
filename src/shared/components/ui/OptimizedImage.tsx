/**
 * Optimized image component with lazy loading and WebP support
 */

import { memo, useState, useEffect } from 'react';
import { useIntersectionObserver } from '@/core/hooks/usePerformance';

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  fallbackSrc?: string;
  webpSrc?: string;
  placeholderSrc?: string;
  className?: string;
  eager?: boolean;
}

export const OptimizedImage = memo<OptimizedImageProps>(({
  src,
  alt,
  fallbackSrc,
  webpSrc,
  placeholderSrc,
  className = '',
  eager = false,
  ...props
}) => {
  const [ref, isInView] = useIntersectionObserver({
    threshold: 0.1,
    rootMargin: '50px',
  });
  const [imageSrc, setImageSrc] = useState<string>(placeholderSrc || '');
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!eager && !isInView) return;

    // Determine which image source to use
    const sourceToLoad = webpSrc && supportsWebP() ? webpSrc : src;

    const img = new Image();
    img.src = sourceToLoad;

    img.onload = () => {
      setImageSrc(sourceToLoad);
      setIsLoaded(true);
    };

    img.onerror = () => {
      if (fallbackSrc) {
        setImageSrc(fallbackSrc);
        setIsLoaded(true);
      } else {
        setHasError(true);
      }
    };
  }, [src, webpSrc, fallbackSrc, eager, isInView]);

  if (hasError) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 ${className}`}
        ref={ref as React.RefObject<HTMLDivElement>}
      >
        <span className="text-gray-400 text-sm">Failed to load image</span>
      </div>
    );
  }

  return (
    <img
      ref={ref as React.RefObject<HTMLImageElement>}
      src={imageSrc}
      alt={alt}
      className={`transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'} ${className}`}
      loading={eager ? 'eager' : 'lazy'}
      {...props}
    />
  );
});

OptimizedImage.displayName = 'OptimizedImage';

/**
 * Check if browser supports WebP
 */
function supportsWebP(): boolean {
  if (typeof window === 'undefined') return false;

  const elem = document.createElement('canvas');
  if (elem.getContext && elem.getContext('2d')) {
    return elem.toDataURL('image/webp').indexOf('data:image/webp') === 0;
  }
  return false;
}
