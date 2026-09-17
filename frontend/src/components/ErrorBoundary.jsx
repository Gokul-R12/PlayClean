import React from 'react';
import { AlertTriangle, RefreshCw, Home, LogOut } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary] Uncaught component render error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  handleReload = () => {
    window.location.reload();
  };

  handleLogout = () => {
    localStorage.removeItem('playclean_token');
    localStorage.removeItem('playclean_user');
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      const errorMsg = this.state.error?.message || 'An unexpected rendering error occurred.';

      return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#29170F] flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border-2 border-[#EADBC8] rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 text-center">
            
            {/* Warning Icon Badge */}
            <div className="w-16 h-16 mx-auto rounded-3xl bg-rose-50 text-rose-600 border-2 border-rose-200 flex items-center justify-center shadow-sm">
              <AlertTriangle className="w-8 h-8 stroke-[2.5]" />
            </div>

            {/* Title & Description */}
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-[#29170F] font-outfit">Interface Interruption</h2>
              <p className="text-xs font-semibold text-[#6B4636] leading-relaxed">
                PlayClean encountered an unexpected error while rendering this view. Your session data remains safe.
              </p>
            </div>

            {/* Error Message Box */}
            <div className="bg-[#FFF8EE] border-2 border-[#F0D5B0] rounded-2xl p-3.5 text-left text-xs font-mono text-[#6B4636] break-words max-h-32 overflow-y-auto">
              <p className="font-bold text-[#B85814] mb-1">Error Trace:</p>
              {errorMsg}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2">
              <button
                onClick={this.handleReset}
                className="w-full bg-[#D66F1F] hover:bg-[#B85814] text-white font-black py-3 rounded-2xl text-sm transition-all shadow-sm flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Return to Home</span>
              </button>

              <button
                onClick={this.handleReload}
                className="w-full bg-[#FAF7F2] hover:bg-[#F4E7D2] text-[#6B4636] font-bold py-3 rounded-2xl text-sm transition-all border-2 border-[#EADBC8] flex items-center justify-center space-x-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload Application</span>
              </button>

              <button
                onClick={this.handleLogout}
                className="w-full text-[#8D6B5A] hover:text-rose-600 text-xs font-bold py-2 transition-colors flex items-center justify-center space-x-1 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Reset Session & Sign Out</span>
              </button>
            </div>

          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
