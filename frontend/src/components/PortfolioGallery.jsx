import React, { useState } from 'react';
import { Filter, Sparkles, User, ArrowUpRight, Eye } from 'lucide-react';

export const PortfolioGallery = ({ portfolio = [], styles = [], artists = [], onSelectForQuote, isLoading = false, isStandaloneView = false }) => {
  const [selectedStyle, setSelectedStyle] = useState('ALL');
  const [selectedArtist, setSelectedArtist] = useState('ALL');
  const [modalImage, setModalImage] = useState(null);

  // Filtrado de portafolio
  const filteredItems = portfolio.filter((item) => {
    const matchesStyle = selectedStyle === 'ALL' || item.estilo_nombre === selectedStyle;
    const matchesArtist = selectedArtist === 'ALL' || (item.tatuador_nombre || '').includes(selectedArtist);
    return matchesStyle && matchesArtist;
  });

  return (
    <section id="portafolio" className={`py-12 sm:py-16 relative ${isStandaloneView ? 'min-h-[80vh]' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ENCABEZADO */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-2 text-gold-400 text-xs font-semibold uppercase tracking-widest mb-3">
              <span className="w-2 h-2 rounded-full bg-gold-400 animate-ping" />
              Galería Exclusiva
            </div>
            <h2 className="text-3xl sm:text-5xl font-cinzel font-bold text-white tracking-wide">
              PORTAFOLIO DE OBRAS
            </h2>
            <p className="mt-3 text-zinc-400 text-base max-w-xl">
              Explora creaciones recientes realizadas en nuestro estudio. Filtra por estilo artístico o por tu tatuador de preferencia.
            </p>
          </div>

          <div className="mt-6 md:mt-0 text-sm text-zinc-400">
            {isLoading ? (
              <span className="text-gold-400 animate-pulse">Consultando catálogo en tiempo real...</span>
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
            {styles.map((st) => (
              <button
                key={st.id}
                onClick={() => setSelectedStyle(st.nombre_estilo)}
                className={`min-h-[44px] px-4 py-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  selectedStyle === st.nombre_estilo
                    ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20 font-bold'
                    : 'bg-dark-850 text-zinc-300 hover:text-white border border-white/10 hover:border-white/20'
                }`}
              >
                {st.nombre_estilo}
              </button>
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
              Estamos preparando y digitalizando nuevas piezas de autor en la base de datos oficial.
            </p>
            <button
              onClick={() => { setSelectedStyle('ALL'); setSelectedArtist('ALL'); }}
              className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/20 text-white transition-all"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="group relative rounded-2xl overflow-hidden glass-panel border border-white/10 hover:border-gold-500/40 transition-all duration-300 hover:-translate-y-1 shadow-xl"
              >
                {/* IMAGEN PRINCIPAL */}
                <div className="aspect-[4/5] w-full overflow-hidden relative bg-dark-900">
                  <img
                    src={item.imagen_url}
                    alt={item.titulo}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 filter brightness-95 group-hover:brightness-105"
                    loading="lazy"
                  />

                  {/* OVERLAY GRADIENTE */}
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                  {/* BOTÓN VISTA PREVIA RÁPIDA */}
                  <button
                    onClick={() => setModalImage(item)}
                    className="absolute top-4 right-4 p-2.5 rounded-full bg-dark-950/70 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-gold-500 hover:text-black hover:scale-110"
                    title="Ver imagen completa"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  {/* BADGE DE ESTILO */}
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-dark-900/80 backdrop-blur-md text-gold-400 border border-gold-500/30">
                      {item.estilo_nombre}
                    </span>
                  </div>
                </div>

                {/* DETALLES DE LA OBRA */}
                <div className="p-5 relative z-10 -mt-16">
                  <h3 className="text-lg font-cinzel font-bold text-white group-hover:text-gold-300 transition-colors">
                    {item.titulo}
                  </h3>
                  <p className="text-xs text-zinc-400 line-clamp-2 mt-1">
                    {item.descripcion}
                  </p>

                  <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-zinc-500">Artista</span>
                      <span className="text-xs font-medium text-zinc-200">{item.tatuador_nombre}</span>
                    </div>

                    <button
                      onClick={() => onSelectForQuote(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-gold-400 hover:text-black bg-gold-500/10 hover:bg-gold-500 border border-gold-500/30 hover:border-gold-500 transition-all active:scale-95"
                    >
                      <span>Inspirarme</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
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
            className="max-w-3xl w-full bg-dark-900 rounded-2xl overflow-hidden border border-white/20 shadow-2xl"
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
                <span className="text-xs font-semibold text-gold-400 uppercase">{modalImage.estilo_nombre}</span>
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

