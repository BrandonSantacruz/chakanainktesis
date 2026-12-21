import React, { useState } from 'react';
import { X, DollarSign, Clock, Layers, FileText, CheckCircle, Sparkles, Image as ImageIcon } from 'lucide-react';
import { handleImageFallback, normalizeImagePath } from '../utils/imagePaths.js';

export const QuoteModal = ({ isOpen, onClose, request, onSubmitQuote }) => {
  const [precioEstimado, setPrecioEstimado] = useState(request?.precio_estimado || '300.00');
  const [numeroSesiones, setNumeroSesiones] = useState(request?.numero_sesiones || 1);
  const [observacionesTecnicas, setObservacionesTecnicas] = useState(
    request?.observaciones_tecnicas ||
      'Se recomienda aguja calibre 3RL para líneas principales y dilución de sombra en tres tonos de gris. Tiempo estimado por sesión: 3 horas.'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !request) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (!Number.isFinite(Number(precioEstimado)) || Number(precioEstimado) < 1) {
      setError('Ingresa un precio válido de al menos 1.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await onSubmitQuote({
        solicitud_id: request.id,
        precio_estimado: parseFloat(precioEstimado),
        numero_sesiones: parseInt(numeroSesiones, 10),
        observaciones_tecnicas: observacionesTecnicas,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'No se pudo guardar la cotización.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-2xl w-full bg-dark-900 border border-gold-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto"
      >
        {/* BOTÓN CERRAR */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* ENCABEZADO */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 text-gold-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Evaluación Técnica de Solicitud</span>
          </div>
          <h3 className="text-2xl font-cinzel font-bold text-white">
            COTIZAR SOLICITUD #{request.codigo_seguimiento}
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Cliente: <strong className="text-white">{request.nombre_cliente}</strong> • Contacto: {request.contacto_cliente}
          </p>
        </div>

        {/* TARJETA DE REFERENCIA DEL CLIENTE */}
        <div className="mb-6 p-4 rounded-2xl bg-dark-950 border border-white/10 flex flex-col sm:flex-row gap-4">
          {request.imagen_referencia_url ? (
            <div className="sm:w-36 h-36 rounded-xl overflow-hidden shrink-0 bg-dark-900 border border-white/10 relative group">
              <img
                src={normalizeImagePath(request.imagen_referencia_url)}
                alt="Referencia"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                onError={handleImageFallback}
              />
            </div>
          ) : (
            <div className="sm:w-36 h-36 rounded-xl bg-white/5 border border-dashed border-white/10 flex flex-col items-center justify-center text-zinc-500 shrink-0">
              <ImageIcon className="w-8 h-8 mb-1" />
              <span className="text-[10px]">Sin imagen adjunta</span>
            </div>
          )}

          <div className="flex-1 text-xs text-zinc-300 space-y-2">
            <div>
              <span className="text-zinc-500 font-semibold block text-[10px] uppercase">Idea / Concepto:</span>
              <p className="text-zinc-200 mt-0.5 leading-relaxed">{request.descripcion_idea}</p>
            </div>
            <div className="flex items-center gap-4 pt-1">
              <div>
                <span className="text-zinc-500 block text-[10px] uppercase">Zona del Cuerpo:</span>
                <span className="font-bold text-white">{request.zona_cuerpo}</span>
              </div>
              <div>
                <span className="text-zinc-500 block text-[10px] uppercase">Dimensiones:</span>
                <span className="font-bold text-white">{request.tamano_cm}</span>
              </div>
            </div>
          </div>
        </div>

        {/* FORMULARIO DE COTIZACIÓN */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                Precio Estimado ($ USD) <span className="text-amber-500">*</span>
              </label>
              <div className="relative">
                <DollarSign className="w-5 h-5 text-gold-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={precioEstimado}
                  onChange={(e) => setPrecioEstimado(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-dark-950 border border-white/10 text-white font-mono text-lg font-bold focus:border-gold-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                Número de Sesiones <span className="text-amber-500">*</span>
              </label>
              <div className="relative">
                <Layers className="w-5 h-5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min="1"
                  max="10"
                  required
                  value={numeroSesiones}
                  onChange={(e) => setNumeroSesiones(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-dark-950 border border-white/10 text-white font-mono text-lg font-bold focus:border-gold-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
              Observaciones Técnicas y Recomendaciones <span className="text-amber-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={observacionesTecnicas}
              onChange={(e) => setObservacionesTecnicas(e.target.value)}
              placeholder="Detalla calibres de aguja (ej. 3RL, 7RM), recomendaciones de hidratación, diluciones de sombra, etc."
              className="w-full p-4 rounded-xl bg-dark-950 border border-white/10 text-white text-xs sm:text-sm focus:border-gold-500 focus:outline-none leading-relaxed"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl text-xs sm:text-sm font-bold text-black bg-gradient-to-r from-gold-400 to-amber-500 hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-gold-500/20 flex items-center gap-2"
            >
              {loading ? (
                <span>Emitiendo cotización...</span>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Emitir Cotización Oficial</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

