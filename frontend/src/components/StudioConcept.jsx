import React from 'react';
import { Sparkles, Shield, Compass, Palette, Flame, ArrowRight } from 'lucide-react';

export const StudioConcept = ({ onGoToQuote }) => {
  const pillars = [
    {
      icon: Compass,
      title: 'Cosmovisión Andina',
      desc: 'Interpretación contemporánea de la iconografía andina, geometría sagrada de la Chakana y cosmovisión viva en piezas de autor.',
      color: 'text-gold-400',
      border: 'border-gold-500/20'
    },
    {
      icon: Shield,
      title: 'Bioseguridad Grado Quirúrgico',
      desc: 'Protocolos asépticos hospitalarios, esterilización con autoclave clase B y material 100% descartable de primer nivel.',
      color: 'text-emerald-400',
      border: 'border-emerald-500/20'
    },
    {
      icon: Palette,
      title: 'Técnicas Magistrales',
      desc: 'Especialistas dedicados a Neotradicional, Blackwork denso, Realismo Black & Grey fotográfico y micro-precisión Fine Line.',
      color: 'text-amber-400',
      border: 'border-amber-500/20'
    },
    {
      icon: Flame,
      title: 'Materiales Veganos & Éticos',
      desc: 'Tintas orgánicas importadas de alta saturación, libres de metales pesados y certificadas contra la crueldad animal.',
      color: 'text-cyan-400',
      border: 'border-cyan-500/20'
    }
  ];

  return (
    <section className="py-12 lg:py-16 relative overflow-hidden bg-gradient-to-b from-dark-950 via-dark-900 to-dark-950 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* ENCABEZADO DE CONCEPTO */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-400 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Manifiesto de Autor</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-cinzel font-bold text-white tracking-tight">
            EL CONCEPTO CHAKANA INK
          </h2>
          <p className="mt-4 text-base sm:text-lg text-zinc-400 font-light leading-relaxed">
            No somos una fábrica de tatuajes. Somos un atelier de arte corporal donde cada trazo nace de un diálogo técnico y estético entre la anatomía del cliente y la visión del artista.
          </p>
        </div>

        {/* PILARES DEL ESTUDIO */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={idx}
                className={`rounded-2xl p-6 glass-panel border ${pillar.border} bg-dark-900/40 hover:bg-dark-900/80 transition-all duration-300 hover:-translate-y-1`}
              >
                <div className={`p-3 rounded-xl bg-white/5 w-fit mb-4 ${pillar.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-cinzel font-bold text-white mb-2">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-light">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* LLAMADO A LA ACCIÓN ÚNICO */}
        <div className="mt-10 text-center">
          <div className="p-8 sm:p-10 rounded-3xl glass-panel border border-gold-500/30 bg-gradient-to-r from-dark-900 via-dark-850 to-dark-900 max-w-3xl mx-auto shadow-2xl relative overflow-hidden">
            <h3 className="text-2xl sm:text-3xl font-cinzel font-bold text-white">
              ¿Listo para plasmar tu próxima pieza?
            </h3>
            <p className="mt-3 text-sm text-zinc-300 max-w-xl mx-auto">
              Cuéntanos qué zona elegiste y comparte tu referencia visual. Te ayudaremos a encontrar al artista indicado y a preparar una cotización a tu medida.
            </p>
            <div className="mt-6 flex justify-center">
              <button
                onClick={onGoToQuote}
                className="px-8 py-4 rounded-xl font-bold text-base text-black bg-gradient-to-r from-gold-400 via-amber-500 to-gold-600 hover:brightness-110 active:scale-95 transition-all shadow-xl shadow-gold-500/25 flex items-center gap-3 group"
              >
                <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                <span>Cotizar mi Tatuaje Ahora</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default StudioConcept;

