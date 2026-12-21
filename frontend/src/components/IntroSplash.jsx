import React, { useState } from 'react';

export function IntroSplash({ onEnter }) {
  const [leaving, setLeaving] = useState(false);

  const enter = () => {
    if (leaving) return;
    try { sessionStorage.setItem('chakana_entered', 'true'); } catch { /* El acceso funciona sin almacenamiento. */ }
    setLeaving(true);
    window.setTimeout(onEnter, 750);
  };

  return <div className={`fixed inset-0 z-[100] flex h-screen min-h-screen w-screen flex-col items-center justify-center overflow-hidden bg-[#09090B] px-6 transition-all duration-700 ${leaving ? 'pointer-events-none scale-[1.04] opacity-0' : 'scale-100 opacity-100'}`}>
    <div className={`absolute h-72 w-72 rounded-full bg-[#D4AF37]/10 blur-3xl transition-all duration-700 sm:h-[34rem] sm:w-[34rem] ${leaving ? 'scale-125 opacity-0' : 'scale-100 opacity-100'}`} />
    <div className="relative flex flex-col items-center text-center">
      <button type="button" onClick={enter} aria-label="Toca el emblema para entrar al estudio" className={`chakana-slow-breathe chakana-halo relative grid h-56 w-56 place-items-center rounded-full transition-all duration-700 hover:scale-105 active:scale-95 sm:h-64 sm:w-64 lg:h-72 lg:w-72 ${leaving ? 'scale-125 opacity-0' : 'scale-100 opacity-100'}`}>
        <span className="absolute inset-3 rounded-full bg-[#D4AF37]/[0.06] blur-2xl transition-all duration-500 hover:bg-[#D4AF37]/[0.16]" />
        <img src="/img/logochakanaink.jpeg" alt="Emblema de Chakana Ink" className="relative h-56 w-56 object-contain sm:h-64 sm:w-64 lg:h-72 lg:w-72" />
      </button>
      <p className="mt-9 font-cinzel text-sm font-semibold tracking-[0.22em] text-[#D4AF37] sm:text-base">CHAKANA INK</p>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-300 sm:text-base">El puente andino entre lo ancestral y la piel</p>
      <p className="mt-5 chakana-prompt text-[10px] font-medium uppercase tracking-[0.28em] text-[#D4AF37] sm:text-xs">Toca el emblema para entrar</p>
      <button type="button" onClick={enter} disabled={leaving} className="mt-5 min-h-11 rounded-full border border-[#D4AF37]/50 px-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37] transition-colors hover:bg-[#D4AF37] hover:text-[#09090B] disabled:pointer-events-none">
        Entrar al Estudio
      </button>
    </div>
  </div>;
}
