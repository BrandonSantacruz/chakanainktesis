import React, { useState } from 'react';
import { CheckCircle2, Copy, Check, ArrowRight, ShieldCheck, X } from 'lucide-react';

export const TrackingModal = ({ isOpen, onClose, trackingData, onGoToTracking }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !trackingData) return null;

  const code = trackingData.codigo_seguimiento || '';

  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const temporaryInput = document.createElement('textarea');
      temporaryInput.value = code;
      temporaryInput.style.position = 'fixed';
      temporaryInput.style.opacity = '0';
      document.body.appendChild(temporaryInput);
      temporaryInput.select();
      document.execCommand('copy');
      temporaryInput.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div 
        onClick={(e) => e.stopPropagation()}
        className="max-w-lg w-full max-h-[90dvh] overflow-y-auto bg-dark-900 border border-gold-500/40 rounded-3xl p-5 sm:p-8 shadow-2xl relative glow-gold"
      >
        {/* BOTÓN CERRAR */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* ÍCONO DE ÉXITO */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-400 to-amber-600 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-gold-500/30">
          <CheckCircle2 className="w-10 h-10 text-black stroke-[2.5]" />
        </div>

        {trackingData.estimated_date && (
          <p className="-mt-2 mb-5 text-center text-sm text-zinc-300">
            Fecha estimada deseada: <strong className="text-gold-400">{new Date(`${trackingData.estimated_date.slice(0, 10)}T00:00:00`).toLocaleDateString('es-EC')}</strong>
          </p>
        )}

        {/* MENSAJE DE ÉXITO */}
        <div className="text-center">
          <span className="text-xs font-bold text-gold-400 uppercase tracking-widest">
            ¡Solicitud Recibida con Éxito!
          </span>
          <h3 className="text-2xl sm:text-3xl font-cinzel font-bold text-white mt-1">
            TU CÓDIGO DE SEGUIMIENTO
          </h3>
          <p className="text-xs sm:text-sm text-zinc-300 mt-2 max-w-sm mx-auto">
            Estimado/a <strong className="text-white">{trackingData.nombre_cliente}</strong>, guarda este código. Te permitirá consultar el precio cotizado y el agendamiento de tu cita sin necesidad de contraseña.
          </p>
        </div>

        {/* CAJA DEL CÓDIGO DESTACADO */}
        <div className="my-6 p-4 rounded-2xl bg-dark-950 border-2 border-gold-500/60 flex items-center justify-between gap-3 shadow-inner">
          <div className="min-w-0 flex-1 pl-1 sm:pl-3">
            <span className="block text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Código Alfanumérico</span>
            <span className="block break-all text-3xl sm:text-4xl font-mono font-extrabold text-gold-400 tracking-wider">
              {code}
            </span>
          </div>

          <button
            onClick={handleCopy}
            disabled={!code}
            className={`shrink-0 px-3 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all sm:px-4 ${
              copied
                ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/30'
                : 'bg-gold-500 text-black hover:bg-gold-400 active:scale-95'
            }`}
          >
            {copied ? <Check className="w-4 h-4 stroke-[3]" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? '¡Copiado!' : 'Copiar'}</span>
          </button>
        </div>

        {/* AVISO IMPORTANTE */}
        <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3 text-left">
          <ShieldCheck className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
          <p className="text-[11px] text-zinc-300 leading-relaxed">
            Hemos registrado tu solicitud en el sistema. Nuestros tatuadores revisarán tu idea y emitirán la cotización oficial en las próximas horas.
          </p>
        </div>

        {/* BOTONES DE ACCIÓN */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => onGoToTracking(code)}
            className="flex-1 py-3.5 px-5 rounded-xl font-bold text-sm text-black bg-gradient-to-r from-gold-400 to-amber-500 hover:brightness-110 flex items-center justify-center gap-2 shadow-lg shadow-gold-500/20 active:scale-95"
          >
            <span>Ver Estado de mi Solicitud</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onClose}
            className="py-3.5 px-5 rounded-xl font-medium text-sm text-zinc-300 hover:text-white bg-white/5 hover:bg-white/10"
          >
            Entendido
          </button>
        </div>

      </div>
    </div>
  );
};

