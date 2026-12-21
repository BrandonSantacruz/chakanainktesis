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
  LogOut,
  Package
} from 'lucide-react';
import { QuoteModal } from './QuoteModal.jsx';
import { api } from '../services/api.js';
import { getArtistAvatar, handleImageFallback, normalizeImagePath } from '../utils/imagePaths.js';
import { ApiErrorBanner } from './ApiErrorBanner.jsx';
import { AvailabilityEditor } from './AvailabilityEditor.jsx';

export const ArtistDashboard = ({ artists, token, user, onLogout }) => {
  const currentArtistId = user?.id;
  const [activeTab, setActiveTab] = useState('solicitudes'); // 'solicitudes' | 'agenda' | 'disponibilidad'
  
  const [requests, setRequests] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedRequestForQuote, setSelectedRequestForQuote] = useState(null);

  const activeArtist = artists.find((a) => a.id === currentArtistId) || user;

  // Cargar solicitudes asignadas y citas del tatuador
  useEffect(() => {
    loadArtistData();
  }, [currentArtistId, token]);

  const loadArtistData = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const [reqs, appts, works] = await Promise.all([
        api.getRequests({}, token, 'TATUADOR'),
        api.getArtistSchedule(currentArtistId, token, 'TATUADOR'),
        api.getPortfolio(currentArtistId),
      ]);
      setRequests(reqs);
      setAppointments(appts);
      setPortfolio(works);
    } catch (err) {
      setErrorMessage(err.message || 'No se pudieron cargar tus solicitudes y citas.');
    } finally {
      setLoading(false);
    }
  };
  const displayedRequests = activeTab === 'cotizaciones' ? requests.filter((request) => request.estado === 'COTIZADO') : requests;

  // Emitir cotización técnica
  const handleQuoteSubmit = async (quoteData) => {
    setErrorMessage('');
    try {
      const quote = await api.submitQuote({
        ...quoteData,
        tatuador_id: currentArtistId,
      }, token, 'TATUADOR');

      // Actualizar estado en el frontend
      setRequests((prev) =>
        prev.map((r) =>
          r.id === quoteData.solicitud_id
            ? { ...r, estado: 'COTIZADO', cotizacion_id: quote.id, precio_estimado: quoteData.precio_estimado }
            : r
        )
      );
    } catch (err) {
      setErrorMessage(err.message || 'No se pudo guardar la cotización.');
      throw err;
    }
  };

  // Actualizar estado de una cita (COMPLETADA, CANCELADA)
  const handleUpdateCitaStatus = async (citaId, nuevoEstado) => {
    setErrorMessage('');
    try {
      await api.updateAppointmentStatus(citaId, nuevoEstado, token, 'TATUADOR');
      setAppointments((prev) =>
        prev.map((c) => (c.id === citaId ? { ...c, estado_cita: nuevoEstado } : c))
      );
    } catch (err) {
      setErrorMessage(err.message || 'No se pudo actualizar la cita.');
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

        <button onClick={onLogout} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-zinc-300 hover:bg-white/10">
          <LogOut className="w-4 h-4" />Cerrar sesión
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[230px_minmax(0,1fr)] gap-6 items-start">
        <aside className="rounded-2xl glass-panel border border-white/10 p-3 lg:sticky lg:top-24">
          <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2" aria-label="Secciones del panel del tatuador">
            {[
              ['solicitudes', 'Solicitudes', FileText],
              ['cotizaciones', 'Cotizaciones', DollarSign],
              ['agenda', 'Agenda y Disponibilidad', Calendar],
              ['portafolio', 'Portafolio', Layers],
            ].map(([id, label, Icon]) => <button key={id} onClick={() => setActiveTab(id)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-xs sm:text-sm font-semibold transition-colors ${activeTab === id ? 'bg-gold-500 text-black' : 'text-zinc-400 hover:bg-white/5 hover:text-white'}`}>
              <Icon className="w-4 h-4 shrink-0" /><span>{label}</span>
            </button>)}
          </nav>
        </aside>
        <main className="min-w-0">
          <ApiErrorBanner message={errorMessage} onRetry={loadArtistData} />
          {loading && <p className="mb-4 text-sm text-zinc-400">Cargando datos del panel…</p>}

      {/* CONTENIDO 1: SOLICITUDES ASIGNADAS */}
      {(activeTab === 'solicitudes' || activeTab === 'cotizaciones') && (
        <div className="space-y-4 animate-fadeIn">
          {displayedRequests.length === 0 ? (
            <div className="text-center py-16 rounded-3xl glass-panel border border-white/10">
              <FileText className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
              <h4 className="text-lg font-bold text-white">No tienes solicitudes asignadas en este momento</h4>
              <p className="text-xs text-zinc-400 mt-1">El administrador te notificará cuando se te asigne un nuevo cliente.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {displayedRequests.map((req) => (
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
          <AvailabilityEditor artistId={currentArtistId} artistName={activeArtist?.nombre} token={token} />
        </div>
      )}

      {activeTab === 'portafolio' && <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {portfolio.map((piece) => <article key={piece.id} className="overflow-hidden rounded-2xl glass-panel border border-white/10">
          <img src={normalizeImagePath(piece.imagen_url)} alt={piece.titulo || 'Diseño del portafolio'} onError={handleImageFallback} className="h-56 w-full object-cover" />
          <div className="p-4"><h3 className="font-semibold text-white">{piece.titulo}</h3><p className="mt-1 text-sm text-zinc-400">{piece.estilo_nombre || piece.estilo}</p></div>
        </article>)}
        {portfolio.length === 0 && <p className="text-sm text-zinc-400">No hay diseños disponibles en tu portafolio.</p>}
      </section>}

      </main>
      </div>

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

