import React from 'react';
import { Award, Clock, Sparkles, Instagram, ArrowRight } from 'lucide-react';

export const ArtistsSection = ({ artists = [], onSelectArtistForQuote, isLoading = false, isStandaloneView = false }) => {
  return (
    <section id="artistas" className={`py-20 relative bg-dark-900/60 border-y border-white/5 ${isStandaloneView ? 'min-h-[80vh]' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ENCABEZADO */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-gold-400 text-xs font-semibold uppercase tracking-widest">
            Maestros del Tatuaje
          </span>
          <h2 className="text-3xl sm:text-5xl font-cinzel font-bold text-white mt-2">
            NUESTROS ARTISTAS
          </h2>
          <p className="mt-4 text-zinc-400 text-base">
            Cada creador en Chakana Ink posee un lenguaje visual distintivo y estándares rigurosos de técnica e higiene.
          </p>
          {isLoading && (
            <p className="text-xs text-gold-400 mt-2 animate-pulse">Cargando perfiles oficiales de artistas...</p>
          )}
        </div>

        {/* TARJETAS DE TATUADORES */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 max-w-5xl mx-auto animate-pulse">
            {[1, 2].map((i) => (
              <div key={i} className="rounded-3xl glass-panel border border-white/10 p-6 flex flex-col sm:flex-row gap-6">
                <div className="sm:w-2/5 h-56 rounded-2xl bg-dark-850" />
                <div className="sm:w-3/5 space-y-4">
                  <div className="h-6 bg-dark-800 rounded w-1/2" />
                  <div className="h-4 bg-dark-800 rounded w-3/4" />
                  <div className="h-16 bg-dark-800 rounded w-full" />
                  <div className="h-10 bg-dark-800 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : artists.length === 0 ? (
          <div className="text-center py-16 bg-dark-900/40 rounded-3xl border border-white/10 max-w-xl mx-auto p-8">
            <h3 className="text-lg font-cinzel font-bold text-white">Artistas en actualización</h3>
            <p className="text-xs text-zinc-400 mt-2">Sincronizando perfiles y estilos desde la base de datos.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 max-w-5xl mx-auto">
            {artists.map((artist) => (
              <div
                key={artist.id}
                className="rounded-3xl glass-panel border border-white/10 hover:border-gold-500/30 overflow-hidden transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className="flex flex-col sm:flex-row">
                  {/* FOTO DEL TATUADOR */}
                  <div className="sm:w-2/5 relative h-64 sm:h-auto overflow-hidden bg-dark-950">
                    <img
                      src={artist.avatar}
                      alt={artist.nombre}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 filter brightness-90 group-hover:brightness-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-dark-950 via-transparent to-transparent opacity-80" />
                  </div>

                  {/* INFO DEL TATUADOR */}
                  <div className="sm:w-3/5 p-6 sm:p-8 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-400 text-xs font-bold">
                          <Sparkles className="w-3 h-3" />
                          <span>{artist.especialidad}</span>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wider">
                          {artist.rol || (artist.nombre.includes('Stev') ? 'Tatuador & Administrador' : 'Tatuador')}
                        </span>
                      </div>

                      <h3 className="text-2xl font-cinzel font-bold text-white group-hover:text-gold-300 transition-colors">
                        {artist.nombre}
                      </h3>

                      <div className="flex items-center gap-4 text-xs text-zinc-400 mt-2 mb-4">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-gold-500" />
                          {artist.experiencia} de trayectoria
                        </span>
                      </div>

                      <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed font-light">
                        {artist.biografia}
                      </p>

                      {/* ESTILOS MANEJADOS */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {artist.estilos_manejados.map((st, i) => (
                          <span key={i} className="px-2.5 py-0.5 rounded-md text-[11px] bg-white/5 border border-white/10 text-zinc-300">
                            {st}
                          </span>
                        ))}
                      </div>

                      {/* REDES SOCIALES OFICIALES */}
                      <div className="mt-4 pt-3 border-t border-white/5 flex items-center gap-3">
                        {artist.tiktok_url && (
                          <a
                            href={artist.tiktok_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded-lg border border-white/10"
                          >
                            <span className="font-bold">TikTok</span>
                          </a>
                        )}
                        {artist.instagram_url && (
                          <a
                            href={artist.instagram_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-gold-300 transition-colors bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded-lg border border-white/10"
                          >
                            <Instagram className="w-3.5 h-3.5 text-gold-400" />
                            <span>Instagram</span>
                          </a>
                        )}
                      </div>
                    </div>

                    {/* BOTÓN DE ACCIÓN */}
                    <div className="mt-6 pt-4 border-t border-white/10">
                      <button
                        onClick={() => onSelectArtistForQuote(artist)}
                        className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-black bg-gradient-to-r from-gold-400 to-amber-500 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-md shadow-gold-500/10"
                      >
                        <span>Cotizar con {artist.nombre.split(' ')[0]}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
};
