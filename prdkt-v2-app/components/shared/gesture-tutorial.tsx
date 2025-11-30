'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Hand, ArrowLeft, ArrowRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GestureTutorialProps {
  show: boolean;
  onDismiss: () => void;
}

export function GestureTutorial({ show, onDismiss }: GestureTutorialProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onDismiss}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ delay: 0.1 }}
            className="relative max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={onDismiss}
              className="absolute -top-12 right-0 text-white/60 hover:text-white transition-colors"
              aria-label="Close tutorial"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="bg-background/95 backdrop-blur-md rounded-2xl p-8 border border-neon-cyan/20 shadow-2xl">
              {/* Title */}
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">
                  Welcome to PRDKT! 👋
                </h2>
                <p className="text-sm text-muted-foreground">
                  Learn the gestures to navigate
                </p>
              </div>

              {/* Swipe Gesture - Navigate Tabs */}
              <div className="mb-8">
                <div className="relative h-32 flex items-center justify-center mb-4">
                  <motion.div
                    animate={{
                      x: [-50, 50, -50],
                      rotate: [-10, 10, -10],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="relative"
                  >
                    <Hand className="w-14 h-14 text-neon-cyan" strokeWidth={1.5} />

                    {/* Left arrow indicator */}
                    <motion.div
                      animate={{
                        opacity: [0, 1, 0],
                        x: [10, 0, 10],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        times: [0, 0.5, 1],
                      }}
                      className="absolute -left-14 top-1/2 -translate-y-1/2 flex items-center gap-1"
                    >
                      <ArrowLeft className="w-5 h-5 text-neon-cyan" strokeWidth={2} />
                    </motion.div>

                    {/* Right arrow indicator */}
                    <motion.div
                      animate={{
                        opacity: [0, 1, 0],
                        x: [-10, 0, -10],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        times: [0, 0.5, 1],
                        delay: 1.5,
                      }}
                      className="absolute -right-14 top-1/2 -translate-y-1/2 flex items-center gap-1"
                    >
                      <ArrowRight className="w-5 h-5 text-neon-cyan" strokeWidth={2} />
                    </motion.div>
                  </motion.div>
                </div>

                <div className="text-center">
                  <p className="text-sm font-medium text-white mb-1">
                    Swipe Left/Right
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Navigate between tabs quickly
                  </p>
                </div>
              </div>

              {/* Divider */}
              <div className="h-px bg-border/50 my-6" />

              {/* Long Press Gesture - View Media */}
              <div className="mb-8">
                <div className="relative h-32 flex items-center justify-center mb-4">
                  <motion.div
                    animate={{
                      scale: [1, 0.95, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="relative"
                  >
                    <Hand className="w-14 h-14 text-neon-blue" strokeWidth={1.5} />

                    {/* Ripple effect for press */}
                    <motion.div
                      animate={{
                        scale: [1, 1.8, 1],
                        opacity: [0.5, 0, 0.5],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeOut',
                      }}
                      className="absolute inset-0 rounded-full border-2 border-neon-blue"
                    />

                    <motion.div
                      animate={{
                        scale: [1, 1.5, 1],
                        opacity: [0.3, 0, 0.3],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeOut',
                        delay: 0.3,
                      }}
                      className="absolute inset-0 rounded-full border-2 border-neon-blue"
                    />
                  </motion.div>
                </div>

                <div className="text-center">
                  <p className="text-sm font-medium text-white mb-1">
                    Press & Hold
                  </p>
                  <p className="text-xs text-muted-foreground">
                    View media without UI overlays
                  </p>
                </div>
              </div>

              {/* CTA Button */}
              <Button
                onClick={onDismiss}
                size="lg"
                className="w-full bg-gradient-to-r from-neon-cyan to-neon-blue hover:opacity-90 text-black font-bold"
              >
                Got it! Let&apos;s go 🚀
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
