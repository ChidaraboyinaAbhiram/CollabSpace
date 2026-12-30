import React from 'react';

/**
 * Suspense spinner for lazy route transitions
 */
export default function LoadingSpinner({ message = 'Loading workspace...' }) {
  return (
    <div className="min-h-screen bg-page flex flex-col items-center justify-center p-4 font-body">
      <div className="relative flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-line border-t-accent animate-spin" />
        <div
          className="absolute w-6 h-6 rounded-full border-2 border-line border-b-accent animate-spin"
          style={{ animationDirection: 'reverse', animationDuration: '0.8s' }}
        />
      </div>
      <p className="mt-4 text-sm font-medium text-muted tracking-wide">
        {message}
      </p>
    </div>
  );
}
