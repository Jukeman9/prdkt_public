# PRDKT v2.0 - Frontend Application

TikTok-style social prediction market app for Gen Z. Built with Next.js 15, TypeScript, and Tailwind CSS.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## 📁 Project Structure

```
prdkt2.0-app/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Homepage
│   └── globals.css        # Global styles & design system
├── components/            # React components
│   ├── ui/               # Shadcn/ui components
│   ├── features/         # Feature-specific components
│   └── shared/           # Shared components
├── lib/                   # Utilities and helpers
│   ├── utils.ts          # cn() helper and utilities
│   ├── store/            # Zustand state management
│   ├── hooks/            # Custom React hooks
│   └── api/              # API layer (mock data)
└── public/               # Static assets
```

## 🎨 Design System

### Colors

**Foundation:**
- Background: `#0a0a0b` (pure black)
- Surface: `#141416` (elevated cards)
- Surface Raised: `#1c1c1f` (modals)

**Neon Accents:**
- Cyan: `#25F4EE` (primary)
- Blue: `#3b82f6` (trust)
- Lime: `#B7FF5A` (success)
- Pink: `#FE2C55` (viral moments - sparingly)
- Purple: `#8b5cf6` (premium)

**Binary Outcomes:**
- YES/Green: `#10b981`
- NO/Red: `#ef4444`

### Typography

- **Display**: Druk Wide (headlines)
- **Body**: Inter (body text)
- **Data**: JetBrains Mono (numbers)

### Component Classes

```css
/* Buttons */
.btn-gradient     /* Primary gradient button */
.btn-glass        /* Glass morphism button */
.btn-neon         /* Neon border button */

/* Badges */
.badge-hot        /* Trending badge (pulsing) */
.badge-achievement /* Achievement badge */
.badge-percentile  /* Percentile ranking badge */

/* Predictions */
.yes-button       /* Green YES button */
.no-button        /* Red NO button */
```

## 🔧 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v3
- **UI Components**: Shadcn/ui
- **Animations**: Framer Motion
- **State**: Zustand
- **Icons**: Lucide React
- **Gestures**: react-swipeable
- **Celebrations**: canvas-confetti

## 🎯 Development Guidelines

### Naming Conventions

- **Components**: PascalCase (`PredictionCard`)
- **Files**: kebab-case (`prediction-card.tsx`)
- **Functions**: camelCase (`calculateProfit`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_STAKE_AMOUNT`)

### Import Aliases

```typescript
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"
```

### Regulatory Compliance

**CRITICAL**: Always use prediction terminology, NOT gambling terminology:
- ✅ "predict/prediction" NOT ❌ "bet/betting"
- ✅ "stake" NOT ❌ "wager"
- ✅ "predictor" NOT ❌ "bettor"
- ✅ "accuracy" NOT ❌ "win rate"

### Gesture System

- **Vertical swipes**: Navigation (up = next, down = refresh)
- **Horizontal swipes**: Social (left = profile, right = comments)
- **Buttons ONLY**: YES/NO predictions with confirmation modal
- **NO swipe gestures** for making predictions (prevents accidents)

## 📱 Mobile-First

- Viewport optimized for iPhone 14 Pro (390x844)
- Touch targets minimum 48px
- Safe area insets for notches
- One-handed operation optimized
- Dark mode only (no light mode)

## ⚡ Performance Targets

- First paint: < 1s
- Time to Interactive: < 3s
- Bundle size: < 200KB initial
- Animations: 60fps always
- API responses: < 500ms

## 📚 Documentation

- **Complete Guide**: `/memory-bank/PRDKT-COMPLETE-GUIDE.md`
- **Design System**: `/memory-bank/improved-design.md`
- **Architecture**: `/memory-bank/architecture.md`
- **Implementation Plan**: `/memory-bank/frontend-implementation-plan.md`
- **Phase 0 Report**: `/memory-bank/subagent1-report.md`

## 🔄 Current Status

**Phase 0**: ✅ Complete (Project Setup & Design System)
**Phase 1**: 🚧 Ready to start (Core Components & Layout)

## 🛠️ Adding Shadcn Components

```bash
# Add individual components
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add badge

# Add multiple at once
npx shadcn@latest add button card badge avatar dialog sheet tabs
```

## 🐛 Debugging

```bash
# Lint check
npm run lint

# Type check
npx tsc --noEmit

# Check bundle size
npm run build
```

## 📄 License

Private - All rights reserved.

---

**Remember**: Build solid, make it work, ship it fast. Enhanced features come after validation.
