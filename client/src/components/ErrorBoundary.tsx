import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  React.PropsWithChildren,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: unknown) {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section
          className="rounded-xl border border-red-900/80 bg-red-950/50 p-6 text-sm"
          role="alert"
        >
          <h2 className="mb-2 text-base font-semibold text-red-300">
            Something went wrong.
          </h2>
          <p className="text-red-100">
            Please try refreshing the page. If the problem persists, try again
            later.
          </p>
        </section>
      );
    }
    return this.props.children;
  }
}

