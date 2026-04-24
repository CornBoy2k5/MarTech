import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Unexpected error" };
  }

  componentDidCatch(error, info) {
    // Keep console log for debugging in development.
    console.error("UI ErrorBoundary caught:", error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, message: "" });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-lg rounded-xl border border-rose-800 bg-rose-950/30 p-6">
            <h1 className="text-xl font-semibold text-rose-300">Something went wrong</h1>
            <p className="text-sm text-rose-200 mt-2">{this.state.message}</p>
            <button
              onClick={this.handleReload}
              className="mt-4 px-4 py-2 rounded bg-rose-700 hover:bg-rose-600"
            >
              Reload app
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
