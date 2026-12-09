import React from 'react';
import { Search, ArrowUpRight } from 'lucide-react';

const featuredFallback = [
  { titulo: 'Blackwork', imagen_url: '/img/antebrazointerno1.jpeg' },
  { titulo: 'Neotradicional', imagen_url: '/img/antebrazoexterno1.jpeg' },
  { titulo: 'Realismo', imagen_url: '/img/hombro-omoplato1.jpeg' },
  { titulo: 'Fine Line', imagen_url: '/img/pecho-clavicula1.jpeg' },
];

export const Hero = ({ onGoToQuote, onGoToTracking, onGoToPortfolio, portfolio = [] }) => {
  const featuredWorks = (Array.isArray(portfolio) ? portfolio : []).slice(0, 4);
  const works = featuredWorks.length ? featuredWorks : featuredFallback;

  return (
    <section className="relative overflow-hidden bg-[#09090B] pb-8 pt-12 sm:pt-16 lg:pt-20">
      <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-[min(80vw,56rem)] -translate-x-1/2 rounded-full bg-[#D4AF37]/[0.06] blur-[120px]" />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 text-center sm:px-6 md:flex-row md:gap-12 md:text-left lg:gap-16">
        <div className="group relative shrink-0">
          <div className="absolute inset-3 rounded-full bg-[#D4AF37]/15 blur-3xl transition-all duration-700 group-hover:inset-0 group-hover:bg-[#D4AF37]/25" />
          <img
            src="/img/logochakanaink.jpeg"
            alt="Emblema Chakana Ink"
            className="chakana-hover relative h-40 w-40 object-contain sm:h-48 sm:w-48 lg:h-64 lg:w-64"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#D4AF37] sm:text-xs">
            Chakana Ink · Tinta de autor
          </p>
          <h1 className="mt-4 font-cinzel text-3xl font-bold leading-tight tracking-[0.03em] text-white sm:text-5xl lg:text-6xl">
            EL PUENTE ANDINO
            <span className="mt-1 block text-[#D4AF37]">ENTRE TU HISTORIA Y LA PIEL</span>
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            Tatuajes personalizados que unen lo ancestral con tu propia expresión. Neotradicional, Blackwork, Realismo y Fine Line.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row md:justify-start">
            <button
              onClick={onGoToQuote}
              className="min-h-12 w-full rounded-full bg-[#D4AF37] px-8 text-sm font-semibold uppercase tracking-wider text-[#09090B] transition-colors hover:bg-[#F59E0B] sm:w-auto"
            >
              Cotizar Tatuaje
            </button>
            <button
              onClick={onGoToTracking}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-white/20 px-8 text-sm font-medium uppercase tracking-wider text-white transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] sm:w-auto"
            >
              <Search className="h-4 w-4" /> Rastrear Código
            </button>
          </div>
        </div>
      </div>

      <div className="relative mx-auto mt-12 grid max-w-[1440px] grid-cols-2 gap-1.5 px-1.5 sm:mt-16 sm:grid-cols-4 sm:gap-3 sm:px-6 lg:px-8">
        {works.map((work, index) => (
          <figure key={work.id || work.imagen_url || index} className="group relative overflow-hidden bg-[#111113]">
            <img
              src={work.imagen_url}
              alt={work.titulo || 'Tatuaje de Chakana Ink'}
              className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading={index < 2 ? 'eager' : 'lazy'}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/80 via-transparent to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 p-3 text-left sm:p-5">
              <span className="text-[9px] uppercase tracking-[0.2em] text-[#D4AF37] sm:text-[10px]">
                {work.estilo_nombre || work.nombre_estilo || 'Chakana Ink'}
              </span>
              <span className="mt-1 block truncate font-cinzel text-xs text-white sm:text-base">
                {work.titulo || 'Pieza de autor'}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-4 flex justify-center">
        <button type="button" onClick={onGoToPortfolio} className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-zinc-500 transition-colors hover:text-[#D4AF37]">
          Ver galería completa <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
};

export default Hero;
