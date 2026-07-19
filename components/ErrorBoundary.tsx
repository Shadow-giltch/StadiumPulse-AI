"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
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
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error caught by StadiumPulse ErrorBoundary:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 border border-red-200 bg-red-50/50 rounded-xl backdrop-blur-sm shadow-sm flex flex-col items-center justify-center text-center max-w-lg mx-auto my-8">
          <div className="p-3 bg-red-100 text-red-600 rounded-full mb-4">
            <AlertTriangle className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-red-900 mb-2 font-display">
            {this.props.fallbackTitle || "Widget Telemetry Interrupted"}
          </h2>
          <p className="text-sm text-red-700 mb-5 max-w-sm">
            This module encountered a state mismatch. The remainder of the stadium operations grid is fully functional.
          </p>
          <button
            onClick={this.handleReset}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            <RefreshCw className="h-4 w-4" />
            Recalibrate Widget
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
