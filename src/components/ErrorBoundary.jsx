import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Application Error:", error);
    console.error("Error Details:", errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
          <h1 className="text-3xl font-bold">Something Went Wrong</h1>

          <p className="text-gray-500 mt-4">
            An unexpected error occurred. Please try again.
          </p>

          <button
            onClick={() => window.location.reload()}
            className="bg-black text-white px-6 py-3 rounded-lg mt-6 cursor-pointer hover:bg-gray-800"
          >
            Reload Page
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
