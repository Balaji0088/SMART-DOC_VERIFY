import { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary] Caught:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    const msg = this.state.error?.message || 'Unknown error';
    return (
      <div
        className="min-h-screen flex items-center justify-center p-8"
        style={{ background: 'linear-gradient(135deg, #060D1F 0%, #0B1E3D 100%)' }}
      >
        <div
          className="glass-card rounded-2xl p-10 max-w-lg w-full text-center"
          style={{ border: '1px solid rgba(255,69,96,0.3)' }}
        >
          <div
            className="w-16 h-16 rounded-full mx-auto mb-5 flex items-center justify-center"
            style={{ background: 'rgba(255,69,96,0.1)', border: '1px solid rgba(255,69,96,0.3)' }}
          >
            <AlertTriangle size={28} className="text-red-400" />
          </div>
          <div className="font-display text-lg font-bold text-white mb-2">
            RENDER ERROR
          </div>
          <p className="text-sm text-slate-400 mb-2">A component crashed unexpectedly.</p>
          <pre
            className="text-xs text-red-300 font-mono p-3 rounded mb-6 text-left overflow-x-auto"
            style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,69,96,0.2)' }}
          >
            {msg}
          </pre>
          <button
            onClick={() => { this.setState({ hasError: false, error: null }); window.location.reload(); }}
            className="flex items-center gap-2 mx-auto px-5 py-2.5 rounded text-xs font-display tracking-widest"
            style={{ background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.3)', color: '#00E5FF' }}
          >
            <RefreshCw size={13} /> RELOAD APP
          </button>
        </div>
      </div>
    );
  }
}
