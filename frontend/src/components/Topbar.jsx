import React from 'react';
import { Instagram, MapPin } from 'lucide-react';

export const Topbar = () => {
  return (
    <aside
      aria-label="Información del estudio"
      className="w-full bg-dark-950/95 border-b border-white/5 h-8 max-h-[32px] flex items-center text-[11px] text-zinc-400 z-50 select-none"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">
        
        {/* Ubicación / Estudio */}
        <div className="flex items-center gap-2 truncate">
          <MapPin className="w-3 h-3 text-gold-400 shrink-0" />
          <span className="truncate">
            <strong className="text-zinc-200 font-semibold">Chakana Ink</strong> • Quito, Ecuador
          </span>
          <span className="hidden md:inline text-zinc-600">|</span>
          <span className="hidden md:inline text-gold-400/90 font-medium">
            Atelier de Tatuajes de Autor & Bioseguridad Grado Médico
          </span>
        </div>

        {/* Enlaces a Redes Sociales Oficiales */}
        <div className="flex items-center gap-4 shrink-0">
          <a
            href="https://www.instagram.com/chakanaink593/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-gold-400 transition-colors"
            title="Instagram Oficial @chakanaink593"
          >
            <Instagram className="w-3.5 h-3.5 text-gold-400" />
            <span className="hidden sm:inline font-medium">@chakanaink593</span>
          </a>

          <a
            href="https://www.tiktok.com/@jotastattoo"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-white transition-colors"
            title="TikTok Josué Ink @jotastattoo"
          >
            <span className="font-bold text-[10px] tracking-tight bg-white/5 px-1.5 py-0.5 rounded text-zinc-300 hover:text-white">TikTok</span>
            <span className="hidden lg:inline text-zinc-500">@jotastattoo</span>
          </a>

          <a
            href="https://www.tiktok.com/@steveblackink"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1 hover:text-white transition-colors"
            title="TikTok Stev Black @steveblackink"
          >
            <span className="font-bold text-[10px] tracking-tight bg-white/5 px-1.5 py-0.5 rounded text-zinc-300 hover:text-white">TikTok</span>
            <span className="hidden lg:inline text-zinc-500">@steveblackink</span>
          </a>
        </div>

      </div>
    </aside>
  );
};

export default Topbar;

