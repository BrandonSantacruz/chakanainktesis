import React, { useState } from 'react';

export function IntroSplash({ onEnter }) {
  const [leaving, setLeaving] = useState(false);

  const enter = () => {
    if (leaving) return;
    setLeaving(true);
    try { sessionStorage.setItem('chakana_intro_seen', 'true'); } catch { /* La navegación sigue funcionando si el almacenamiento está bloqueado. */ }
    window.setTimeout(onEnter, 600);
  };

  return <div className={`fixed inset-0 z-[100] flex h-[100dvh] min-h-screen w-screen flex-col items-center justify-center overflow-hidden bg-[#09090B] px-6 transition-opacity duration-[600ms] ${leaving ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
    <div className={`absolute h-72 w-72 rounded-full bg-[#D4AF37]/10 blur-3xl transition-all duration-[600ms] sm:h-[30rem] sm:w-[30rem] ${leaving ? 'scale-75 opacity-0' : 'scale-100 opacity-100'}`} />
    <button type="button" onClick={enter} aria-label="Entrar a Chakana Ink" className={`relative flex flex-col items-center gap-6 text-center transition-all duration-[600ms] ${leaving ? 'scale-75 opacity-0' : 'scale-100 opacity-100'}`}>
      <span className="chakana-slow-breathe rounded-full p-3 transition-all duration-500 hover:shadow-[0_0_70px_rgba(212,175,55,0.22)]">
        <img src="/img/logochakanaink.jpeg" alt="Emblema de Chakana Ink" className="h-48 w-48 object-contain sm:h-56 sm:w-56 lg:h-64 lg:w-64" />
      </span>
      <span className="max-w-lg font-cinzel text-sm leading-relaxed text-white sm:text-lg">
        <strong className="text-[#D4AF37]">CHAKANA INK — </strong>El puente andino entre lo ancestral y la piel. Tinta de autor.
      </span>
      <span className="mt-2 text-[10px] font-medium uppercase tracking-[0.28em] text-[#D4AF37] sm:text-xs">Toca el emblema para entrar</span>
    </button>
  </div>;
}
