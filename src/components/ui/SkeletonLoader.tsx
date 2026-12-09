import React from 'react';

interface SkeletonLoaderProps {
  lines?: number;
  height?: number;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  lines = 3,
  height = 14,
}) => {
  return (
    <div className="stack-sm" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className="skeleton"
          style={{
            height,
            width: idx === lines - 1 ? '68%' : '100%',
          }}
        />
      ))}
    </div>
  );
};
