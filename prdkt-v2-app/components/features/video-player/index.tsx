'use client';

import { useRef, useEffect, memo, useCallback, useState } from 'react';
import { useInView } from 'react-intersection-observer';

interface VideoPlayerProps {
  videoUrl: string;
  posterUrl?: string;
  isActive: boolean;
  onError?: () => void;
  className?: string;
}

// Utility function to detect video format from URL
function getVideoType(url: string): string {
  const ext = url.split('.').pop()?.toLowerCase();
  if (ext === 'webm') return 'video/webm';
  if (ext === 'mov') return 'video/quicktime';
  return 'video/mp4';
}

function VideoPlayerComponent({
  videoUrl,
  posterUrl,
  isActive,
  onError,
  className = '',
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Loading state
  const [isLoading, setIsLoading] = useState(true);

  // Intersection Observer with 200px margin for preloading
  const { ref: preloadRef, inView: shouldPreload } = useInView({
    rootMargin: '200px',
    triggerOnce: false,
  });

  // Merge videoRef and preloadRef using callback ref
  const videoRefCallback = useCallback(
    (node: HTMLVideoElement | null) => {
      videoRef.current = node;
      preloadRef(node);
    },
    [preloadRef]
  );

  // Handle preload attribute based on shouldPreload
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (shouldPreload) {
      video.setAttribute('preload', 'auto');
    } else {
      video.setAttribute('preload', 'none');
    }
  }, [shouldPreload]);

  // Handle autoplay/pause based on isActive prop
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive) {
      // Try to play the video (handle promise rejection for browsers that block autoplay)
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          // Autoplay was prevented (common on mobile)
          console.warn('Video autoplay prevented:', error);
        });
      }
    } else {
      video.pause();
    }
  }, [isActive]);

  return (
    <>
      {/* Loading skeleton */}
      {isLoading && (
        <div className="absolute inset-0 z-10 bg-black/60 backdrop-blur-sm flex items-center justify-center animate-pulse">
          <div className="text-white/70 text-sm font-semibold">Loading video...</div>
        </div>
      )}

      <video
        ref={videoRefCallback}
        muted
        playsInline
        loop
        preload="none"
        poster={posterUrl}
        className={className}
        onError={onError}
        onLoadedData={() => setIsLoading(false)}
        onWaiting={() => setIsLoading(true)}
        onPlaying={() => setIsLoading(false)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      >
        <source src={videoUrl} type={getVideoType(videoUrl)} />
        Your browser does not support video playback.
      </video>
    </>
  );
}

// Export memoized component for performance optimization
export const VideoPlayer = memo(VideoPlayerComponent);

VideoPlayer.displayName = 'VideoPlayer';
