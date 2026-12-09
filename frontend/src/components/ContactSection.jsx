import React from 'react';
import { MapPin, Phone, Mail, Clock, MessageCircle, Shield, Award } from 'lucide-react';

export const ContactSection = () => {
  return (
    <section className="py-12 sm:py-16 relative bg-dark-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* INFORMACIÓN DEL ESTUDIO */}
          <div>
            <span className="text-gold-400 text-xs font-semibold uppercase tracking-widest">
              Ubicación & Atención
            </span>
            <h2 className="text-3xl sm:text-5xl font-cinzel font-bold text-white mt-2">
              VISÍTANOS EN NUESTRO ATELIER
            </h2>
            <p className="mt-4 text-zinc-400 text-base leading-relaxed">
              En Quito, Ecuador, diseñamos un espacio íntimo, privado y relajante con luz natural y rigurosos protocolos de bioseguridad.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-4 p-4 rounded-2xl glass-panel border border-white/5">
                <div className="p-3 rounded-xl bg-gold-500/10 text-gold-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Dirección</h4>
                  <p className="text-xs text-zinc-300 mt-0.5">Quito, Ecuador</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl glass-panel border border-white/5">
                <div className="p-3 rounded-xl bg-gold-500/10 text-gold-400">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Horario de Atención</h4>
                  <p className="text-xs text-zinc-300 mt-0.5">Lunes a Sábado: 10:00 AM - 8:00 PM (Previa Cita)</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl glass-panel border border-white/5">
                <div className="p-3 rounded-xl bg-gold-500/10 text-gold-400">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">WhatsApp Oficial del Estudio</h4>
                  <p className="text-xs text-zinc-300 mt-0.5">+593 995776438</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl glass-panel border border-white/5">
                <div className="p-3 rounded-xl bg-gold-500/10 text-gold-400">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Correo Electrónico</h4>
                  <p className="text-xs text-zinc-300 mt-0.5">contacto@chakanaink.com</p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="https://wa.me/593995776438?text=Hola%20Chakana%20Ink,%20deseo%20informaci%C3%B3n%20sobre%20un%20tatuaje"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-lg shadow-emerald-600/20 active:scale-95"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Hablar por WhatsApp (+593 995776438)</span>
              </a>

              <a
                href="https://www.instagram.com/chakanaink593/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-bold text-sm bg-dark-850 hover:bg-dark-800 border border-white/10 hover:border-gold-500/40 text-gold-400 hover:text-white transition-all shadow-lg active:scale-95"
              >
                <span>Instagram @chakanaink593</span>
              </a>
              <a href="https://www.instagram.com/steveblackink/" target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center gap-2 px-4 py-3 rounded-xl text-sm border border-white/10 text-zinc-300 hover:text-gold-300 hover:border-gold-500/40 transition-colors">Instagram @steveblackink</a>
              <a href="https://www.tiktok.com/@jotastattoo" target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center gap-2 px-4 py-3 rounded-xl text-sm border border-white/10 text-zinc-300 hover:text-white hover:border-gold-500/40 transition-colors">TikTok @jotastattoo</a>
              <a href="https://www.tiktok.com/@steveblackink" target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center gap-2 px-4 py-3 rounded-xl text-sm border border-white/10 text-zinc-300 hover:text-white hover:border-gold-500/40 transition-colors">TikTok @steveblackink</a>
            </div>
          </div>

          {/* MAPA O VISUAL DEL ESTUDIO */}
          <div className="relative rounded-3xl overflow-hidden glass-panel border border-white/10 p-2 shadow-2xl">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-dark-900">
              <img
                src="https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?auto=format&fit=crop&w=1000&q=80"
                alt="Chakana Ink Estudio"
                className="w-full h-full object-cover filter brightness-75 hover:brightness-90 transition-all duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/40 to-transparent" />
              
              <div className="absolute bottom-6 left-6 right-6 p-6 rounded-2xl bg-dark-950/80 backdrop-blur-md border border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Estudio Abierto & Operativo</span>
                </div>
                <h5 className="font-cinzel text-lg font-bold text-white mt-1">Chakana Ink Tattoo Studio & Atelier</h5>
                <p className="text-xs text-zinc-400 mt-1">Quito, Ecuador. Tu lugar seguro para crear arte corporal.</p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

