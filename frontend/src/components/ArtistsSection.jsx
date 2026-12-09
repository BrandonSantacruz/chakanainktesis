import React from 'react';
import { ArrowRight, Instagram, Clock } from 'lucide-react';

export const ArtistsSection = ({ artists = [], portfolio = [], onSelectArtistForQuote, isLoading = false, isStandaloneView = false }) => {
  const safeArtists = Array.isArray(artists) ? artists.filter((artist) => artist && typeof artist === 'object') : [];
  const safePortfolio = Array.isArray(portfolio) ? portfolio : [];

  return (
    <section id="artistas" className={`bg-[#09090B] py-14 sm:py-20 ${isStandaloneView ? 'min-h-[80vh]' : ''}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-9 border-b border-white/10 pb-6 sm:mb-12 sm:flex sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#D4AF37]">Las manos detrás de la tinta</p>
            <h2 className="mt-3 font-cinzel text-3xl font-semibold uppercase tracking-wide text-white sm:text-5xl">Artistas</h2>
          </div>
          <p className="mt-3 max-w-sm text-sm text-zinc-400 sm:text-right">Dos miradas, un mismo oficio: piezas pensadas para acompañarte.</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {[1, 2].map((index) => <div key={index} className="h-[480px] animate-pulse bg-[#111113]" />)}
          </div>
        ) : !safeArtists.length ? (
          <div className="border border-white/10 bg-[#111113] p-8 text-center text-zinc-400">Estamos preparando los perfiles de nuestros artistas.</div>
        ) : (
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-2 lg:gap-5">
            {safeArtists.map((artist) => {
              const artistName = typeof artist.nombre === 'string' ? artist.nombre : 'Artista Chakana Ink';
              const isStev = /stev|steve/i.test(artistName);
              const avatar = artist.avatar || artist.foto_url || (isStev ? '/img/tatuadorstevblack.jpeg' : '/img/adtatuadorjosuink.jpeg');
              const artistWorks = safePortfolio.filter((piece) => (piece.tatuador_id && piece.tatuador_id === artist.id) || (piece.tatuador_nombre || '').toLowerCase().includes(artistName.toLowerCase()));
              const socials = isStev
                ? [
                    { label: 'Instagram @steveblackink', href: 'https://www.instagram.com/steveblackink/' },
                    { label: 'TikTok @steveblackink', href: 'https://www.tiktok.com/@steveblackink' },
                  ]
                : [
                    { label: 'Instagram @chakanaink593', href: 'https://www.instagram.com/chakanaink593/' },
                    { label: 'TikTok @jotastattoo', href: 'https://www.tiktok.com/@jotastattoo' },
                  ];
              const works = artistWorks.slice(0, 2);

              return (
                <article key={artist.id || artistName} className="overflow-hidden border border-white/10 bg-[#111113] transition-colors hover:border-[#D4AF37]/50">
                  <div className="grid grid-cols-[1.1fr_.9fr]">
                    <div className="group relative min-h-[320px] overflow-hidden bg-[#09090B] sm:min-h-[420px]">
                      <img src={avatar} alt={artistName} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/90 via-transparent to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                        <p className="text-[9px] uppercase tracking-[0.24em] text-[#D4AF37]">{artist.especialidad || 'Tatuador de autor'}</p>
                        <h3 className="mt-1 font-cinzel text-xl font-semibold text-white sm:text-3xl">{artistName}</h3>
                        <p className="mt-2 flex items-center gap-1.5 text-[10px] text-zinc-300 sm:text-xs"><Clock className="h-3.5 w-3.5 text-[#D4AF37]" />{artist.experiencia || 'Artista residente'}</p>
                      </div>
                    </div>
                    <div className="grid grid-rows-2 gap-px bg-white/10">
                      {works.map((piece, index) => (
                        <div key={piece.id || piece.portafolio_id || index} className="group relative min-h-[160px] overflow-hidden bg-[#111113] sm:min-h-[210px]">
                          <img src={piece.imagen_url} alt={piece.titulo || `Obra de ${artistName}`} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/80 to-transparent" />
                          <span className="absolute inset-x-0 bottom-0 p-2 text-[9px] text-white sm:p-3 sm:text-xs">{piece.titulo}</span>
                        </div>
                      ))}
                      {works.length === 0 && (
                        <div className="row-span-2 flex items-center justify-center p-4 text-center text-[10px] uppercase tracking-wider text-zinc-500">Obras de {artistName}</div>
                      )}
                    </div>
                  </div>

                  <div className="p-4 sm:p-6">
                    <p className="line-clamp-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">{artist.biografia || 'Diseño y tatuaje de autor en Chakana Ink, Quito.'}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {socials.map((social) => (
                        <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 border border-white/10 px-3 text-[10px] text-zinc-300 transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]">
                          {social.href.includes('instagram') ? <Instagram className="h-3.5 w-3.5" /> : <span className="font-bold">♪</span>}{social.label}
                        </a>
                      ))}
                    </div>
                    <button
                      onClick={() => onSelectArtistForQuote?.(artist)}
                      className="mt-5 inline-flex min-h-12 w-full items-center justify-between border border-[#D4AF37]/70 px-4 text-xs font-semibold uppercase tracking-wider text-[#D4AF37] transition-colors hover:bg-[#D4AF37] hover:text-[#09090B] sm:px-5"
                    >
                      Cotizar con {artistName}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
