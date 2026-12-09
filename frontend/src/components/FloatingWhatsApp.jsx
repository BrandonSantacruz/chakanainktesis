import React from 'react';
import { MessageCircle } from 'lucide-react';

export function FloatingWhatsApp() {
  return <a href="https://wa.me/593995776438?text=Hola%2C%20me%20gustar%C3%ADa%20cotizar%20mi%20tatuaje" target="_blank" rel="noopener noreferrer" aria-label="Escríbenos por WhatsApp al +593 995776438" className="fixed bottom-20 right-6 z-50 inline-flex items-center gap-2 rounded-full border border-amber-500/60 bg-neutral-900/95 px-4 py-3 text-sm font-bold text-amber-400 shadow-lg shadow-amber-500/10 transition-colors hover:bg-amber-500 hover:text-neutral-950"><MessageCircle className="h-5 w-5" /><span>WhatsApp · +593 995776438</span></a>;
}
