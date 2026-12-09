import React from 'react';
import { SocialIcon } from './SocialIcon.jsx';

export function FloatingWhatsApp() {
  return <a href="https://wa.me/593995776438?text=Hola%2C%20me%20gustar%C3%ADa%20cotizar%20mi%20tatuaje" target="_blank" rel="noopener noreferrer" aria-label="Escríbenos por WhatsApp al +593 995776438" className="fixed bottom-20 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-[#D4AF37]/70 bg-[#111113] text-[#D4AF37] shadow-lg shadow-black/40 transition-colors hover:bg-[#D4AF37] hover:text-[#09090B]"><SocialIcon type="whatsapp" className="h-6 w-6" /></a>;
}
