import React, { useState } from 'react';
import { Sparkles, Search, Menu, X, Instagram } from 'lucide-react';

export const Navbar = ({ activeView, setActiveView, onOpenTracking }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'portafolio', label: 'Portafolio' },
    { id: 'artistas', label: 'Artistas' },
    { id: 'rastreo', label: 'Rastrear Solicitud' },
    { id: 'faq', label: 'Preguntas' },
  ];

  const handleNavClick = (id) => {
    setActiveView(id);
    setMobileMenuOpen(false);

    if (id === 'faq') {
      const el = document.getElementById('faq');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-dark-950/80 border-b border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* LOGO */}
        <div 
          onClick={() => handleNavClick('inicio')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          {/* Logo Oficial Chakana Ink */}
          <img 
            src="/img/logot.jpeg" 
            alt="Chakana Ink Logo" 
            className="w-10 h-10 rounded-lg object-cover border border-gold-500/40 shadow-lg shadow-gold-500/20 group-hover:scale-105 transition-transform"
          />
          <div>
            <span className="font-cinzel text-xl font-bold tracking-wider text-white group-hover:text-gold-400 transition-colors">
              CHAKANA <span className="text-gold-500">INK</span>
            </span>
            <span className="block text-[10px] text-zinc-400 tracking-widest uppercase">Estudio & Atelier</span>
          </div>
        </div>

        {/* NAVEGACIÓN DESKTOP */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                activeView === item.id
                  ? 'text-gold-400 bg-white/5 border border-gold-500/30'
                  : 'text-zinc-300 hover:text-white hover:bg-white/5'
              } ${item.highlight ? 'text-amber-400 font-semibold' : ''}`}
            >
              {item.highlight && <Sparkles className="w-3.5 h-3.5 text-gold-400 animate-pulse" />}
              {item.id === 'rastreo' && <Search className="w-3.5 h-3.5 text-zinc-400" />}
              {item.label}
            </button>
          ))}
        </nav>

        {/* BOTÓN CTA PRINCIPAL Y SELECTOR DE PANELES */}
        <div className="hidden sm:flex items-center gap-3">
          {/* Acceso directo Instagram oficial */}
          <a
            href="https://www.instagram.com/chakanaink593/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram Chakana Ink"
            className="p-2 rounded-lg text-zinc-400 hover:text-gold-400 hover:bg-white/5 transition-all"
            title="@chakanaink593"
          >
            <Instagram className="w-5 h-5" />
          </a>

          {/* Selector de Paneles Internos */}
          <div className="flex items-center bg-dark-900 border border-white/10 rounded-xl p-1 text-xs">
            <button
              onClick={() => handleNavClick('tatuador')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                activeView === 'tatuador'
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Tatuador
            </button>
            <button
              onClick={() => handleNavClick('admin')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                activeView === 'admin'
                  ? 'bg-gold-500 text-black shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Admin
            </button>
          </div>

          <button
            onClick={() => handleNavClick('cotizar')}
            className="px-5 py-2.5 rounded-lg text-sm font-bold text-black bg-gradient-to-r from-gold-400 via-amber-500 to-gold-600 hover:brightness-110 shadow-lg shadow-gold-500/20 active:scale-95 transition-all flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Cotizar mi Tatuaje</span>
          </button>
        </div>

        {/* BOTÓN MÓVIL HAMBURGUESA */}
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* MENÚ MÓVIL DESPLEGABLE */}
      {mobileMenuOpen && (
        <div className="md:hidden px-4 pt-2 pb-6 bg-dark-900 border-b border-white/10 space-y-2 animate-fadeIn">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full text-left px-4 py-3 rounded-lg text-base font-medium flex items-center gap-3 ${
                activeView === item.id
                  ? 'text-gold-400 bg-white/10 font-bold'
                  : 'text-zinc-300 hover:bg-white/5'
              }`}
            >
              {item.highlight && <Sparkles className="w-4 h-4 text-gold-400" />}
              {item.id === 'rastreo' && <Search className="w-4 h-4 text-zinc-400" />}
              {item.label}
            </button>
          ))}
          <div className="pt-2 flex flex-col gap-2">
            <a
              href="https://www.instagram.com/chakanaink593/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-lg text-center text-sm font-medium text-zinc-300 flex items-center justify-center gap-2 hover:bg-white/5 transition-colors"
            >
              <Instagram className="w-4 h-4 text-gold-400" />
              @chakanaink593 (Instagram oficial)
            </a>
            <button
              onClick={() => handleNavClick('cotizar')}
              className="w-full py-3 rounded-lg text-center font-bold text-black bg-gradient-to-r from-gold-400 to-amber-500 shadow-md min-h-[48px]"
            >
              Cotizar mi Tatuaje
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

