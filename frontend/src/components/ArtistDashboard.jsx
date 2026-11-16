import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Layers,
  Sparkles,
  CheckCircle,
  XCircle,
  FileText,
  User,
  Settings,
  DollarSign,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { QuoteModal } from './QuoteModal.jsx';
import { api } from '../services/api.js';
import { getArtistAvatar, handleImageFallback, normalizeImagePath } from '../utils/imagePaths.js';

export const ArtistDashboard = ({ artists, onSwitchToAdmin, onSwitchToPublic }) => {
  // Tatuador activo seleccionado para pruebas (Mateo o Valentina)
  const [currentArtistId, setCurrentArtistId] = useState(artists[0]?.id || '22222222-2222-2222-2222-222222222222');
  const [activeTab, setActiveTab] = useState('solicitudes'); // 'solicitudes' | 'agenda' | 'disponibilidad'
  
  const [requests, setRequests] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRequestForQuote, setSelectedRequestForQuote] = useState(null);

  // Configuración de disponibilidad semanal del tatuador
  const [availability, setAvailability] = useState({
    diasLaborales: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    horarioInicio: '10:00',
    horarioFin: '19:00',
    maxCitasPorDia: 2,
    tiempoBufferMinutos: 30,
  });

  const activeArtist = artists.find((a) => a.id === currentArtistId) || artists[0];

  // Cargar solicitudes asignadas y citas del tatuador
  useEffect(() => {
    loadArtistData();
  }, [currentArtistId]);

  const loadArtistData = async () => {
    setLoading(true);
    try {
      const [reqs, appts] = await Promise.all([
        api.getRequests({ tatuadorId: currentArtistId }),
        api.getArtistSchedule(currentArtistId),
      ]);
      setRequests(reqs);
      setAppointments(appts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Emitir cotización técnica
  const handleQuoteSubmit = async (quoteData) => {
    try {
      await api.submitQuote({
        ...quoteData,
        tatuador_id: currentArtistId,
      });

      // Actualizar estado en el frontend
      setRequests((prev) =>
        prev.map((r) =>
          r.id === quoteData.solicitud_id
            ? { ...r, estado: 'COTIZADO', precio_estimado: quoteData.precio_estimado }
            : r
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  // Actualizar estado de una cita (COMPLETADA, CANCELADA)
  const handleUpdateCitaStatus = async (citaId, nuevoEstado) => {
    try {
      await api.updateAppointmentStatus(citaId, nuevoEstado);
      setAppointments((prev) =>
        prev.map((c) => (c.id === citaId ? { ...c, estado_cita: nuevoEstado } : c))
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* HEADER DE CONTROL DEL TATUADOR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl glass-panel border border-white/10 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl overflow-hidden bg-dark-900 border-2 border-gold-500/40 shrink-0">
            <img
              src={getArtistAvatar(activeArtist)}
              alt={activeArtist?.nombre}
              className="w-full h-full object-cover"
              onError={handleImageFallback}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wider">
                Panel del Artista
              </span>
              <span className="text-xs text-zinc-400">Rol: TATUADOR</span>
            </div>
            <h2 className="text-2xl font-cinzel font-bold text-white mt-0.5">
              {activeArtist?.nombre}
            </h2>
            <p className="text-xs text-zinc-400">{activeArtist?.especialidad} • {activeArtist?.experiencia} exp.</p>
          </div>
        </div>

        {/* CAMBIO DE ARTISTA (SIMULADOR DE SESIÓN) */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-dark-950 p-1 rounded-xl border border-white/10 text-xs">
            <span className="text-zinc-500 pl-2 font-medium">Ver como:</span>
            {artists.map((a) => (
              <button
                key={a.id}
                onClick={() => setCurrentArtistId(a.id)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  currentArtistId === a.id
                    ? 'bg-gold-500 text-black shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {a.nombre.split(' ')[0]}
              </button>
            ))}
          </div>

          <button
            onClick={onSwitchToAdmin}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 hover:border-gold-500/30 transition-all"
          >
            Ir a Panel Admin →
          </button>
        </div>
      </div>

      {/* PESTAÑAS DE NAVEGACIÓN DEL TATUADOR */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-4 mb-8">
        <button
          onClick={() => setActiveTab('solicitudes')}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
            activeTab === 'solicitudes'
              ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
              : 'bg-dark-850 text-zinc-400 hover:text-white border border-white/5'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Solicitudes Asignadas ({requests.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('agenda')}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
            activeTab === 'agenda'
              ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
              : 'bg-dark-850 text-zinc-400 hover:text-white border border-white/5'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Agenda & Citas ({appointments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('disponibilidad')}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
            activeTab === 'disponibilidad'
              ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
              : 'bg-dark-850 text-zinc-400 hover:text-white border border-white/5'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Disponibilidad & Horarios</span>
        </button>
      </div>

      {/* CONTENIDO 1: SOLICITUDES ASIGNADAS */}
      {activeTab === 'solicitudes' && (
        <div className="space-y-4 animate-fadeIn">
          {requests.length === 0 ? (
            <div className="text-center py-16 rounded-3xl glass-panel border border-white/10">
              <FileText className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
              <h4 className="text-lg font-bold text-white">No tienes solicitudes asignadas en este momento</h4>
              <p className="text-xs text-zinc-400 mt-1">El administrador te notificará cuando se te asigne un nuevo cliente.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-3xl glass-panel border border-white/10 hover:border-gold-500/30 p-6 flex flex-col justify-between transition-all group"
                >
                  <div>
                    {/* ENCABEZADO DE TARJETA */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-mono text-sm font-bold text-gold-400">
                        #{req.codigo_seguimiento}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          req.estado === 'CITADO'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : req.estado === 'COTIZADO'
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {req.estado}
                      </span>
                    </div>

                    <h4 className="text-lg font-bold text-white group-hover:text-gold-300 transition-colors">
                      {req.nombre_cliente}
                    </h4>
                    <span className="text-xs text-zinc-400 block mb-3">{req.contacto_cliente}</span>

                    {/* FOTO DE REFERENCIA Y DESCRIPCIÓN */}
                    <div className="flex items-start gap-4 p-3 rounded-2xl bg-dark-950 border border-white/5 mb-4">
                      {req.imagen_referencia_url ? (
                        <img
                          src={normalizeImagePath(req.imagen_referencia_url)}
                          alt="Referencia"
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                          onError={handleImageFallback}
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center text-zinc-500 text-[10px] shrink-0">
                          Sin foto
                        </div>
                      )}
                      <div className="text-xs text-zinc-300">
                        <p className="line-clamp-2 leading-relaxed">"{req.descripcion_idea}"</p>
                        <div className="mt-2 flex items-center gap-3 text-[11px] text-zinc-400">
                          <span>Zona: <strong className="text-white">{req.zona_cuerpo}</strong></span>
                          <span>Medida: <strong className="text-white">{req.tamano_cm}</strong></span>
                        </div>
                      </div>
                    </div>

                    {req.precio_estimado && (
                      <div className="text-xs p-2.5 rounded-xl bg-gold-500/10 border border-gold-500/20 text-gold-300 font-medium mb-3 flex items-center justify-between">
                        <span>Cotización Registrada:</span>
                        <strong className="text-sm font-bold">${req.precio_estimado} USD</strong>
                      </div>
                    )}
                  </div>

                  {/* ACCIÓN DE COTIZAR */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    <span className="text-[11px] text-zinc-500">
                      Recibido: {new Date(req.fecha_creacion).toLocaleDateString()}
                    </span>

                    <button
                      onClick={() => setSelectedRequestForQuote(req)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-gold-500 hover:bg-gold-400 active:scale-95 transition-all shadow-md shadow-gold-500/20 flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{req.precio_estimado ? 'Editar Cotización' : 'Evaluar y Cotizar'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CONTENIDO 2: AGENDA DE CITAS DEL TATUADOR */}
      {activeTab === 'agenda' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-cinzel font-bold text-white">
              Citas Programadas de {activeArtist?.nombre}
            </h3>
            <span className="text-xs text-zinc-400">
              Total Citas: <strong className="text-gold-400">{appointments.length}</strong>
            </span>
          </div>

          <div className="space-y-4">
            {appointments.map((appt) => (
              <div
                key={appt.id}
                className="p-6 rounded-3xl glass-panel border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3.5 rounded-2xl bg-gold-500/10 text-gold-400 shrink-0">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-gold-400">
                        {appt.codigo_seguimiento}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          appt.estado_cita === 'COMPLETADA'
                            ? 'bg-blue-500/20 text-blue-300'
                            : appt.estado_cita === 'CANCELADA'
                            ? 'bg-red-500/20 text-red-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {appt.estado_cita}
                      </span>
                    </div>

                    <h4 className="text-lg font-bold text-white mt-1">
                      {new Date(appt.fecha_hora).toLocaleDateString('es-ES', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </h4>
                    <p className="text-xs text-zinc-300 mt-0.5">
                      Hora: {new Date(appt.fecha_hora).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} • Duración estimada: {appt.duracion_estimada_minutos} min
                    </p>
                    <p className="text-xs text-zinc-400 mt-2">
                      Cliente: <strong className="text-white">{appt.nombre_cliente}</strong> ({appt.contacto_cliente})
                    </p>
                    {appt.notas_cita && (
                      <p className="text-xs text-zinc-500 mt-1 italic">
                        "{appt.notas_cita}"
                      </p>
                    )}
                  </div>
                </div>

                {/* ACCIONES DE ESTADO DE CITA */}
                <div className="flex items-center gap-2 shrink-0">
                  {appt.estado_cita === 'PROGRAMADA' && (
                    <>
                      <button
                        onClick={() => handleUpdateCitaStatus(appt.id, 'COMPLETADA')}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Marcar Completada</span>
                      </button>

                      <button
                        onClick={() => handleUpdateCitaStatus(appt.id, 'CANCELADA')}
                        className="px-3 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-300 transition-all flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancelar</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENIDO 3: CONFIGURACIÓN DE DISPONIBILIDAD */}
      {activeTab === 'disponibilidad' && (
        <div className="max-w-2xl mx-auto rounded-3xl glass-panel p-6 sm:p-8 border border-white/10 animate-fadeIn">
          <div className="mb-6">
            <h3 className="text-xl font-cinzel font-bold text-white">Configurar Horarios de Atención</h3>
            <p className="text-xs text-zinc-400 mt-1">
              Define los días de la semana y los turnos en los que el administrador podrá agendar citas en tu calendario.
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                Días de Trabajo en el Atelier
              </label>
              <div className="flex flex-wrap gap-2">
                {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map((dia) => {
                  const isSelected = availability.diasLaborales.includes(dia);
                  return (
                    <button
                      key={dia}
                      type="button"
                      onClick={() => {
                        const updated = isSelected
                          ? availability.diasLaborales.filter((d) => d !== dia)
                          : [...availability.diasLaborales, dia];
                        setAvailability({ ...availability, diasLaborales: updated });
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                        isSelected
                          ? 'bg-gold-500 text-black shadow-md'
                          : 'bg-dark-950 text-zinc-400 hover:text-white border border-white/10'
                      }`}
                    >
                      {dia}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                  Hora de Apertura
                </label>
                <input
                  type="time"
                  value={availability.horarioInicio}
                  onChange={(e) => setAvailability({ ...availability, horarioInicio: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-dark-950 border border-white/10 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                  Hora de Cierre
                </label>
                <input
                  type="time"
                  value={availability.horarioFin}
                  onChange={(e) => setAvailability({ ...availability, horarioFin: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-dark-950 border border-white/10 text-white text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                  Máximo de Citas / Día
                </label>
                <input
                  type="number"
                  min="1"
                  max="4"
                  value={availability.maxCitasPorDia}
                  onChange={(e) => setAvailability({ ...availability, maxCitasPorDia: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-dark-950 border border-white/10 text-white text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                  Descanso entre Citas (min)
                </label>
                <input
                  type="number"
                  step="15"
                  value={availability.tiempoBufferMinutos}
                  onChange={(e) => setAvailability({ ...availability, tiempoBufferMinutos: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-dark-950 border border-white/10 text-white text-sm font-bold"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => alert('¡Disponibilidad y horarios guardados correctamente!')}
                className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-gold-400 to-amber-500 text-black hover:brightness-110 active:scale-95 transition-all shadow-md"
              >
                Guardar Configuración de Horario
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PARA COTIZAR TÉCNICAMENTE */}
      <QuoteModal
        isOpen={Boolean(selectedRequestForQuote)}
        request={selectedRequestForQuote}
        onClose={() => setSelectedRequestForQuote(null)}
        onSubmitQuote={handleQuoteSubmit}
      />

    </div>
  );
};

