'use client';

interface StatsCardProps {
  icon?: string;
  value: string | number;
  label: string;
}

export function StatsCard({ icon, value, label }: StatsCardProps) {
  return (
    <div className="text-center">
      {icon && <div className="text-2xl mb-1">{icon}</div>}
      <div className="text-3xl font-black bg-gradient-to-r from-neon-purple to-neon-cyan bg-clip-text text-transparent mb-1">{value}</div>
      <div className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
        {label}
      </div>
    </div>
  );
}
