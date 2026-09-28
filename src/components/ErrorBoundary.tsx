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
        <div className="min-h-screen bg-[#070514] text-white flex items-center justify-center p-6 relative overflow-hidden font-sans">
          {/* Background Ambient Glow */}
          <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-violet-600/15 rounded-full blur-[140px] pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-indigo-600/15 rounded-full blur-[140px] pointer-events-none" />
          
          <div className="max-w-xl w-full relative z-10 glass-panel bg-white/[0.04] border border-white/10 backdrop-blur-2xl rounded-3xl p-8 sm:p-10 shadow-2xl shadow-violet-950/40 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-6 shadow-inner">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight mb-2 text-white">
              {this.props.fallbackTitle || 'Rendering Exception Recovered'}
            </h1>
            <p className="text-sm text-white/50 max-w-md leading-relaxed mb-6">
              A component encountered a runtime barrier. The error boundary intercepted it to protect application state and prevent crash propagation.
            </p>

            {this.state.error && (
              <div className="w-full bg-black/40 border border-white/5 rounded-xl p-4 mb-6 text-left overflow-x-auto text-xs font-mono text-rose-300/80">
                <span className="font-bold text-rose-400 block mb-1">
                  {this.state.error.name}: {this.state.error.message}
                </span>
                {this.state.errorInfo?.componentStack && (
                  <pre className="text-[10px] text-white/30 whitespace-pre-wrap mt-2 max-h-32 overflow-y-auto">
                    {this.state.errorInfo.componentStack.trim().slice(0, 500)}
                  </pre>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-3 justify-center w-full">
              <button
                onClick={this.handleReset}
                className="signature-glow text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-violet-500/20"
              >
                <RefreshCw className="w-4 h-4" />
                Reload Component
              </button>
              <button
                onClick={this.handleGoHome}
                className="px-6 py-3 rounded-2xl font-medium text-sm text-white/70 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all flex items-center gap-2"
              >
                <Home className="w-4 h-4" />
                Return to Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
