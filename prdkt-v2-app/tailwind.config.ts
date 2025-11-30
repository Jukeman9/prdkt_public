import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Foundation - Near-Black with Subtle Purple
        background: 'rgb(13 1 18 / <alpha-value>)',  // #0D0112 (almost black, subtle purple hint)
        surface: 'rgb(20 20 22 / <alpha-value>)',
        'surface-raised': 'rgb(28 28 31 / <alpha-value>)',
        'surface-glass': 'rgba(20, 20, 22, 0.85)',

        // Purple Background Theme
        'surface-purple': 'rgb(26 15 30 / <alpha-value>)',
        'surface-purple-light': 'rgb(42 26 53 / <alpha-value>)',
        'surface-purple-card': 'rgb(34 20 40 / <alpha-value>)',

        // Neon Accents - Cyberpunk Energy
        'neon-cyan': 'rgb(92 251 247 / <alpha-value>)',  // #5CFBF7
        'neon-blue': 'rgb(59 130 246 / <alpha-value>)',
        'neon-lime': 'rgb(183 255 90 / <alpha-value>)',
        'neon-lime-bright': 'rgb(165 255 47 / <alpha-value>)',
        'neon-pink': 'rgb(254 44 85 / <alpha-value>)',
        'neon-purple': 'rgb(139 92 246 / <alpha-value>)',
        'red-bright': 'rgb(255 63 63 / <alpha-value>)',

        // Binary Outcomes - Clear Visual Language
        'yes-primary': 'rgb(16 185 129 / <alpha-value>)',
        'yes-hover': 'rgb(5 150 105 / <alpha-value>)',
        'no-primary': 'rgb(239 68 68 / <alpha-value>)',
        'no-hover': 'rgb(220 38 38 / <alpha-value>)',

        // Text Hierarchy
        'text-primary': 'rgb(255 255 255 / <alpha-value>)',
        'text-secondary': 'rgb(148 163 184 / <alpha-value>)',
        'text-tertiary': 'rgb(100 116 139 / <alpha-value>)',
        'text-inverse': 'rgb(10 10 11 / <alpha-value>)',

        // Borders
        'border-default': 'rgba(255, 255, 255, 0.08)',
        'border-hover': 'rgba(255, 255, 255, 0.16)',
        'border-focus': 'rgba(255, 255, 255, 0.24)', // WCAG keyboard focus
        'border-active': 'rgba(255, 255, 255, 0.30)', // Pressed state
        'border-glow': 'rgba(92, 251, 247, 0.5)',  // Cyan glow with #5CFBF7

        // Medal Colors - Leaderboard Rankings
        'medal-gold': 'rgb(255 215 0 / <alpha-value>)',      // #FFD700
        'medal-silver': 'rgb(192 192 192 / <alpha-value>)',  // #C0C0C0
        'medal-bronze': 'rgb(205 127 50 / <alpha-value>)',   // #CD7F32
      },
      fontFamily: {
        display: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        body: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
      },
      spacing: {
        '1': '4px',
        '2': '8px',
        '3': '12px',
        '4': '16px',
        '5': '20px',
        '6': '24px',
        '8': '32px',
        '10': '40px',
        '12': '48px',
        '16': '64px',
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, rgb(92 251 247) 0%, rgb(59 130 246) 100%)',  // #5CFBF7 → #3b82f6
        'gradient-hover': 'linear-gradient(135deg, rgb(78 213 210) 0%, rgb(37 99 235) 100%)',  // #4ED5D2 → #2563eb (darker cyan)
        'gradient-win': 'linear-gradient(135deg, rgb(16 185 129) 0%, rgb(52 211 153) 100%)',
        'gradient-loss': 'linear-gradient(135deg, rgb(239 68 68) 0%, rgb(248 113 113) 100%)',
        'gradient-special': 'linear-gradient(135deg, rgb(139 92 246) 0%, rgb(254 44 85) 100%)',
      },
      boxShadow: {
        'glow-cyan-sm': '0 0 20px rgba(var(--shadow-neon-cyan) / 0.3)',
        'glow-cyan-md': '0 0 30px rgba(var(--shadow-neon-cyan) / 0.4)',
        'glow-cyan-lg': '0 0 40px rgba(var(--shadow-neon-cyan) / 0.5)',
        'glow-purple-sm': '0 0 20px rgba(var(--shadow-neon-purple) / 0.4)',
        'glow-purple-md': '0 0 30px rgba(var(--shadow-neon-purple) / 0.5)',
        'glow-purple-lg': '0 0 40px rgba(var(--shadow-neon-purple) / 0.6)',
        'glow-lime-sm': '0 0 20px rgba(var(--shadow-neon-lime) / 0.3)',
        'glow-lime-md': '0 0 30px rgba(var(--shadow-neon-lime) / 0.5)',
        'glow-red-sm': '0 0 20px rgba(var(--shadow-red-bright) / 0.3)',
        'glow-red-md': '0 0 30px rgba(var(--shadow-red-bright) / 0.5)',
      },
      dropShadow: {
        'glow-cyan': '0 0 8px rgba(var(--shadow-neon-cyan) / 0.5)',
        'glow-white': '0 0 8px rgba(var(--shadow-white) / 0.8)',
        'text-strong': '0 2px 4px rgba(0, 0, 0, 0.9)',
      },
      textShadow: {
        'strong': '0 2px 4px rgba(0, 0, 0, 0.9)',
        'stronger': '0 2px 6px rgba(0, 0, 0, 1)',
      },
      zIndex: {
        'base': '0',
        'dropdown': '100',
        'sticky': '200',
        'nav': '300',
        'modal-backdrop': '400',
        'modal': '500',
        'tooltip': '600',
      },
    },
  },
  plugins: [
    plugin(function({ matchUtilities, theme }) {
      matchUtilities(
        {
          'text-shadow': (value) => ({
            textShadow: value,
          }),
        },
        { values: theme('textShadow') }
      )
    }),
  ],
};

export default config;
