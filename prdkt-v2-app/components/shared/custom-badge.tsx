import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'hot' | 'achievement' | 'percentile' | 'category';

interface CustomBadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  hot: 'badge-hot',
  achievement: 'badge-achievement',
  percentile: 'badge-percentile',
  category: 'bg-surface-raised text-text-secondary border border-border-default text-xs font-medium',
};

export function CustomBadge({
  children,
  variant = 'category',
  className,
}: CustomBadgeProps) {
  return (
    <Badge className={cn(variantClasses[variant], className)}>
      {children}
    </Badge>
  );
}
