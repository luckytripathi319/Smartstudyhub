import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import 'katex/dist/katex.min.css';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage:
        error instanceof Error ? error.message : 'Unexpected render error',
    };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error('SmartStudy Hub ErrorBoundary caught error:', error, info);
  }

  handleResetSession = () => {
    try {
      window.localStorage.removeItem('ssh_current_user_v3');
      window.localStorage.removeItem('ssh_all_accounts_v1');
      window.localStorage.removeItem('ssh_encrypted_accounts_v2');
    } catch {}
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 text-slate-900 p-6">
          <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h1 className="text-lg font-bold text-slate-900">
              SmartStudy Hub — Session Recovery
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              An unexpected error occurred while rendering your local session (
              <code className="font-mono text-rose-600">
                {this.state.errorMessage}
              </code>
              ). Click below to refresh your session cache and reload the
              application.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={this.handleResetSession}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                Reset Session Cache &amp; Reload
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Global safety listener to prevent unhandled script/async rejections from blanking the screen
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    // Prevent unhandled promise rejections (e.g. ad blocker network failure) from crashing the UI
    console.warn('Recovered from unhandled promise rejection:', event.reason);
  });
}

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  );
  if (typeof window !== 'undefined') {
    (window as any).__sshAppMounted = true;
    try {
      document.body.classList.add('ssh-mounted');
    } catch {}
  }
}

