import { toast as sonnerToast } from 'sonner';
import { CheckCircle2, XCircle, Info, AlertTriangle, LucideIcon } from 'lucide-react';

interface ToastAction {
  label: string;
  icon?: LucideIcon;
  onClick: () => void;
}

interface CustomToastProps {
  message: string;
  description?: string;
  variant?: 'success' | 'error' | 'info' | 'warning';
  action?: ToastAction;
}

const variantStyles = {
  success: {
    // Solid gradient background like modals
    bg: 'bg-gradient-to-br from-surface to-surface-raised',
    // Bold neon lime border with glow
    border: 'border-2 border-neon-lime-bright/40',
    // Neon lime glow effect
    shadow: 'shadow-[0_0_20px_rgba(165,255,47,0.25)]',
    // Bright neon lime text
    text: 'text-neon-lime-bright',
    // Secondary text
    description: 'text-text-secondary',
    icon: CheckCircle2,
  },
  error: {
    bg: 'bg-gradient-to-br from-surface to-surface-raised',
    border: 'border-2 border-red-bright/40',
    shadow: 'shadow-[0_0_20px_rgba(255,63,63,0.25)]',
    text: 'text-red-bright',
    description: 'text-text-secondary',
    icon: XCircle,
  },
  info: {
    bg: 'bg-gradient-to-br from-surface to-surface-raised',
    border: 'border-2 border-neon-cyan/40',
    shadow: 'shadow-[0_0_20px_rgba(92,251,247,0.25)]',
    text: 'text-neon-cyan',
    description: 'text-text-secondary',
    icon: Info,
  },
  warning: {
    bg: 'bg-gradient-to-br from-surface to-surface-raised',
    border: 'border-2 border-orange-500/40',
    shadow: 'shadow-[0_0_20px_rgba(251,146,60,0.25)]',
    text: 'text-orange-500',
    description: 'text-text-secondary',
    icon: AlertTriangle,
  },
};

export function CustomToast({ message, description, variant = 'info', action }: CustomToastProps) {
  const styles = variantStyles[variant];
  const Icon = styles.icon;
  const ActionIcon = action?.icon;

  return (
    <div
      className={`
        flex items-start gap-4 rounded-2xl p-5
        ${styles.bg} ${styles.border} ${styles.shadow}
        backdrop-blur-md
        animate-in slide-in-from-top-4 duration-300
        max-w-md w-full
      `}
    >
      {/* Icon with subtle glow */}
      <div className={`${styles.text} flex-shrink-0`}>
        <Icon className="w-6 h-6" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pt-0.5">
        <p className={`text-base font-bold ${styles.text} leading-tight`}>
          {message}
        </p>
        {description && (
          <p className={`text-sm ${styles.description} mt-1.5 leading-snug`}>
            {description}
          </p>
        )}
      </div>

      {/* Action Button */}
      {action && (
        <button
          onClick={action.onClick}
          className={`
            flex items-center gap-1.5 px-3 py-1.5 rounded-lg
            ${styles.text} hover:bg-white/10
            transition-colors font-semibold text-sm
            flex-shrink-0
          `}
        >
          {ActionIcon && <ActionIcon className="w-4 h-4" />}
          {action.label}
        </button>
      )}
    </div>
  );
}

// Helper functions for easy toast usage
export const toast = {
  success: (message: string, description?: string, action?: ToastAction) => {
    sonnerToast.custom((t) => (
      <CustomToast message={message} description={description} variant="success" action={action} />
    ), {
      duration: 3000,
    });
  },
  error: (message: string, description?: string, action?: ToastAction) => {
    sonnerToast.custom((t) => (
      <CustomToast message={message} description={description} variant="error" action={action} />
    ), {
      duration: 3000,
    });
  },
  info: (message: string, description?: string, action?: ToastAction) => {
    sonnerToast.custom((t) => (
      <CustomToast message={message} description={description} variant="info" action={action} />
    ), {
      duration: 3000,
    });
  },
  warning: (message: string, description?: string, action?: ToastAction) => {
    sonnerToast.custom((t) => (
      <CustomToast message={message} description={description} variant="warning" action={action} />
    ), {
      duration: 3000,
    });
  },
  dismiss: () => {
    sonnerToast.dismiss();
  },
};
