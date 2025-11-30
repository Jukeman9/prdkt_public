"use client"

import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import { AnimatePresence, motion } from "framer-motion"
import { cn } from "@/lib/utils"

// Type-safe tab value generic
interface PrdktTabsProps<T extends string> {
  tabs: Array<{
    value: T;
    label: string;
  }>;
  value: T;
  onValueChange: (value: T) => void;
  className?: string;
  animate?: boolean; // Enable/disable Framer Motion animations (default: true)
  children?: React.ReactNode; // Optional tab content
}

// PrdktTabs Component - PRDKT-branded tab navigation with gradient active state
export function PrdktTabs<T extends string>({
  tabs,
  value,
  onValueChange,
  className,
  animate = true,
  children,
}: PrdktTabsProps<T>) {
  // Arrow key navigation handler
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tabValues = tabs.map(t => t.value);
    const currentIndex = tabValues.indexOf(value);

    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault();
        const nextIndex = (currentIndex + 1) % tabValues.length;
        onValueChange(tabValues[nextIndex]);
        break;
      case 'ArrowLeft':
        e.preventDefault();
        const prevIndex = (currentIndex - 1 + tabValues.length) % tabValues.length;
        onValueChange(tabValues[prevIndex]);
        break;
      case 'Home':
        e.preventDefault();
        onValueChange(tabValues[0]);
        break;
      case 'End':
        e.preventDefault();
        onValueChange(tabValues[tabValues.length - 1]);
        break;
    }
  };

  return (
    <TabsPrimitive.Root
      value={value}
      onValueChange={(newValue) => onValueChange(newValue as T)}
      className={cn("w-full", className)}
    >
      {/* Tab List (Horizontal Pills) */}
      <TabsPrimitive.List
        onKeyDown={handleKeyDown}
        className="flex gap-2 p-1 bg-surface-raised rounded-xl"
        role="tablist"
      >
        {tabs.map((tab) => (
          <TabsPrimitive.Trigger
            key={tab.value}
            value={tab.value}
            className={cn(
              // Base styles
              "flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-all duration-150",
              // Focus indicator (WCAG 2.1 AA compliant)
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface-raised",
              // Active state: Cyan-to-blue gradient
              "data-[state=active]:bg-gradient-to-r data-[state=active]:from-neon-cyan data-[state=active]:to-neon-blue data-[state=active]:text-text-inverse",
              // Inactive state: Gray text with hover
              "data-[state=inactive]:text-text-secondary data-[state=inactive]:hover:text-text-primary",
              // Disabled state
              "disabled:opacity-50 disabled:pointer-events-none"
            )}
            role="tab"
            aria-selected={value === tab.value}
            aria-controls={`tabpanel-${tab.value}`}
          >
            {tab.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>

      {/* Tab Content (with optional animations) */}
      {children && (
        <>
          {tabs.map((tab) => (
            <TabsPrimitive.Content
              key={tab.value}
              value={tab.value}
              id={`tabpanel-${tab.value}`}
              role="tabpanel"
              aria-labelledby={tab.value}
              className={cn(
                "mt-4",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus focus-visible:ring-offset-2"
              )}
            >
              {animate ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={tab.value}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{
                      duration: 0.2,
                      ease: [0.4, 0, 0.2, 1], // cubic-bezier easing
                    }}
                  >
                    {value === tab.value && children}
                  </motion.div>
                </AnimatePresence>
              ) : (
                value === tab.value && children
              )}
            </TabsPrimitive.Content>
          ))}
        </>
      )}
    </TabsPrimitive.Root>
  )
}

// Export displayName for React DevTools
PrdktTabs.displayName = "PrdktTabs"
