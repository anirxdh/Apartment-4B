import React from "react";

interface Props {
  children: React.ReactNode;
}

interface State {
  err: Error | null;
}

/**
 * Catches uncaught render errors anywhere in the React tree and shows a
 * graceful "something broke" screen instead of a white page. Most useful
 * for the WebGL canvas: a single bad mesh or a regenerated texture that
 * throws can otherwise crash the entire app.
 *
 * Recovery is intentionally manual (Reload button) rather than automatic
 * resetting — when the canvas is in a bad state we want a fresh load,
 * not a re-render loop.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { err: null };

  static getDerivedStateFromError(err: Error): State {
    return { err };
  }

  componentDidCatch(err: Error, info: React.ErrorInfo) {
    console.error("[ErrorBoundary] caught:", err, info.componentStack);
  }

  render() {
    if (this.state.err) {
      return (
        <div className="error-boundary">
          <div className="error-card">
            <h1>Something cracked.</h1>
            <p className="error-msg">
              The apartment gave way. Reload to wake up at 2 AM again.
            </p>
            <pre className="error-stack">{this.state.err.message}</pre>
            <button
              className="error-reload"
              onClick={() => window.location.reload()}
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
