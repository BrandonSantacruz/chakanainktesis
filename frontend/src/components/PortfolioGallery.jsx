import React, { useState } from 'react';
import { Sparkles, User, ArrowUpRight, Eye } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal.jsx';

export const PortfolioGallery = ({ portfolio = [], styles = [], artists = [], onSelectForQuote, isLoading = false, isStandaloneView = false }) => {
  const [selectedStyle, setSelectedStyle] = useState('ALL');
  const [selectedArtist, setSelectedArtist] = useState('ALL');
  const [modalImage, setModalImage] = useState(null);

  // Filtrado de portafolio
  const filteredItems = portfolio.filter((item) => {
    const itemStyle = item.estilo_nombre || item.nombre_estilo || '';
    const matchesStyle = selectedStyle === 'ALL' || itemStyle === selectedStyle;
    const matchesArtist = selectedArtist === 'ALL' || (item.tatuador_nombre || '').includes(selectedArtist);
    return matchesStyle && matchesArtist;
  });

  return (
    <section id="portafolio" className={`relative bg-[#09090B] py-12 sm:py-20 ${isStandaloneView ? 'min-h-[80vh]' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ENCABEZADO */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-2 text-gold-400 text-xs font-semibold uppercase tracking-widest mb-3">
              <span className="w-2 h-2 rounded-full bg-gold-400 animate-ping" />
              Archivo de tatuajes · Quito
            </div>
            <h2 className="text-3xl sm:text-5xl font-cinzel font-bold text-white tracking-wide">
              Tinta sobre piel
            </h2>
            <p className="mt-3 text-zinc-400 text-base max-w-xl">
              Piezas de autor del estudio. Explora por estilo o artista.
            </p>
          </div>

          <div className="mt-6 md:mt-0 text-sm text-zinc-400">
            {isLoading ? (
              <span className="text-[#D4AF37] animate-pulse">Reuniendo las piezas del estudio…</span>
            ) : (
              <>Mostrando <span className="font-bold text-gold-400">{filteredItems.length}</span> piezas de autor</>
            )}
          </div>
        </div>

        {/* CONTROLES DE FILTRADO */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 pb-6 border-b border-white/10">
          
          {/* FILTRO POR ESTILOS */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedStyle('ALL')}
              className={`min-h-[44px] px-4 py-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                selectedStyle === 'ALL'
                  ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20 font-bold'
                  : 'bg-dark-850 text-zinc-300 hover:text-white border border-white/10 hover:border-white/20'
              }`}
            >
              Todos los Estilos
            </button>
            {styles.map((st, index) => (
              <ScrollReveal as="div" key={st.id} delay={(index % 6) * 60}>
              <button
                onClick={() => setSelectedStyle(st.nombre_estilo)}
                className={`min-h-[44px] px-4 py-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  selectedStyle === st.nombre_estilo
                    ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20 font-bold'
                    : 'bg-dark-850 text-zinc-300 hover:text-white border border-white/10 hover:border-white/20'
                }`}
              >
                {st.nombre_estilo}
              </button>
              </ScrollReveal>
            ))}
          </div>

          {/* FILTRO POR TATUADOR */}
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gold-400" />
            <select
              value={selectedArtist}
              onChange={(e) => setSelectedArtist(e.target.value)}
              className="bg-dark-850 text-zinc-200 text-xs sm:text-sm rounded-lg px-3 py-2 border border-white/10 focus:border-gold-500 focus:outline-none"
            >
              <option value="ALL">Todos los Tatuadores</option>
              {artists.map((a) => (
                <option key={a.id} value={a.nombre}>
                  {a.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ESTADO DE CARGA SKELETON */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="rounded-2xl overflow-hidden glass-panel border border-white/10 p-4">
                <div className="aspect-[4/5] w-full rounded-xl bg-dark-900 mb-4" />
                <div className="h-5 bg-dark-800 rounded w-3/4 mb-2" />
                <div className="h-4 bg-dark-800 rounded w-1/2 mb-4" />
                <div className="h-8 bg-dark-800 rounded w-full" />
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-dark-900/40 rounded-3xl border border-white/10 max-w-2xl mx-auto p-8 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-gold-500/10 border border-gold-500/30 text-gold-400 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-cinzel font-bold text-white mb-2">Portafolio en construcción</h3>
            <p className="text-zinc-400 text-sm leading-relaxed mb-6">
              Muy pronto habrá nuevas piezas en esta selección.
            </p>
            <button
              onClick={() => { setSelectedStyle('ALL'); setSelectedArtist('ALL'); }}
              className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/20 text-white transition-all"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((item) => (
              <ScrollReveal
                as="article"
                key={item.id}
                delay={(filteredItems.indexOf(item) % 8) * 55}
                className="group relative overflow-hidden border border-white/10 bg-[#111113] transition-all duration-500 hover:border-[#D4AF37]/70 hover:shadow-[0_0_24px_rgba(212,175,55,0.12)]"
              >
                {/* IMAGEN PRINCIPAL */}
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#111113]">
                  <img
                    src={item.imagen_url}
                    alt={item.titulo}
                    className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />

                  {/* OVERLAY GRADIENTE */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/95 via-[#09090B]/10 to-transparent" />

                  {/* BOTÓN VISTA PREVIA RÁPIDA */}
                  <button
                    onClick={() => setModalImage(item)}
                    className="absolute right-2 top-2 rounded-full border border-white/20 bg-[#09090B]/70 p-2.5 text-white opacity-0 backdrop-blur-md transition-all duration-300 hover:border-[#D4AF37] hover:text-[#D4AF37] group-hover:opacity-100 sm:right-3 sm:top-3"
                    title="Ver imagen completa"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  {/* BADGE DE ESTILO */}
                  <div className="absolute top-4 left-4">
                    <span className="border border-[#D4AF37]/60 bg-[#09090B]/80 px-2 py-1 text-[8px] font-medium uppercase tracking-wider text-[#D4AF37] backdrop-blur-md sm:px-3 sm:text-[10px]">
                      {item.estilo_nombre || item.nombre_estilo || 'Estilo de autor'}
                    </span>
                  </div>
                </div>

                {/* DETALLES DE LA OBRA */}
                <div className="absolute inset-x-0 bottom-0 z-10 p-2.5 sm:p-4">
                  <h3 className="truncate font-cinzel text-xs font-semibold text-white transition-colors group-hover:text-[#D4AF37] sm:text-base">
                    {item.titulo}
                  </h3>
                  <p className="mt-1 truncate text-[9px] text-zinc-300 sm:text-xs">{item.tatuador_nombre}</p>

                  <div className="mt-2 flex items-center justify-between gap-1 sm:mt-3">
                    <span className="truncate text-[8px] uppercase tracking-wider text-zinc-400 sm:text-[10px]">{item.zona_cuerpo || item.estilo_nombre}</span>

                    <button
                      onClick={() => onSelectForQuote(item)}
                      className="inline-flex shrink-0 items-center gap-1 border border-[#D4AF37]/70 px-2 py-1.5 text-[8px] font-semibold uppercase tracking-wider text-[#D4AF37] transition-colors hover:bg-[#D4AF37] hover:text-[#09090B] sm:px-3 sm:text-[10px]"
                    >
                      <span>Elegir</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}

      </div>

      {/* MODAL LIGHTBOX DE IMAGEN */}
      {modalImage && (
        <div 
          onClick={() => setModalImage(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full max-h-[90dvh] overflow-y-auto bg-dark-900 rounded-2xl border border-white/20 shadow-2xl"
          >
            <div className="relative aspect-[4/5] max-h-[70vh] bg-black">
              <img
                src={modalImage.imagen_url}
                alt={modalImage.titulo}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="p-6 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-gold-400 uppercase">{modalImage.estilo_nombre || modalImage.nombre_estilo}</span>
                <h4 className="text-xl font-cinzel font-bold text-white">{modalImage.titulo}</h4>
                <p className="text-xs text-zinc-400 mt-1">Por {modalImage.tatuador_nombre}</p>
              </div>
              <button
                onClick={() => {
                  const piece = modalImage;
                  setModalImage(null);
                  onSelectForQuote(piece);
                }}
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-gold-500 text-black hover:bg-gold-400"
              >
                Cotizar este estilo
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

