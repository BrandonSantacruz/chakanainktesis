import React from 'react';
const SocialIcon = ({ type, className = 'w-4 h-4' }) => {
  const paths = {
    instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="18" cy="6" r=".8" fill="currentColor" stroke="none" /></>,
    tiktok: <path d="M14 3v11.1a4.1 4.1 0 1 1-3.2-4V13a1.2 1.2 0 1 0 1.2 1.2V3h2.2c.4 2.1 1.7 3.4 3.8 3.8v2.3A7.7 7.7 0 0 1 14 7.2" />,
    whatsapp: <><path d="M20.2 11.8a8.2 8.2 0 0 1-12.1 7.1L4 20l1.2-4A8.2 8.2 0 1 1 20.2 11.8Z" /><path d="M9 8.3c.2-.4.5-.4.8-.4h.4c.2 0 .3.1.4.4l.7 1.6c.1.3.1.5-.1.7l-.5.6c-.2.2-.2.4 0 .7.5.8 1.1 1.4 1.9 1.8.3.2.5.1.7-.1l.7-.8c.2-.2.4-.2.7-.1l1.5.7c.3.1.4.3.4.5 0 .4-.2 1.2-.7 1.6-.5.5-1.2.8-2 .7-1.1-.1-2.4-.7-3.7-1.8-1.1-.9-1.9-2.1-2.2-3.2-.3-1 .1-2 .5-2.6Z" /></>
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>{paths[type]}</svg>;
};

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
              Estudio de tatuajes de autor en Quito, Ecuador. Arte con raíz andina, cuidado y atención personalizada para expresar lo que llevas dentro.
            </p>
            <div className="mt-4 flex items-center gap-3">
              <span className="text-xs text-zinc-500">Quito, Ecuador</span>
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
                  Asesoría personalizada para tu tatuaje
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
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">CONTACTO OFICIAL</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://wa.me/593995776438"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:text-emerald-300 transition-colors font-medium flex items-center gap-1.5"
                >
                  <SocialIcon type="whatsapp" className="w-4 h-4" />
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
                  <SocialIcon type="instagram" className="w-3.5 h-3.5 text-gold-400" />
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
                  <span className="inline-flex items-center gap-1.5"><SocialIcon type="tiktok" className="w-3.5 h-3.5" />Josué Ink • TikTok @jotastattoo</span>
                </a>
                <a
                  href="https://www.tiktok.com/@steveblackink"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors block text-[11px] text-zinc-300 mt-1"
                >
                  <span className="inline-flex items-center gap-1.5"><SocialIcon type="tiktok" className="w-3.5 h-3.5" />Stev Black • TikTok @steveblackink</span>
                </a>
                <a
                  href="https://www.instagram.com/steveblackink/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold-400 transition-colors block text-[11px] text-zinc-400 mt-0.5"
                >
                  <span className="inline-flex items-center gap-1.5"><SocialIcon type="instagram" className="w-3.5 h-3.5" />Stev Black • IG @steveblackink</span>
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* COPYRIGHT */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-4">
          <p>© {new Date().getFullYear()} Estudio Chakana Ink. Todos los derechos reservados.</p>
          <div className="flex items-center gap-2 text-zinc-400">
            <span>Arte de autor & bioseguridad certificada</span>
          </div>
        </div>

      </div>
    </footer>
  );
};

