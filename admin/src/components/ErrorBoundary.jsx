import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, info) {
        console.error('Admin App Error:', error, info);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex items-center justify-center min-h-screen bg-gray-50">
                    <div className="text-center p-10 bg-white rounded-3xl shadow-sm border border-gray-100 max-w-md">
                        <div className="text-4xl mb-4">⚠️</div>
                        <h2 className="text-sm font-black uppercase tracking-widest text-gray-900 mb-2">Something went wrong</h2>
                        <p className="text-xs text-gray-400 font-medium mb-6">{this.state.error?.message || 'An unexpected error occurred'}</p>
                        <button
                            onClick={() => { this.setState({ hasError: false, error: null }); }}
                            className="bg-black text-white text-xs font-black uppercase tracking-widest px-6 py-3 rounded-full hover:bg-gray-800 transition-colors"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
