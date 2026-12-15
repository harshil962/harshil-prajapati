"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

interface FallbackProps {
  isLoading?: boolean;
}

export function WebGLFallback({ isLoading = false }: FallbackProps) {
  return (
    <div
      aria-label={isLoading ? "Loading 3D scene" : "Abstract geometric visual"}
      className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl bg-[#090c13]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(45,212,191,0.18),rgba(56,189,248,0.08)_45%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="relative flex h-40 w-40 items-center justify-center rounded-full border border-teal-400/30 bg-teal-400/[0.04] shadow-[0_0_50px_rgba(45,212,191,0.14)]"
      >
        <div className="h-28 w-28 rotate-45 rounded-2xl border border-sky-400/35 bg-sky-400/[0.05]" />
        <div className="absolute h-16 w-16 rounded-full border border-indigo-400/40 bg-teal-300/10" />
      </div>
      <span className="sr-only">
        {isLoading ? "Loading 3D sculpture" : "3D sculpture fallback"}
      </span>
    </div>
  );
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class SceneErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (process.env.NODE_ENV === "development") {
      console.warn("3D Scene fallback triggered:", error, info);
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
