'use client';

import { Category } from '@/lib/types/models';

interface CategoryCardProps {
  category: Category;
  count: number;
  onClick: () => void;
}

const categoryEmojis: Record<Category, string> = {
  sports: '⚽',
  crypto: '₿',
  tech: '💻',
  entertainment: '🎬',
  politics: '🗳️',
  weird: '🤪',
};

const categoryGradients: Record<Category, string> = {
  sports: 'from-green-500/20 to-green-600/20 border-green-500/40',
  crypto: 'from-orange-500/20 to-orange-600/20 border-orange-500/40',
  tech: 'from-blue-500/20 to-blue-600/20 border-blue-500/40',
  entertainment: 'from-pink-500/20 to-pink-600/20 border-pink-500/40',
  politics: 'from-purple-500/20 to-purple-600/20 border-purple-500/40',
  weird: 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/40',
};

export function CategoryCard({ category, count, onClick }: CategoryCardProps) {
  const emoji = categoryEmojis[category];
  const gradient = categoryGradients[category];

  return (
    <button
      onClick={onClick}
      className={`
        relative bg-gradient-to-br ${gradient} rounded-2xl p-4 border
        transition-all active:scale-95 hover:scale-105
        aspect-square flex flex-col items-center justify-center
      `}
    >
      <div className="text-4xl mb-2">{emoji}</div>
      <div className="font-bold text-lg capitalize">{category}</div>
      <div className="text-xs text-text-tertiary mt-1">
        {count} market{count !== 1 ? 's' : ''}
      </div>
    </button>
  );
}
