import { Component } from 'react';

/**
 * Friendly error boundary catching unexpected React rendering failures.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught a rendering error:', error, info);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="container py-5">
          <div
            className="card border-danger-subtle text-center shadow-sm mx-auto"
            style={{ maxWidth: '520px' }}
            role="alert"
          >
            <div className="card-body p-4 p-md-5">
              <h1 className="h4 fw-bold text-danger mb-2">Something went wrong</h1>
              <p className="text-secondary small mb-4">
                An unexpected error occurred while displaying this page. You can reload the page or
                return to the NOVA STORE homepage.
              </p>
              <div className="d-flex justify-content-center gap-2 flex-wrap">
                <button
                  type="button"
                  className="btn btn-nova-primary btn-sm px-3"
                  onClick={this.handleReload}
                >
                  Reload Page
                </button>
                <button
                  type="button"
                  className="btn btn-nova-outline btn-sm px-3"
                  onClick={this.handleGoHome}
                >
                  Go to Home
                </button>
              </div>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
