import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  public state: State = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Something went wrong.',
    };
  }

  public componentDidCatch(error: Error) {
    console.error('App error boundary caught:', error);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#131d2e] p-6 text-center text-white">
          <h1 className="font-display text-2xl font-extrabold text-amber-300">Fun Run</h1>
          <p className="mt-2 max-w-md text-sm text-slate-300">
            Could not finish loading a cloud operation. Your local coins and unlocks are safe.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl border-2 border-[#0f172a] bg-[#facc15] px-6 py-2.5 text-sm font-extrabold text-[#0f172a]"
          >
            Reload Game
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
