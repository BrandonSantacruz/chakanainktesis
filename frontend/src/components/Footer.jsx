import React from 'react';
import { Instagram, Facebook, ShieldCheck } from 'lucide-react';

export const Footer = ({ onGoToQuote, onGoToTracking }) => {
  return (
    <footer className="bg-dark-950 border-t border-white/10 pt-16 pb-12 text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/5">
          
          {/* COLUMNA 1: LOGO Y BIO */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <img 
                src="/img/logot.jpeg" 
                alt="Chakana Ink Logo" 
                className="w-9 h-9 rounded-lg object-cover border border-gold-500/40 shadow-md"
              />
              <span className="font-cinzel text-xl font-bold tracking-wider text-white">
                CHAKANA <span className="text-gold-500">INK</span>
              </span>
            </div>
            <p className="mt-4 text-xs sm:text-sm text-zinc-400 max-w-sm leading-relaxed">
              Estudio boutique de tatuajes de autor en Cusco. Fusión de cosmovisión andina, rigor aséptico de grado médico y tecnología de visión artificial al servicio de tu expresión corporal.
            </p>
            <div className="mt-4 flex items-center gap-3">
              <span className="text-xs text-zinc-500">Calle Triunfo 387, San Blas, Cusco - Perú</span>
            </div>
          </div>

          {/* COLUMNA 2: ACCESOS RÁPIDOS */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">Navegación</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#portafolio" className="hover:text-gold-400 transition-colors">Portafolio de Obras</a>
              </li>
              <li>
                <a href="#artistas" className="hover:text-gold-400 transition-colors">Nuestros Tatuadores</a>
              </li>
              <li>
                <button onClick={onGoToQuote} className="hover:text-gold-400 transition-colors text-left">
                  Cotizador Inteligente con IA
                </button>
              </li>
              <li>
                <button onClick={onGoToTracking} className="hover:text-gold-400 transition-colors text-left">
                  Consultar Código de Solicitud
                </button>
              </li>
              <li>
                <a href="#faq" className="hover:text-gold-400 transition-colors">Preguntas Frecuentes</a>
              </li>
            </ul>
          </div>

          {/* COLUMNA 3: ESTILOS */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">Especialidades</h4>
            <ul className="space-y-2 text-xs">
              <li><span className="text-zinc-300">Neotradicional Andino</span></li>
              <li><span className="text-zinc-300">Blackwork & Dotwork</span></li>
              <li><span className="text-zinc-300">Realismo en Sombras</span></li>
              <li><span className="text-zinc-300">Fine Line & Botánica</span></li>
            </ul>
          </div>

          {/* COLUMNA 4: REDES OFICIALES */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">Contacto Oficial</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://wa.me/593995776438"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:text-emerald-300 transition-colors font-medium flex items-center gap-1.5"
                >
                  <span>WhatsApp: +593 995776438</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/chakanaink593/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold-400 transition-colors flex items-center gap-1.5"
                >
                  <Instagram className="w-3.5 h-3.5 text-gold-400" />
                  <span>@chakanaink593 (Estudio)</span>
                </a>
              </li>
              <li className="pt-2 border-t border-white/5">
                <span className="block text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Tatuadores Oficiales</span>
                <a
                  href="https://www.tiktok.com/@jotastattoo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors block text-[11px] text-zinc-300"
                >
                  Josué Ink • TikTok @jotastattoo
                </a>
                <a
                  href="https://www.tiktok.com/@steveblackink"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors block text-[11px] text-zinc-300 mt-1"
                >
                  Stev Black • TikTok @steveblackink
                </a>
                <a
                  href="https://www.instagram.com/steveblackink/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold-400 transition-colors block text-[11px] text-zinc-400 mt-0.5"
                >
                  Stev Black • IG @steveblackink
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* COPYRIGHT */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-4">
          <p>© {new Date().getFullYear()} Chakana Ink Tattoo Studio. Todos los derechos reservados.</p>
          <div className="flex items-center gap-2 text-zinc-400">
            <span>Arte de autor & bioseguridad certificada</span>
          </div>
        </div>

      </div>
    </footer>
  );
};

