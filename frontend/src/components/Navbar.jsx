import React, { useEffect, useState } from 'react';
import { Sparkles, Search, Menu, X, LockKeyhole } from 'lucide-react';

export const Navbar = ({ activeView, setActiveView, onOpenTracking, onOpenStudio }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 12);

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);
  const navItems = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'portafolio', label: 'Portafolio' },
    { id: 'artistas', label: 'Artistas' },
    { id: 'rastreo', label: 'Rastrear Código' },
    { id: 'preguntas', label: 'Preguntas' },
  ];

  const handleNavClick = (id) => {
    setMobileMenuOpen(false);
    if (id === 'rastreo') {
      onOpenTracking?.();
      return;
    }
    if (id === 'preguntas') {
      setActiveView('inicio');
      requestAnimationFrame(() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }));
      return;
    }
    setActiveView(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openStudio = () => {
    setMobileMenuOpen(false);
    onOpenStudio?.();
  };

  const renderLinks = (mobile = false) => navItems.map((item) => (
    <button
      key={item.id}
      onClick={() => handleNavClick(item.id)}
      className={mobile
        ? `w-full text-left px-4 py-3 rounded-lg text-base font-medium flex items-center ${item.id === 'rastreo' ? 'gap-1.5 whitespace-nowrap' : 'gap-3'} ${activeView === item.id ? 'text-gold-400 bg-white/10 font-bold' : 'text-zinc-300 hover:bg-white/5'}`
        : `px-2.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${item.id === 'rastreo' ? 'inline-flex items-center gap-1.5 whitespace-nowrap' : ''} ${activeView === item.id ? 'text-gold-400 bg-white/5' : 'text-zinc-300 hover:text-white hover:bg-white/5'}`}
    >
      {item.id === 'rastreo' && <Search className="w-3.5 h-3.5 text-zinc-400" />}
      {item.label}
    </button>
  ));

  return (
    <header className={`sticky top-0 z-40 w-full border-b backdrop-blur-md transition-all duration-300 ${scrolled ? 'bg-dark-950/95 border-white/10 shadow-lg shadow-black/20' : 'bg-dark-950/70 border-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-20 flex items-center justify-between gap-4">
        <button onClick={() => handleNavClick('inicio')} className="flex items-center gap-3 shrink-0 text-left group" aria-label="Ir al inicio de Chakana Ink">
          <img src="/img/logot.jpeg" alt="Logotipo de Chakana Ink" className="w-10 h-10 rounded-lg object-cover border border-gold-500/40 shadow-lg shadow-gold-500/20 transition-transform duration-700 group-hover:scale-105 group-hover:rotate-[5deg] group-hover:drop-shadow-[0_0_10px_rgba(212,175,55,0.45)]" />
          <span>
            <span className="block font-cinzel text-lg lg:text-xl font-bold tracking-wider text-white group-hover:text-gold-400 transition-colors">CHAKANA <span className="text-gold-500">INK</span></span>
            <span className="block text-[10px] text-zinc-400 tracking-widest uppercase">Estudio de tatuajes</span>
          </span>
        </button>

        <nav className="hidden xl:flex items-center gap-1">{renderLinks()}</nav>

        <div className="hidden xl:flex items-center gap-2 shrink-0">
          <button onClick={openStudio} className="px-3 py-2 rounded-lg text-xs font-semibold text-zinc-400 hover:text-zinc-200 border border-white/10 hover:border-white/20 transition-colors flex items-center gap-1.5">
            <LockKeyhole className="w-3.5 h-3.5" />Acceso Estudio
          </button>
          <button onClick={() => handleNavClick('cotizar')} className="px-4 py-2.5 rounded-lg text-sm font-bold text-black bg-gradient-to-r from-gold-400 via-amber-500 to-gold-600 hover:brightness-110 shadow-lg shadow-gold-500/20 active:scale-95 transition-all flex items-center gap-2 whitespace-nowrap">
            <Sparkles className="w-4 h-4" /><span>Cotizar Tatuaje</span>
          </button>
        </div>

        <button onClick={() => setMobileMenuOpen((open) => !open)} className="xl:hidden p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5" aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}>
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="xl:hidden px-4 pt-2 pb-5 bg-dark-900 border-b border-white/10 space-y-2">
          {renderLinks(true)}
          <button onClick={openStudio} className="w-full py-3 rounded-lg text-center font-semibold text-zinc-300 bg-white/5 border border-white/10 min-h-[48px]">Acceso Estudio</button>
          <button onClick={() => handleNavClick('cotizar')} className="w-full py-3 rounded-lg text-center font-bold text-black bg-gradient-to-r from-gold-400 to-amber-500 min-h-[48px]">Cotizar Tatuaje</button>
        </div>
      )}
    </header>
  );
};

export default Navbar;
