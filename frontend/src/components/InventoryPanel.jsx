import React, { useEffect, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, PackagePlus, RotateCw } from 'lucide-react';
import { api } from '../services/api.js';
import { ApiErrorBanner } from './ApiErrorBanner.jsx';

export function InventoryPanel({ token }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newItem, setNewItem] = useState({ name: '', category: '', unit: '', min_stock: '0' });
  const [movementItem, setMovementItem] = useState(null);
  const [movement, setMovement] = useState({ movement_type: 'ENTRADA', quantity: '', reason: '' });
  const [saving, setSaving] = useState(false);

  const loadItems = async () => {
    setLoading(true);
    setError('');
    try { setItems(await api.getInventory(token)); }
    catch (err) { setError(err.message || 'No se pudo cargar el inventario.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadItems(); }, [token]);

  const handleCreate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.createInventoryItem({ ...newItem, current_stock: 0, min_stock: Number(newItem.min_stock) }, token);
      setNewItem({ name: '', category: '', unit: '', min_stock: '0' });
      await loadItems();
    } catch (err) { setError(err.message || 'No se pudo crear el artículo.'); }
    finally { setSaving(false); }
  };

  const handleMovement = async (event) => {
    event.preventDefault();
    if (!movementItem) return;
    setSaving(true);
    setError('');
    try {
      await api.createInventoryMovement(movementItem.id, { ...movement, quantity: Number(movement.quantity) }, token);
      setMovementItem(null);
      setMovement({ movement_type: 'ENTRADA', quantity: '', reason: '' });
      await loadItems();
    } catch (err) { setError(err.message || 'No se pudo registrar el movimiento.'); }
    finally { setSaving(false); }
  };

  return (
    <section className="space-y-6">
      <header><h3 className="text-xl font-cinzel font-bold text-white">Inventario del estudio</h3><p className="mt-1 text-sm text-zinc-400">Existencias, niveles mínimos y movimientos recientes.</p></header>
      <ApiErrorBanner message={error} onRetry={loadItems} />
      <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3 rounded-2xl glass-panel border border-white/10 p-4">
        <input required placeholder="Nombre del artículo" value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} className="rounded-xl bg-dark-950 border border-white/10 px-3 py-2.5 text-sm text-white" />
        <input required placeholder="Categoría" value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })} className="rounded-xl bg-dark-950 border border-white/10 px-3 py-2.5 text-sm text-white" />
        <input required placeholder="Unidad (p. ej. caja)" value={newItem.unit} onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })} className="rounded-xl bg-dark-950 border border-white/10 px-3 py-2.5 text-sm text-white" />
        <input required type="number" min="0" step="0.001" aria-label="Existencia mínima" placeholder="Existencia mínima" value={newItem.min_stock} onChange={(e) => setNewItem({ ...newItem, min_stock: e.target.value })} className="rounded-xl bg-dark-950 border border-white/10 px-3 py-2.5 text-sm text-white" />
        <button disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-bold text-black disabled:opacity-50"><PackagePlus className="w-4 h-4" />Agregar artículo</button>
      </form>

      <div className="overflow-x-auto rounded-2xl glass-panel border border-white/10">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-white/5 text-xs uppercase tracking-wider text-zinc-400"><tr><th className="p-4">Artículo</th><th className="p-4">Existencia</th><th className="p-4">Mínimo</th><th className="p-4">Estado</th><th className="p-4 text-right">Movimiento</th></tr></thead>
          <tbody className="divide-y divide-white/5">
            {loading ? <tr><td colSpan="5" className="p-8 text-center text-zinc-400">Cargando inventario…</td></tr> : items.length === 0 ? <tr><td colSpan="5" className="p-8 text-center text-zinc-400">No hay artículos registrados.</td></tr> : items.map((item) => (
              <tr key={item.id}>
                <td className="p-4"><strong className="block text-white">{item.name}</strong><span className="text-xs text-zinc-400">{item.category} · {item.unit}</span>{item.recent_movements?.length > 0 && <span className="mt-1 block text-[11px] text-zinc-500">Movimiento reciente: {item.recent_movements[0].movement_type} · {item.recent_movements[0].quantity}</span>}</td>
                <td className="p-4 font-semibold text-white">{item.current_stock} {item.unit}</td><td className="p-4 text-zinc-300">{item.min_stock} {item.unit}</td>
                <td className="p-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${item.low_stock ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30' : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'}`}>{item.low_stock ? 'Existencia baja' : 'Disponible'}</span></td>
                <td className="p-4 text-right"><button onClick={() => { setMovementItem(item); setMovement({ movement_type: 'ENTRADA', quantity: '', reason: '' }); }} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-gold-500/40">Registrar movimiento</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {movementItem && <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4" role="presentation" onClick={() => setMovementItem(null)}>
        <form onSubmit={handleMovement} onClick={(e) => e.stopPropagation()} className="w-full max-w-md space-y-4 rounded-3xl bg-dark-900 border border-gold-500/30 p-6 shadow-2xl">
          <div><h3 className="text-xl font-bold text-white">Movimiento de inventario</h3><p className="mt-1 text-sm text-zinc-400">{movementItem.name} · Disponible: {movementItem.current_stock} {movementItem.unit}</p></div>
          <div className="grid grid-cols-2 gap-2">
            {['ENTRADA', 'SALIDA'].map((type) => <button type="button" key={type} onClick={() => setMovement({ ...movement, movement_type: type })} className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-bold ${movement.movement_type === type ? 'border-gold-500 bg-gold-500/15 text-gold-300' : 'border-white/10 text-zinc-400'}`}>{type === 'ENTRADA' ? <ArrowDownToLine className="w-4 h-4" /> : <ArrowUpFromLine className="w-4 h-4" />}{type === 'ENTRADA' ? 'Entrada' : 'Salida'}</button>)}
          </div>
          <label className="block text-xs text-zinc-300">Cantidad<input required type="number" min="0.001" step="0.001" value={movement.quantity} onChange={(e) => setMovement({ ...movement, quantity: e.target.value })} className="mt-2 w-full rounded-xl bg-dark-950 border border-white/10 px-3 py-2.5 text-sm text-white" /></label>
          <label className="block text-xs text-zinc-300">Motivo<input value={movement.reason} onChange={(e) => setMovement({ ...movement, reason: e.target.value })} className="mt-2 w-full rounded-xl bg-dark-950 border border-white/10 px-3 py-2.5 text-sm text-white" /></label>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setMovementItem(null)} className="rounded-xl bg-white/5 px-4 py-2 text-sm text-zinc-300">Cancelar</button><button disabled={saving} className="rounded-xl bg-gold-500 px-4 py-2 text-sm font-bold text-black disabled:opacity-50">{saving ? 'Guardando…' : 'Guardar movimiento'}</button></div>
        </form>
      </div>}
      <button type="button" onClick={loadItems} className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-white"><RotateCw className="w-3.5 h-3.5" />Actualizar existencias</button>
    </section>
  );
}
