import { cn } from '@/lib/utils';

export type GradientVariant = 'primary' | 'win' | 'loss' | 'special';

interface GradientContainerProps {
  children: React.ReactNode;
  variant?: GradientVariant;
  className?: string;
  asChild?: boolean;
}

const gradientClasses: Record<GradientVariant, string> = {
  primary: 'bg-gradient-to-br from-neon-cyan to-neon-blue',
  win: 'bg-gradient-to-br from-green-500 to-green-400',
  loss: 'bg-gradient-to-br from-red-500 to-red-400',
  special: 'bg-gradient-to-br from-purple-500 to-pink-500',
};

export function GradientContainer({
  children,
  variant = 'primary',
  className,
}: GradientContainerProps) {
  return (
    <div className={cn(gradientClasses[variant], className)}>
      {children}
    </div>
  );
}

interface GradientTextProps {
  children: React.ReactNode;
  variant?: GradientVariant;
  className?: string;
}

export function GradientText({
  children,
  variant = 'primary',
  className,
}: GradientTextProps) {
  return (
    <span
      className={cn(
        'bg-clip-text text-transparent',
        gradientClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
