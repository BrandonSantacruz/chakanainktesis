import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../services/api.js';
import { ApiErrorBanner } from './ApiErrorBanner.jsx';

const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const defaultSchedule = () => days.map((_, day_of_week) => ({ day_of_week, start_time: '10:00', end_time: '19:00', is_available: false }));

export function AvailabilityEditor({ artistId, artistName, token }) {
  const [schedule, setSchedule] = useState(defaultSchedule);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadSchedule = async () => {
    if (!artistId) return;
    setLoading(true);
    setError('');
    try {
      const saved = await api.getArtistAvailability(artistId, token);
      const byDay = new Map(saved.map((entry) => [Number(entry.day_of_week), entry]));
      setSchedule(defaultSchedule().map((entry) => ({ ...entry, ...(byDay.get(entry.day_of_week) || {}) })));
    } catch (err) { setError(err.message || 'No se pudo cargar la disponibilidad.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadSchedule(); }, [artistId, token]);

  const updateDay = (dayIndex, changes) => setSchedule((current) => current.map((item) => item.day_of_week === dayIndex ? { ...item, ...changes } : item));
  const save = async () => {
    setSaving(true); setError(''); setNotice('');
    try {
      await api.saveArtistAvailability(artistId, schedule, token);
      setNotice('Disponibilidad guardada correctamente.');
    } catch (err) { setError(err.message || 'No se pudo guardar la disponibilidad.'); }
    finally { setSaving(false); }
  };

  if (!artistId) return <p className="text-sm text-zinc-400">No hay un artista seleccionado.</p>;

  return <section className="rounded-3xl glass-panel border border-white/10 p-5 sm:p-7">
    <div className="mb-5"><h3 className="text-lg font-cinzel font-bold text-white">Disponibilidad semanal</h3><p className="mt-1 text-sm text-zinc-400">{artistName || 'Artista'} · marca los días y horarios disponibles.</p></div>
    <ApiErrorBanner message={error} onRetry={loadSchedule} />
    {loading ? <p className="py-8 text-center text-sm text-zinc-400">Cargando disponibilidad…</p> : <div className="space-y-3">
      {schedule.map((entry) => <div key={entry.day_of_week} className="grid grid-cols-1 sm:grid-cols-[1.2fr_1fr_1fr] gap-3 items-center rounded-2xl bg-dark-950/70 border border-white/5 p-3">
        <label className="flex items-center gap-3 text-sm font-semibold text-white"><input type="checkbox" checked={entry.is_available} onChange={(e) => updateDay(entry.day_of_week, { is_available: e.target.checked })} className="accent-amber-400" />{days[entry.day_of_week]}</label>
        <label className="text-[11px] text-zinc-500">Desde<input type="time" value={entry.start_time?.slice(0, 5) || '10:00'} onChange={(e) => updateDay(entry.day_of_week, { start_time: e.target.value })} disabled={!entry.is_available} className="mt-1 w-full rounded-lg bg-dark-900 border border-white/10 px-2.5 py-2 text-sm text-white disabled:opacity-40" /></label>
        <label className="text-[11px] text-zinc-500">Hasta<input type="time" value={entry.end_time?.slice(0, 5) || '19:00'} onChange={(e) => updateDay(entry.day_of_week, { end_time: e.target.value })} disabled={!entry.is_available} className="mt-1 w-full rounded-lg bg-dark-900 border border-white/10 px-2.5 py-2 text-sm text-white disabled:opacity-40" /></label>
      </div>)}
    </div>}
    {notice && <p role="status" className="mt-4 text-sm text-emerald-300">{notice}</p>}
    <button type="button" onClick={save} disabled={loading || saving} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-3 text-sm font-bold text-black disabled:opacity-50"><Save className="w-4 h-4" />{saving ? 'Guardando…' : 'Guardar disponibilidad'}</button>
  </section>;
}
