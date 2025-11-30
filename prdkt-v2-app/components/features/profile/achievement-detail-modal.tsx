'use client';

import { Dialog, DialogContent } from '@/components/ui/dialog';
import { DollarSign, Lock, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import type { Achievement } from '@/lib/utils/achievements';
import type { Prediction } from '@/lib/types/models';

interface AchievementDetailModalProps {
  achievement: Achievement | null;
  isOpen: boolean;
  onClose: () => void;
  userStats: {
    correctPredictions: number;
    streak: number;
    accuracy: number;
    totalProfit: number;
    totalPredictions: number;
  };
  predictionHistory?: Prediction[];
  isOwnProfile?: boolean;
}

interface ProgressInfo {
  current: number;
  required: number;
  percentage: number;
  label: string;
}

function getAchievementProgress(
  achievement: Achievement,
  userStats: AchievementDetailModalProps['userStats'],
  predictionHistory?: Prediction[]
): ProgressInfo {
  let current = 0;
  let label = '';
  const required = achievement.requirement.threshold;

  switch (achievement.requirement.type) {
    case 'wins':
      current = userStats.correctPredictions;
      label = 'wins';
      break;
    case 'streak':
      current = userStats.streak;
      label = 'win streak';
      break;
    case 'accuracy':
      current = userStats.accuracy;
      label = 'accuracy';
      break;
    case 'profit':
      // Special case: "big-winner" achievement needs max single win, not total profit
      if (achievement.id === 'big-winner' && predictionHistory) {
        // Find the highest profit from a single settled prediction
        const maxSingleWin = predictionHistory.reduce((max, pred) => {
          if (pred.settled && pred.profit && pred.profit > 0) {
            return Math.max(max, pred.profit);
          }
          return max;
        }, 0);
        current = maxSingleWin;
        label = 'single win';
      } else {
        // For "profit-god" and other profit-based achievements, use total profit
        current = userStats.totalProfit;
        label = 'total profit';
      }
      break;
    case 'predictions':
      current = userStats.totalPredictions;
      label = 'predictions';
      break;
    default:
      current = 0;
      label = 'progress';
  }

  return {
    current,
    required,
    percentage: Math.min((current / required) * 100, 100),
    label,
  };
}

function UnlockedAchievementContent({ achievement }: { achievement: Achievement }) {
  return (
    <div className="flex flex-col items-center gap-4 py-6">
      {/* Large Icon */}
      <div className="text-9xl leading-none mb-2">{achievement.icon}</div>

      {/* Achievement Name */}
      <h2 className="text-2xl font-black text-white text-center">{achievement.name}</h2>

      {/* Unlocked Badge */}
      <div className="bg-gradient-to-r from-neon-cyan to-neon-purple rounded-full px-4 py-1.5 shadow-glow-cyan-md">
        <span className="text-sm font-bold text-text-inverse">Unlocked</span>
      </div>

      {/* Description */}
      <p className="text-text-secondary text-center font-sm">{achievement.description}</p>

      {/* Reward */}
      {achievement.reward && (
        <div className="flex items-center gap-2 text-neon-lime-bright mt-2">
          <DollarSign className="w-5 h-5" strokeWidth={2.5} />
          <span className="font-black text-base">+${achievement.reward} bonus earned</span>
        </div>
      )}
    </div>
  );
}

function LockedAchievementContent({
  achievement,
  userStats,
  predictionHistory,
  showProgress = true,
}: {
  achievement: Achievement;
  userStats: AchievementDetailModalProps['userStats'];
  predictionHistory?: Prediction[];
  showProgress?: boolean;
}) {
  const progress = getAchievementProgress(achievement, userStats, predictionHistory);
  const remaining = Math.max(0, progress.required - progress.current);

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      {/* Large Icon with Lock Overlay */}
      <div className="relative text-9xl leading-none mb-2 opacity-40">
        {achievement.icon}
        <div className="absolute inset-0 flex items-center justify-center">
          <Lock className="w-16 h-16 text-white drop-shadow-glow-white" strokeWidth={2.5} />
        </div>
      </div>

      {/* Achievement Name */}
      <h2 className="text-2xl font-black text-white text-center opacity-60">{achievement.name}</h2>

      {/* Locked Badge */}
      <div className="bg-surface-raised rounded-full px-4 py-1.5 border border-border-default">
        <span className="text-sm font-medium text-text-tertiary">Locked</span>
      </div>

      {/* Description */}
      <p className="text-text-secondary text-center text-sm">{achievement.description}</p>

      {/* Progress Tracker - Only show on own profile */}
      {showProgress && (
        <div className="bg-surface-raised rounded-xl p-4 w-full mt-2">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-neon-cyan" />
            Your progress:
          </h3>

          {/* Progress Bar */}
          <div className="h-2.5 bg-surface rounded-full overflow-hidden mb-2">
            <div
              className="h-full bg-gradient-to-r from-neon-cyan to-neon-blue transition-all duration-500"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>

          {/* Progress Text */}
          <p className="text-sm font-semibold text-white mb-3">
            {progress.current.toLocaleString()}
            {achievement.requirement.type === 'accuracy' && '%'} / {progress.required.toLocaleString()}
            {achievement.requirement.type === 'accuracy' && '%'} {progress.label}
          </p>

          {/* Next Step */}
          <p className="text-sm text-text-secondary">
            {remaining > 0 ? (
              <>
                {achievement.requirement.type === 'accuracy' ? (
                  <>Reach {progress.required}% accuracy to unlock!</>
                ) : (
                  <>
                    {achievement.requirement.type === 'profit' ? (
                      <>Earn ${remaining.toLocaleString()} more to unlock!</>
                    ) : (
                      <>
                        {remaining.toLocaleString()} more {progress.label} to unlock!
                      </>
                    )}
                  </>
                )}
              </>
            ) : (
              <span className="text-neon-lime-bright font-semibold">Ready to unlock!</span>
            )}
          </p>
        </div>
      )}

      {/* Reward Preview */}
      {achievement.reward && (
        <div className="flex items-center gap-2 text-text-tertiary mt-2">
          <DollarSign className="w-5 h-5" strokeWidth={2.5} />
          <span className="font-bold text-sm">+${achievement.reward} bonus when unlocked</span>
        </div>
      )}
    </div>
  );
}

export function AchievementDetailModal({
  achievement,
  isOpen,
  onClose,
  userStats,
  predictionHistory,
  isOwnProfile = true,
}: AchievementDetailModalProps) {
  if (!achievement) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-w-md w-[90%] mx-auto rounded-2xl bg-surface-raised border-border-default"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        {achievement.unlocked ? (
          <UnlockedAchievementContent achievement={achievement} />
        ) : (
          <LockedAchievementContent
            achievement={achievement}
            userStats={userStats}
            predictionHistory={predictionHistory}
            showProgress={isOwnProfile}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
