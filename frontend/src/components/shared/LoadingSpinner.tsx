import React from 'react';

interface LoadingSpinnerProps {
  fullPage?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  fullPage = false,
  size = 'md',
}) => {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-12 h-12 border-4',
    lg: 'w-16 h-16 border-4',
  };

  const spinnerContent = (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div
        className={`${sizeClasses[size]} border-t-primary border-r-transparent border-b-accent border-l-transparent rounded-full animate-spin`}
      />
      <p className="text-text-secondary text-sm font-mono tracking-wider animate-pulse">
        LOADING DATA...
      </p>
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-primary/85 backdrop-blur-md">
        {spinnerContent}
      </div>
    );
  }

  return <div className="flex items-center justify-center p-8">{spinnerContent}</div>;
};
