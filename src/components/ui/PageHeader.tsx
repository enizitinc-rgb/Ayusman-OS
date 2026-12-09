import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  liveIndicator?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  actions,
  liveIndicator,
}) => {
  return (
    <div className="page-header">
      <div className="page-title-block">
        <div className="row" style={{ gap: 10 }}>
          <h1 className="page-title">{title}</h1>
          {liveIndicator && (
            <span className="badge badge-stable">
              <span className="live-dot" aria-hidden="true" />
              {liveIndicator}
            </span>
          )}
        </div>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
};
