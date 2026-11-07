import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an unhandled error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onReset) {
      this.props.onReset();
    } else {
      window.location.reload();
    }
  };

  private handleGoHome = () => {
    try {
      localStorage.removeItem('slideai-storage');
      localStorage.removeItem('slide-storage');
    } catch {
      // ignore
    }
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F2F6F5] text-[#152036] flex items-center justify-center p-6 relative overflow-hidden font-sans">
          <div className="max-w-xl w-full relative z-10 bg-white border border-slate-200/80 rounded-2xl p-8 sm:p-10 shadow-[0_1px_2px_rgba(0,0,0,0.05)] text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mb-5">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h1 className="text-2xl font-bold tracking-tight mb-2 text-[#152036]">
              {this.props.fallbackTitle || 'Component error recovered'}
            </h1>
            <p className="text-sm text-[#475569] max-w-md leading-relaxed mb-6">
              A component encountered an unexpected runtime error. Your saved presentations remain intact in local storage.
            </p>

            {this.state.error && (
              <div className="w-full bg-slate-50 border border-slate-200/80 rounded-xl p-4 mb-6 text-left overflow-x-auto text-xs font-mono text-rose-700">
                <span className="font-bold text-rose-600 block mb-1">
                  {this.state.error.name}: {this.state.error.message}
                </span>
                {this.state.errorInfo?.componentStack && (
                  <pre className="text-[10px] text-slate-500 whitespace-pre-wrap mt-2 max-h-32 overflow-y-auto">
                    {this.state.errorInfo.componentStack.trim().slice(0, 500)}
                  </pre>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-3 justify-center w-full">
              <button
                onClick={this.handleReset}
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-5 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-2 transition-colors duration-150 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Reload view
              </button>
              <button
                onClick={this.handleGoHome}
                className="px-5 py-2.5 rounded-xl font-semibold text-xs text-[#152036] bg-[#F2F6F5] hover:bg-slate-200/70 border border-slate-200/80 transition-colors duration-150 flex items-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                Return to studio
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
