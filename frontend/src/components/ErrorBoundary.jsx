import React from 'react';

export class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('Error inesperado al mostrar la aplicación:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-dark-950 text-slate-100 flex items-center justify-center p-6">
          <section role="alert" className="max-w-lg rounded-3xl border border-white/10 bg-dark-900 p-8 text-center">
            <h1 className="text-2xl font-cinzel font-bold text-amber-400">No se pudo mostrar esta página</h1>
            <p className="mt-3 text-sm text-zinc-300">Ocurrió un problema inesperado. Puedes volver a cargar Chakana Ink.</p>
            <button type="button" onClick={() => window.location.reload()} className="mt-6 rounded-xl bg-gold-500 px-5 py-3 text-sm font-bold text-black">Volver a cargar</button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
