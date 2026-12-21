import React, { useEffect, useRef, useState } from 'react';
import { SocialIcon } from './SocialIcon.jsx';

const networks = [
  { id: 'instagram', name: 'Instagram', accounts: [
    ['Estudio · @chakanaink593', 'https://www.instagram.com/chakanaink593/'],
    ['Stev · @steveblackink', 'https://www.instagram.com/steveblackink/'],
  ] },
  { id: 'tiktok', name: 'TikTok', accounts: [
    ['Josué · @jotastattoo', 'https://www.tiktok.com/@jotastattoo'],
    ['Stev · @steveblackink', 'https://www.tiktok.com/@steveblackink'],
  ] },
];

export function FloatingWhatsApp() {
  const [open, setOpen] = useState(null);
  const [pinned, setPinned] = useState(null);
  const dockRef = useRef(null);
  useEffect(() => {
    const dismiss = (event) => {
      if (event.type === 'keydown' ? event.key === 'Escape' : !dockRef.current?.contains(event.target)) { setOpen(null); setPinned(null); }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', dismiss);
    };
  }, []);

  return (
    <div ref={dockRef} className="fixed bottom-24 right-4 z-40 flex flex-col items-center gap-3 sm:bottom-24 sm:right-6">
      {networks.map((network) => (
        <div key={network.id} className="relative" onPointerEnter={(event) => { if (event.pointerType === 'mouse') setOpen(network.id); }} onPointerLeave={(event) => { if (event.pointerType === 'mouse' && pinned !== network.id) setOpen((current) => current === network.id ? null : current); }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) { setOpen(null); setPinned(null); } }}>
          <button type="button" aria-label={network.name} aria-expanded={open === network.id} onClick={() => { const next = pinned === network.id ? null : network.id; setPinned(next); setOpen(next); }} className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37]/35 bg-[#111113] text-[#D4AF37] shadow-lg shadow-black/30 transition-colors hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#09090B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4AF37]">
            <SocialIcon type={network.id} className="h-5 w-5" />
          </button>
          {open === network.id && (
            <div className="absolute right-full top-1/2 w-56 -translate-y-1/2 pr-3">
              <div className="rounded-xl border border-[#D4AF37]/45 bg-[#111113] p-2 shadow-xl shadow-black/40">
                <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#D4AF37]">{network.name}</p>
                {network.accounts.map(([label, href]) => <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="block rounded-lg px-2 py-2 text-xs text-white hover:bg-white/10 focus-visible:bg-white/10">{label}</a>)}
              </div>
            </div>
          )}
        </div>
      ))}
      <a href="https://wa.me/593995776438?text=Hola%2C%20me%20gustar%C3%ADa%20cotizar%20mi%20tatuaje" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Oficial · +593 995776438" className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-black/40 transition-transform hover:scale-105">
        <SocialIcon type="whatsapp" className="h-6 w-6" />
      </a>
    </div>
  );
}
