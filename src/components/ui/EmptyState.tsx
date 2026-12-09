import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="empty-state">
      {icon && <div style={{ color: 'var(--color-botanical)' }}>{icon}</div>}
      <div className="fw-600" style={{ color: 'var(--color-ink)' }}>
        {title}
      </div>
      {description && <p className="text-sm muted">{description}</p>}
      {action && <div style={{ marginTop: 4 }}>{action}</div>}
    </div>
  );
};
