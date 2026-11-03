import React from 'react';
import { Sparkles, Search, ShieldCheck, Award, Flame, ArrowRight } from 'lucide-react';

export const Hero = ({ onGoToQuote, onGoToTracking }) => {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
      {/* Luces y resplandores de fondo */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gold-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[400px] h-[300px] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        
        {/* BADGE SUPERIOR */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-gold-500/30 text-gold-400 text-xs sm:text-sm font-medium mb-8 backdrop-blur-md glow-gold">
          <Sparkles className="w-4 h-4 text-gold-400 animate-spin" style={{ animationDuration: '6s' }} />
          <span>Nuevo: Recomendación estética instantánea con Inteligencia Artificial</span>
        </div>

        {/* TÍTULO PRINCIPAL */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-cinzel font-extrabold tracking-tight text-white max-w-5xl mx-auto leading-[1.15]">
          ARTE ANCESTRAL EN TU PIEL CON <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-amber-400 to-gold-600">CHAKANA INK</span>
        </h1>

        {/* SUBTÍTULO */}
        <p className="mt-6 text-lg sm:text-xl text-zinc-300 max-w-3xl mx-auto font-light leading-relaxed">
          Atelier de tatuajes de autor en Cusco. Fusionamos mística andina con maestría técnica en <strong className="text-white font-medium">Neotradicional, Blackwork, Realismo y Fine Line</strong>. Cotiza tu idea sin registrarte y consúltala mediante tu código personal.
        </p>

        {/* BOTONES DE ACCIÓN */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto sm:max-w-none">
          <button
            onClick={onGoToQuote}
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-base text-black bg-gradient-to-r from-gold-400 via-amber-500 to-gold-600 hover:brightness-110 shadow-xl shadow-gold-500/25 active:scale-95 transition-all flex items-center justify-center gap-3 group"
          >
            <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span>Cotizar mi Tatuaje</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={onGoToTracking}
            className="w-full sm:w-auto px-7 py-4 rounded-xl font-medium text-base text-zinc-200 hover:text-white bg-dark-850 hover:bg-dark-800 border border-white/10 hover:border-gold-500/40 transition-all flex items-center justify-center gap-2.5 backdrop-blur-md"
          >
            <Search className="w-4 h-4 text-gold-400" />
            <span>Rastrear mi Código (ej: CHK-8592)</span>
          </button>
        </div>

        {/* GARANTÍAS Y MÉTRICAS */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-8 border-t border-white/10">
          <div className="flex flex-col items-center p-3">
            <ShieldCheck className="w-6 h-6 text-emerald-400 mb-1" />
            <span className="text-sm font-semibold text-white">Bioseguridad Grado Médico</span>
            <span className="text-xs text-zinc-400">Esterilización hospitalaria</span>
          </div>

          <div className="flex flex-col items-center p-3">
            <Award className="w-6 h-6 text-gold-400 mb-1" />
            <span className="text-sm font-semibold text-white">Artistas Premiados</span>
            <span className="text-xs text-zinc-400">+8 años de trayectoria</span>
          </div>

          <div className="flex flex-col items-center p-3">
            <Flame className="w-6 h-6 text-amber-500 mb-1" />
            <span className="text-sm font-semibold text-white">Pigmentos Veganos</span>
            <span className="text-xs text-zinc-400">100% certificados & cruelty-free</span>
          </div>

          <div className="flex flex-col items-center p-3">
            <Sparkles className="w-6 h-6 text-cyan-400 mb-1" />
            <span className="text-sm font-semibold text-white">Visión Artificial CLIP</span>
            <span className="text-xs text-zinc-400">Recomendación personalizada</span>
          </div>
        </div>

      </div>
    </section>
  );
};

