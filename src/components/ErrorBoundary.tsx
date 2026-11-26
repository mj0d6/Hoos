import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application boundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-dvh w-full bg-[#1E0020] text-white flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#1E0020]/90 border border-[#D9AD50]/35 p-6 text-center shadow-2xl">
            <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-[#D9AD50]/15 border border-[#D9AD50]/35 flex items-center justify-center">
              <AlertTriangle
                className="w-6 h-6 text-[#E5C478]"
                aria-hidden="true"
              />
            </div>
            <h2 className="text-base font-bold text-white mb-2">
              حدث خطأ غير متوقع
            </h2>
            <p className="text-xs text-[#CFC9DC] leading-relaxed mb-5">
              يرجى تحديث الصفحة لإعادة المحاولة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#F5D985] to-[#CE9D35] text-[#1E0020] text-sm font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>تحديث الصفحة</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
