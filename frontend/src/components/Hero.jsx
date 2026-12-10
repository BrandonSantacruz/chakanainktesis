import React from 'react';
import { Search } from 'lucide-react';

export const Hero = ({ onGoToQuote, onGoToTracking }) => (
  <section className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#09090B]">
    <video
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
      poster="/img/pecho-clavicula1.jpeg"
      className="absolute inset-0 h-full w-full object-cover object-center grayscale contrast-125 brightness-75"
      aria-hidden="true"
    >
      <source src="/video/portada.mp4" type="video/mp4" />
    </video>
    <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/65 to-black/45" />
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/55 via-transparent to-[#09090B]/20" />

    <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-5 py-24 sm:px-8 md:grid-cols-[minmax(0,1fr)_auto] lg:px-12">
      <div className="max-w-3xl text-center md:text-left">
        <p className="hero-reveal text-[10px] font-semibold uppercase tracking-[0.34em] text-[#D4AF37] sm:text-xs">
          Chakana Ink · Tinta de autor
        </p>
        <h1 className="hero-reveal hero-reveal-delay-1 mt-5 font-cinzel text-4xl font-bold leading-[1.12] tracking-[0.02em] text-white sm:text-6xl lg:text-7xl">
          EL PUENTE ANDINO
          <span className="mt-2 block text-[#D4AF37]">ENTRE TU HISTORIA Y LA PIEL</span>
        </h1>
        <p className="hero-reveal hero-reveal-delay-2 mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base md:mx-0 lg:text-lg">
          Tatuajes personalizados que unen lo ancestral con tu propia expresión. Neotradicional, Blackwork, Realismo y Fine Line.
        </p>
        <div className="hero-reveal hero-reveal-delay-3 mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center md:justify-start">
          <button onClick={onGoToQuote} className="min-h-12 rounded-full bg-[#D4AF37] px-8 text-xs font-bold uppercase tracking-[0.16em] text-[#09090B] transition-colors hover:bg-[#F59E0B]">
            Cotizar Tatuaje
          </button>
          <button onClick={onGoToTracking} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/35 bg-black/20 px-8 text-xs font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-sm transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]">
            <Search className="h-4 w-4" /> Rastrear Código
          </button>
        </div>
      </div>

      <div className="hero-reveal hero-reveal-delay-2 mx-auto hidden w-40 items-center justify-center rounded-full border border-[#D4AF37]/30 bg-black/25 p-3 shadow-[0_0_60px_rgba(212,175,55,0.12)] backdrop-blur-sm md:flex lg:w-52">
        <img src="/img/logochakanaink.jpeg" alt="Emblema Chakana Ink" className="chakana-hover aspect-square w-full rounded-full object-contain" />
      </div>
    </div>
    <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-b from-transparent to-[#09090B]" />
  </section>
);

export default Hero;
