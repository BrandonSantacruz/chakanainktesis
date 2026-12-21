import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal.jsx';

const galleryFallback = [
  { titulo: 'Composición de autor', imagen_url: '/img/antebrazoexterno2.jpeg', estilo_nombre: 'Blackwork' },
  { titulo: 'Tinta y forma', imagen_url: '/img/brazosuperior-tricep.jpeg', estilo_nombre: 'Neotradicional' },
  { titulo: 'Luz y detalle', imagen_url: '/img/costillas-torso1f.jpeg', estilo_nombre: 'Realismo' },
  { titulo: 'Trazo esencial', imagen_url: '/img/muslo-pierna1.jpeg', estilo_nombre: 'Fine Line' },
];

export const StudioConcept = ({ onGoToQuote, onGoToPortfolio, portfolio = [], onSelectForQuote }) => {
  const entries = (Array.isArray(portfolio) ? portfolio : []).slice(4, 8);
  const works = entries.length ? entries : galleryFallback;

  return (
    <section className="relative bg-[#09090B] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4 sm:mb-12">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#D4AF37]">Selección del estudio</p>
            <h2 className="mt-3 font-cinzel text-2xl font-semibold uppercase tracking-wide text-white sm:text-4xl">
              Tinta, forma y piel
            </h2>
          </div>
          <button type="button" onClick={onGoToPortfolio} className="hidden items-center gap-1.5 pb-1 text-xs uppercase tracking-wider text-zinc-400 transition-colors hover:text-[#D4AF37] sm:inline-flex">
            Toda la galería <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
          {works.map((work, index) => (
            <ScrollReveal as="div" key={work.id || work.imagen_url || index} delay={index * 100} className={index === 1 ? 'sm:translate-y-8' : ''}>
            <button
              type="button"
              onClick={() => onSelectForQuote?.(work)}
              className="group relative h-full w-full overflow-hidden border border-white/10 text-left transition-all duration-500 hover:border-[#D4AF37]/70 hover:shadow-[0_0_24px_rgba(212,175,55,0.12)]"
              aria-label={`Inspirarme en ${work.titulo || 'este diseño'}`}
            >
              <img
                src={work.imagen_url}
                alt={work.titulo || 'Tatuaje de autor'}
                className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[#09090B]/85 via-transparent to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-3 sm:p-5">
                <span className="block text-[9px] uppercase tracking-[0.2em] text-[#D4AF37] sm:text-[10px]">
                  {work.estilo_nombre || work.nombre_estilo || 'Pieza de autor'}
                </span>
                <span className="mt-1 block truncate font-cinzel text-xs text-white sm:text-base">
                  {work.titulo || 'Diseño Chakana Ink'}
                </span>
                <span className="mt-2 hidden items-center gap-1 text-[10px] uppercase tracking-wider text-zinc-300 group-hover:text-[#D4AF37] sm:inline-flex">
                  Inspirarme <ArrowUpRight className="h-3 w-3" />
                </span>
              </span>
            </button>
            </ScrollReveal>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-8 sm:mt-20 sm:flex-row">
          <p className="max-w-xl text-center font-cinzel text-lg text-zinc-300 sm:text-left sm:text-2xl">
            Una idea propia. Una pieza hecha para ti.
          </p>
          <button
            onClick={onGoToQuote}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#D4AF37] px-7 text-xs font-semibold uppercase tracking-wider text-[#D4AF37] transition-colors hover:bg-[#D4AF37] hover:text-[#09090B]"
          >
            Cotizar Tatuaje <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default StudioConcept;
