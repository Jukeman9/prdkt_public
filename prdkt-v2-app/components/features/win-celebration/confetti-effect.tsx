'use client'

import { useEffect } from 'react'
import confetti from 'canvas-confetti'

interface ConfettiEffectProps {
  trigger: boolean
  duration?: number // in milliseconds, default 3000ms
}

/**
 * ConfettiEffect Component
 *
 * Triggers canvas-confetti animation when trigger prop changes to true
 * Uses green and gold colors matching the win theme
 * Covers full viewport without blocking interaction
 * Auto-cleans up after animation duration
 */
export function ConfettiEffect({ trigger, duration = 3000 }: ConfettiEffectProps) {
  useEffect(() => {
    if (!trigger) return

    const end = Date.now() + duration

    // Animation frame for continuous confetti bursts
    const frame = () => {
      // Left side burst
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors: ['#10b981', '#34d399', '#FFD700', '#FFA500'], // green and gold
      })

      // Right side burst
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors: ['#10b981', '#34d399', '#FFD700', '#FFA500'], // green and gold
      })

      // Continue animation until duration ends
      if (Date.now() < end) {
        requestAnimationFrame(frame)
      }
    }

    // Initial center burst
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#10b981', '#34d399', '#FFD700', '#FFA500'], // green and gold
    })

    // Start continuous animation
    frame()

    // Cleanup function
    return () => {
      confetti.reset()
    }
  }, [trigger, duration])

  // This component doesn't render anything visible
  return null
}

/**
 * Utility function to manually trigger confetti
 * Can be used outside React components
 */
export function fireConfetti(duration: number = 3000) {
  const end = Date.now() + duration

  const frame = () => {
    confetti({
      particleCount: 2,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.6 },
      colors: ['#10b981', '#34d399', '#FFD700', '#FFA500'],
    })

    confetti({
      particleCount: 2,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.6 },
      colors: ['#10b981', '#34d399', '#FFD700', '#FFA500'],
    })

    if (Date.now() < end) {
      requestAnimationFrame(frame)
    }
  }

  // Initial burst
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#10b981', '#34d399', '#FFD700', '#FFA500'],
  })

  frame()
}
