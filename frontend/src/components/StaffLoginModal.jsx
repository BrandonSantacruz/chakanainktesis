import React, { useState } from 'react';
import { LockKeyhole, X } from 'lucide-react';
import { api } from '../services/api.js';

export function StaffLoginModal({ isOpen, onClose, onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const session = await api.login(email, password);
      onLogin(session);
      onClose();
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión. Verifica tus datos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" role="presentation" onClick={onClose}>
      <section className="w-full max-w-md rounded-3xl bg-dark-900 border border-gold-500/30 p-6 sm:p-8 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="staff-login-title" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-2 text-gold-400 text-xs font-bold uppercase tracking-widest"><LockKeyhole className="w-4 h-4" />Acceso del equipo</span>
            <h2 id="staff-login-title" className="text-2xl font-cinzel font-bold text-white mt-2">Acceso Estudio</h2>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5" aria-label="Cerrar acceso"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-xs font-semibold text-zinc-300">Correo electrónico
            <input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full px-4 py-3 rounded-xl bg-dark-950 border border-white/10 text-white focus:outline-none focus:border-gold-500" />
          </label>
          <label className="block text-xs font-semibold text-zinc-300">Contraseña
            <input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full px-4 py-3 rounded-xl bg-dark-950 border border-white/10 text-white focus:outline-none focus:border-gold-500" />
          </label>
          {error && <p role="alert" className="p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-sm text-red-200">{error}</p>}
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl font-bold text-black bg-gradient-to-r from-gold-400 to-amber-500 disabled:opacity-50">{loading ? 'Ingresando…' : 'Ingresar al panel'}</button>
        </form>
      </section>
    </div>
  );
}
