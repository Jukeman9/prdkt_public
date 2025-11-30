'use client';

import { Home, Bookmark, Plus, Trophy, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useStore } from '@/lib/store';

interface NavItem {
  icon: React.ElementType;
  label: string;
  href: string;
  isCenter?: boolean;
}

const navItems: NavItem[] = [
  { icon: Home, label: 'Home', href: '/feed' },
  { icon: Bookmark, label: 'Saved', href: '/saves' },
  { icon: Plus, label: 'Create', href: '/create', isCenter: true },
  { icon: Trophy, label: 'Top', href: '/top' },
  { icon: User, label: 'You', href: '/profile' },
];

export function BottomNav() {
  const pathname = usePathname();
  const showNavigation = useStore((state) => state.showNavigation);

  return (
    <nav
      className={cn(
        "flex-none bg-background border-t border-border-default z-nav transition-transform duration-300",
        showNavigation ? "translate-y-0" : "translate-y-full"
      )}
      style={{
        paddingBottom: 'max(env(safe-area-inset-bottom), 0 rem)'
      }}
    >
      <div
        className="flex justify-around items-center relative"
        style={{
          height: 'var(--nav-item-size)',
        }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          // For feed page, also mark as active if on root '/'
          const isActive = pathname === item.href || (item.href === '/feed' && pathname === '/');

          if (item.isCenter) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="touch-target flex flex-col items-center justify-center gap-1 transition-colors"
              >
                <Icon
                  className="w-7 h-7 text-neon-cyan drop-shadow-[0_0_12px_rgba(var(--shadow-neon-cyan)_/_0.8)]"
                  strokeWidth={3}
                />
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'touch-target flex flex-col items-center justify-center gap-1 transition-colors',
                isActive ? 'text-neon-cyan' : 'text-text-tertiary hover:text-text-secondary'
              )}
            >
              <Icon
                className={cn(
                  'w-6 h-6 transition-all',
                  isActive && 'drop-shadow-glow-cyan'
                )}
              />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
