import React, { useState } from 'react';

export function IntroSplash({ onEnter }) {
  const [leaving, setLeaving] = useState(false);

  const enter = () => {
    if (leaving) return;
    setLeaving(true);
    try { sessionStorage.setItem('chakana_intro_seen', 'true'); } catch { /* La navegación sigue funcionando si el almacenamiento está bloqueado. */ }
    window.setTimeout(onEnter, 600);
  };

  return <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-neutral-950 px-6 transition-opacity duration-[600ms] ${leaving ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
    <div className={`absolute h-64 w-64 rounded-full bg-amber-500/10 blur-3xl transition-transform duration-[600ms] ${leaving ? 'scale-150' : 'scale-100 animate-pulse'}`} />
    <button type="button" onClick={enter} aria-label="Entrar a Chakana Ink" className={`relative flex flex-col items-center gap-6 text-center transition-transform duration-[600ms] ${leaving ? 'scale-125' : 'scale-100'}`}>
      <span className="rounded-3xl border border-amber-500/50 p-3 shadow-2xl shadow-amber-500/20">
        <img src="/img/logochakanaink.jpeg" alt="Emblema de Chakana Ink" className="h-36 w-36 rounded-2xl object-cover sm:h-44 sm:w-44" />
      </span>
      <span className="text-sm font-semibold tracking-wide text-amber-300">Toca el emblema para entrar</span>
    </button>
  </div>;
}
