import React from 'react';
import { SocialIcon } from './SocialIcon.jsx';

export function FloatingWhatsApp() {
  const links = [
    { label: 'Instagram · @chakanaink593', href: 'https://www.instagram.com/chakanaink593/', icon: 'instagram' },
    { label: 'Instagram · @steveblackink', href: 'https://www.instagram.com/steveblackink/', icon: 'instagram' },
    { label: 'TikTok · @jotastattoo', href: 'https://www.tiktok.com/@jotastattoo', icon: 'tiktok' },
    { label: 'TikTok · @steveblackink', href: 'https://www.tiktok.com/@steveblackink', icon: 'tiktok' },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-center gap-3">
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={link.label}
          className="group relative flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37]/35 bg-[#111113] text-[#D4AF37] shadow-lg shadow-black/30 transition-all hover:scale-105 hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#09090B]"
        >
          <SocialIcon type={link.icon} className="h-5 w-5" />
          <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap border border-white/10 bg-[#111113] px-3 py-2 text-[10px] text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            {link.label}
          </span>
        </a>
      ))}
      <a
        href="https://wa.me/593995776438?text=Hola%2C%20me%20gustar%C3%ADa%20cotizar%20mi%20tatuaje"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Oficial · +593 995776438"
        className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-black/40 transition-transform hover:scale-105"
      >
        <SocialIcon type="whatsapp" className="h-6 w-6" />
        <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap border border-white/10 bg-[#111113] px-3 py-2 text-[10px] text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          WhatsApp Oficial · +593 995776438
        </span>
      </a>
    </div>
  );
}
