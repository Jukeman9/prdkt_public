import React from 'react';

interface ProgressiveBlurProps {
  direction?: 'bottom' | 'top' | 'left' | 'right';
  intensity?: 'light' | 'medium' | 'strong';
  className?: string;
}

export function ProgressiveBlur({
  direction = 'bottom',
  intensity = 'medium',
  className = ''
}: ProgressiveBlurProps) {
  // Blur intensity presets - Optimized with 1 layer for maximum performance (Instagram-style uniform blur)
  const blurLayers = {
    light: [
      { blur: 3, start: 0, end: 100 },
    ],
    medium: [
      { blur: 8, start: 0, end: 100 },
    ],
    strong: [
      { blur: 12, start: 0, end: 100 },
    ],
  };

  // Gradient direction mapping
  const gradientDirection = {
    bottom: (start: number, end: number) =>
      `linear-gradient(to top, transparent ${start}%, rgba(0, 0, 0, 1) ${end}%)`,
    top: (start: number, end: number) =>
      `linear-gradient(to bottom, transparent ${start}%, rgba(0, 0, 0, 1) ${end}%)`,
    left: (start: number, end: number) =>
      `linear-gradient(to right, transparent ${start}%, rgba(0, 0, 0, 1) ${end}%)`,
    right: (start: number, end: number) =>
      `linear-gradient(to left, transparent ${start}%, rgba(0, 0, 0, 1) ${end}%)`,
  };

  const layers = blurLayers[intensity];

  return (
    <div className={`absolute inset-0 pointer-events-none ${className}`}>
      {/* Layer 1: Dark gradient overlay (provides most of the darkening for UI readability) */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-near-black/70 via-near-black/40 to-transparent"
        aria-hidden="true"
      />

      {/* Layer 2: Single blur layer (4px only - adds subtle depth on top of gradient) */}
      <div
        className="absolute inset-0"
        style={{
          backdropFilter: `blur(${layers[0].blur}px)`,
          WebkitBackdropFilter: `blur(${layers[0].blur}px)`, // Safari support
          mask: gradientDirection[direction](layers[0].start, layers[0].end),
          WebkitMask: gradientDirection[direction](layers[0].start, layers[0].end), // Safari support
        }}
        aria-hidden="true"
      />
    </div>
  );
}
