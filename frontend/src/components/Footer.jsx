import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SocialIcon } from './SocialIcon.jsx';

const studioLinks = [
  { name: 'WhatsApp', handle: '+593 995776438', href: 'https://wa.me/593995776438', icon: 'whatsapp' },
  { name: 'Instagram', handle: '@chakanaink593', href: 'https://www.instagram.com/chakanaink593/', icon: 'instagram' },
  { name: 'Instagram', handle: '@steveblackink', href: 'https://www.instagram.com/steveblackink/', icon: 'instagram' },
  { name: 'TikTok', handle: '@jotastattoo', href: 'https://www.tiktok.com/@jotastattoo', icon: 'tiktok' },
  { name: 'TikTok', handle: '@steveblackink', href: 'https://www.tiktok.com/@steveblackink', icon: 'tiktok' },
];

export const Footer = ({ onGoToQuote, onGoToTracking }) => (
  <footer className="border-t border-white/10 bg-[#09090B] py-8 text-zinc-400 sm:py-10">
    <div className="mx-auto flex max-w-7xl flex-col gap-7 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
      <div className="flex items-center gap-4">
        <img src="/img/logot.jpeg" alt="Chakana Ink" className="h-12 w-12 object-contain" />
        <div>
          <p className="font-cinzel text-sm font-semibold tracking-[0.2em] text-white">CHAKANA INK</p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">Quito, Ecuador</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {studioLinks.map((link) => (
          <a
            key={`${link.name}-${link.handle}`}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${link.name} ${link.handle}`}
            className="inline-flex min-h-11 items-center gap-2 border border-white/10 bg-[#111113] px-3 text-[10px] text-zinc-300 transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] sm:text-xs"
          >
            <SocialIcon type={link.icon} className="h-4 w-4" />
            <span>{link.handle}</span>
            <ArrowUpRight className="h-3 w-3 text-zinc-600" />
          </a>
        ))}
      </div>

      <div className="flex items-center gap-5 border-t border-white/10 pt-5 text-[10px] uppercase tracking-wider lg:border-0 lg:pt-0">
        <button onClick={onGoToQuote} className="transition-colors hover:text-[#D4AF37]">Cotizar</button>
        <button onClick={onGoToTracking} className="transition-colors hover:text-[#D4AF37]">Rastrear cita</button>
      </div>
    </div>
    <p className="mx-auto mt-6 max-w-7xl px-4 text-[10px] text-zinc-600 sm:px-6 lg:px-8">© {new Date().getFullYear()} Chakana Ink</p>
  </footer>
);
