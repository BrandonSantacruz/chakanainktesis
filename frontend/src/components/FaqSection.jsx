import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { INITIAL_FAQS } from '../data/initialData.js';

export const FaqSection = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (i) => {
    setOpenIndex(openIndex === i ? null : i);
  };

  return (
    <section id="faq" className="py-12 sm:py-16 relative bg-dark-900/40 border-t border-white/5">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 text-gold-400 text-xs font-semibold uppercase tracking-widest mb-2">
            <HelpCircle className="w-4 h-4" />
            <span>Dudas Frecuentes</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-cinzel font-bold text-white">
            PREGUNTAS FRECUENTES
          </h2>
          <p className="mt-3 text-zinc-400 text-sm">
            Todo lo que necesitas saber sobre nuestro proceso de cotización, citas y cuidados del tatuaje.
          </p>
        </div>

        <div className="space-y-4">
          {INITIAL_FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl glass-panel border border-white/10 overflow-hidden transition-colors"
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 focus:outline-none"
                >
                  <span className="text-base sm:text-lg font-medium text-white">
                    {faq.pregunta}
                  </span>
                  <div className={`p-2 rounded-full bg-white/5 text-gold-400 transition-transform duration-300 ${isOpen ? 'rotate-180 bg-gold-500/20' : ''}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-1 text-sm text-zinc-300 leading-relaxed border-t border-white/5">
                    {faq.respuesta}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

