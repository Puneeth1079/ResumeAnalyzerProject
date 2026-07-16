import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-bg-primary text-text-primary p-6">
          <div className="max-w-md w-full bg-surface border border-surface-border rounded-2xl p-8 shadow-2xl backdrop-blur-xl bg-white/5">
            <h2 className="text-2xl font-bold text-danger mb-4 font-mono">SYSTEM ERROR</h2>
            <p className="text-text-secondary mb-6 text-sm">
              An unexpected rendering error occurred. Please refresh the page or contact support if the issue persists.
            </p>
            {this.state.error && (
              <pre className="bg-bg-tertiary p-4 rounded-xl text-xs overflow-auto text-text-muted mb-6 border border-surface-border max-h-40 font-mono">
                {this.state.error.toString()}
              </pre>
            )}
            <button
              onClick={() => window.location.reload()}
              className="w-full py-3 bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all text-white font-semibold rounded-xl"
            >
              Refresh Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
