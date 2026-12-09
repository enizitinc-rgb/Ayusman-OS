import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  Sparkles,
} from 'lucide-react';

export type BadgeTone =
  | 'neutral'
  | 'accent'
  | 'stable'
  | 'urgent'
  | 'warning'
  | 'critical'
  | 'info';

interface StatusBadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  showIcon?: boolean;
  live?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  tone = 'neutral',
  children,
  showIcon = true,
  live = false,
  className = '',
}) => {
  const toneClass = tone === 'neutral' ? '' : `badge-${tone}`;

  const renderIndicator = () => {
    if (live) {
      return (
        <span
          className={`live-dot ${tone === 'critical' ? 'critical' : tone === 'urgent' ? 'urgent' : ''}`}
          aria-hidden="true"
        />
      );
    }
    if (!showIcon) return null;
    switch (tone) {
      case 'stable':
        return <CheckCircle2 size={11} aria-hidden="true" />;
      case 'urgent':
        return <Clock size={11} aria-hidden="true" />;
      case 'warning':
        return <AlertTriangle size={11} aria-hidden="true" />;
      case 'critical':
        return <AlertCircle size={11} aria-hidden="true" />;
      case 'info':
        return <Info size={11} aria-hidden="true" />;
      case 'accent':
        return <Sparkles size={11} aria-hidden="true" />;
      default:
        return null;
    }
  };

  return (
    <span className={`badge ${toneClass} ${className}`.trim()}>
      {renderIndicator()}
      <span>{children}</span>
    </span>
  );
};
