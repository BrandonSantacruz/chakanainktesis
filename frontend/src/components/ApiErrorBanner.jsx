import React from 'react';
import { AlertCircle, RotateCw } from 'lucide-react';

export function ApiErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div role="alert" className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-red-500/40 bg-red-950/30 p-4 text-red-100">
      <div className="flex items-start gap-3"><AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" /><p className="text-sm">{message}</p></div>
      {onRetry && <button type="button" onClick={onRetry} className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-300/20 bg-white/5 px-4 py-2 text-xs font-bold text-red-100 hover:bg-white/10"><RotateCw className="w-4 h-4" />Reintentar</button>}
    </div>
  );
}
