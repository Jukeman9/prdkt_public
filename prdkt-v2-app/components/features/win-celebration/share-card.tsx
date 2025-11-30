'use client'

import { useRef, useCallback } from 'react'

interface ShareCardProps {
  profit: number
  marketQuestion: string
  username: string
}

// Helper function to get CSS variable values
function getCSSVariable(name: string): string {
  if (typeof window === 'undefined') return '';
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/**
 * ShareCard Component
 *
 * Generates a shareable image for social media
 * Includes PRDKT branding, win amount, market question, and user handle
 * Can copy to clipboard or download
 */
export function ShareCard({ profit, marketQuestion, username }: ShareCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const generateShareImage = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return null

    const ctx = canvas.getContext('2d')
    if (!ctx) return null

    // Canvas dimensions (Instagram story size)
    canvas.width = 1080
    canvas.height = 1920

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
    gradient.addColorStop(0, '#0a0a0b') // background
    gradient.addColorStop(1, '#1c1c1f') // surface-raised
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Neon glow effect
    const glowGradient = ctx.createRadialGradient(
      canvas.width / 2,
      canvas.height / 2,
      0,
      canvas.width / 2,
      canvas.height / 2,
      canvas.width / 2
    )
    const cyanRGB = getCSSVariable('--shadow-neon-cyan'); // Returns "37 244 238"
    glowGradient.addColorStop(0, `rgba(${cyanRGB} / 0.1)`)
    glowGradient.addColorStop(1, `rgba(${cyanRGB} / 0)`)
    ctx.fillStyle = glowGradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // PRDKT Logo/Branding (top)
    ctx.font = 'bold 80px sans-serif'
    ctx.fillStyle = '#25F4EE' // neon-cyan
    ctx.textAlign = 'center'
    ctx.fillText('PRDKT', canvas.width / 2, 200)

    // Trophy emoji
    ctx.font = '200px sans-serif'
    ctx.fillText('🤑', canvas.width / 2, 500)

    // "I WON!" text
    ctx.font = 'bold 120px sans-serif'
    ctx.fillStyle = '#B7FF5A' // neon-lime
    ctx.fillText('I WON!', canvas.width / 2, 700)

    // Profit amount
    ctx.font = 'bold 140px sans-serif'
    ctx.fillStyle = '#10b981' // yes-primary green
    ctx.fillText(`+$${profit.toFixed(2)}`, canvas.width / 2, 900)

    // Market question (wrapped)
    ctx.font = '40px sans-serif'
    ctx.fillStyle = '#94a3b8' // text-secondary
    const maxWidth = 900
    const words = marketQuestion.split(' ')
    let line = ''
    let y = 1100

    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' '
      const metrics = ctx.measureText(testLine)

      if (metrics.width > maxWidth && i > 0) {
        ctx.fillText(line, canvas.width / 2, y)
        line = words[i] + ' '
        y += 60

        // Maximum 3 lines
        if (y > 1220) {
          ctx.fillText(line.trim() + '...', canvas.width / 2, y)
          break
        }
      } else {
        line = testLine
      }
    }

    if (y <= 1220) {
      ctx.fillText(line, canvas.width / 2, y)
    }

    // User handle (bottom)
    ctx.font = 'bold 50px sans-serif'
    ctx.fillStyle = '#25F4EE' // neon-cyan
    ctx.fillText(`@${username}`, canvas.width / 2, 1600)

    // Call to action
    ctx.font = '35px sans-serif'
    ctx.fillStyle = '#64748b' // text-tertiary
    ctx.fillText('Make your predictions at', canvas.width / 2, 1750)
    ctx.font = 'bold 45px sans-serif'
    ctx.fillStyle = '#25F4EE' // neon-cyan
    ctx.fillText('PRDKT.IT', canvas.width / 2, 1820)

    return canvas.toDataURL('image/png')
  }, [profit, marketQuestion, username])

  const handleCopyImage = useCallback(async () => {
    try {
      const dataUrl = generateShareImage()
      if (!dataUrl) {
        console.error('Failed to generate share image')
        return
      }

      // Convert data URL to blob
      const response = await fetch(dataUrl)
      const blob = await response.blob()

      // Copy to clipboard (if supported)
      if (navigator.clipboard && ClipboardItem) {
        await navigator.clipboard.write([
          new ClipboardItem({
            'image/png': blob,
          }),
        ])
      } else {
        // Fallback: download the image
        handleDownloadImage()
      }
    } catch (error) {
      console.error('Failed to copy image:', error)
      handleDownloadImage()
    }
  }, [generateShareImage])

  const handleDownloadImage = useCallback(() => {
    const dataUrl = generateShareImage()
    if (!dataUrl) {
      console.error('Failed to generate share image')
      return
    }

    // Create download link
    const link = document.createElement('a')
    link.download = `prdkt-win-${Date.now()}.png`
    link.href = dataUrl
    link.click()
  }, [generateShareImage])

  const handleShare = useCallback(async () => {
    // Try native share API first (mobile)
    if (navigator.share) {
      try {
        const dataUrl = generateShareImage()
        if (!dataUrl) return

        const response = await fetch(dataUrl)
        const blob = await response.blob()
        const file = new File([blob], 'prdkt-win.png', { type: 'image/png' })

        await navigator.share({
          title: 'I won on PRDKT!',
          text: `Just won $${profit.toFixed(2)} on PRDKT! 🤑`,
          files: [file],
        })
      } catch (error) {
        // User cancelled or error occurred
        console.error('Share failed:', error)
        // Fall back to copy
        handleCopyImage()
      }
    } else {
      // Desktop: copy to clipboard
      handleCopyImage()
    }
  }, [generateShareImage, profit, handleCopyImage, handleDownloadImage])

  return (
    <div className="space-y-4">
      {/* Hidden canvas for image generation */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Share actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={handleShare}
          className="bg-gradient-to-r from-neon-cyan to-neon-blue hover:from-neon-cyan/90 hover:to-neon-blue/90 text-white font-bold py-3 px-6 rounded-xl transition-all duration-200"
        >
          Share
        </button>
        <button
          onClick={handleDownloadImage}
          className="bg-surface-raised hover:bg-surface text-white font-bold py-3 px-6 rounded-xl border border-border-default transition-all duration-200"
        >
          Download
        </button>
      </div>

      <p className="text-xs text-text-tertiary text-center">
        Share your win on Instagram, Twitter, or TikTok!
      </p>
    </div>
  )
}
