'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { X, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

interface WinModalProps {
  isOpen: boolean
  onClose: () => void
  profit: number
  marketQuestion: string
  onShare?: () => void
  autoCloseDuration?: number // in milliseconds, default 5000ms
}

export function WinModal({
  isOpen,
  onClose,
  profit,
  marketQuestion,
  onShare,
  autoCloseDuration = 5000,
}: WinModalProps) {
  const [timeRemaining, setTimeRemaining] = useState(autoCloseDuration / 1000)

  useEffect(() => {
    if (!isOpen) {
      setTimeRemaining(autoCloseDuration / 1000)
      return
    }

    // Auto-dismiss after duration
    const dismissTimer = setTimeout(() => {
      onClose()
    }, autoCloseDuration)

    // Update countdown every second
    const countdownInterval = setInterval(() => {
      setTimeRemaining((prev) => Math.max(0, prev - 1))
    }, 1000)

    return () => {
      clearTimeout(dismissTimer)
      clearInterval(countdownInterval)
    }
  }, [isOpen, onClose, autoCloseDuration])

  const handleTap = () => {
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-full bg-gradient-to-br from-surface to-surface-raised border border-neon-cyan/20 p-0 overflow-hidden [&>button]:hidden">

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', duration: 0.5 }}
              onClick={handleTap}
              className="relative p-8 cursor-pointer"
            >
              {/* Close button */}
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onClose()
                }}
                className="absolute top-4 right-4 text-text-secondary hover:text-white transition-colors z-10"
              >
                <X className="w-6 h-6" />
              </button>

              {/* Glow effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-neon-lime/10 to-green-500/10 animate-pulse" />

              {/* Content */}
              <div className="relative z-10 space-y-6 text-center">
                {/* Trophy icon */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', delay: 0.2, duration: 0.6 }}
                  className="flex justify-center"
                >
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-neon-lime to-green-400 flex items-center justify-center shadow-lg shadow-green-500/50">
                    <span className="text-5xl">🤑</span>
                  </div>
                </motion.div>

                {/* YOU WON! text */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="space-y-2"
                >
                  <h1 className="text-5xl font-bold text-gradient bg-gradient-to-r from-neon-lime to-green-400 bg-clip-text text-transparent">
                    YOU WON!
                  </h1>
                  <p className="text-text-secondary text-sm">
                    Congratulations on your correct prediction!
                  </p>
                </motion.div>

                {/* Profit amount */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="bg-gradient-to-br from-surface-raised to-surface rounded-2xl p-6 border border-neon-lime/30"
                >
                  <div className="text-sm text-text-secondary mb-2">
                    Your Profit
                  </div>
                  <div className="text-5xl font-bold text-neon-lime">
                    +${profit.toFixed(2)}
                  </div>
                </motion.div>

                {/* Market question */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-sm text-text-tertiary line-clamp-2"
                >
                  {marketQuestion}
                </motion.div>

                {/* Share button */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  <Button
                    onClick={(e) => {
                      e.stopPropagation()
                      onShare?.()
                    }}
                    className={cn(
                      'w-full bg-gradient-to-r from-neon-cyan to-neon-blue',
                      'hover:from-neon-cyan/90 hover:to-neon-blue/90',
                      'text-white font-bold py-6 rounded-2xl',
                      'shadow-lg shadow-neon-cyan/25',
                      'transition-all duration-200'
                    )}
                  >
                    <Share2 className="w-5 h-5 mr-2" />
                    Share Your Win
                  </Button>
                </motion.div>

                {/* Auto-dismiss countdown */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="text-xs text-text-tertiary"
                >
                  Tap anywhere to close • Auto-closing in {timeRemaining}s
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  )
}
