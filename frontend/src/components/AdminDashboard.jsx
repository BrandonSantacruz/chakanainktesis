import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  FileText,
  DollarSign,
  Calendar,
  Users,
  Image as ImageIcon,
  CheckCircle,
  Clock,
  Sparkles,
  Search,
  UserPlus,
  PlusCircle,
  ArrowRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { QuoteModal } from './QuoteModal.jsx';
import { api } from '../services/api.js';
import { getArtistAvatar, handleImageFallback, normalizeImagePath } from '../utils/imagePaths.js';

export const AdminDashboard = ({ styles, artists, onSwitchToArtist, onSwitchToPublic }) => {
  const [activeTab, setActiveTab] = useState('kpis'); // 'kpis' | 'solicitudes' | 'catalogo' | 'agendamiento'
  
  const [kpis, setKpis] = useState(null);
  const [requests, setRequests] = useState([]);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('TODOS');
  const [loading, setLoading] = useState(false);

  // Modales
  const [quoteModalRequest, setQuoteModalRequest] = useState(null);
  const [scheduleModalRequest, setScheduleModalRequest] = useState(null);
  const [newWorkModalOpen, setNewWorkModalOpen] = useState(false);
  const [newUserModalOpen, setNewUserModalOpen] = useState(false);

  // Formulario de nueva obra en portafolio
  const [newWork, setNewWork] = useState({
    titulo: '',
    descripcion: '',
    imagen_url: '',
    estilo_id: styles[0]?.id || '',
    tatuador_id: artists[0]?.id || '',
  });

  // Formulario de agendamiento de cita
  const [appointmentForm, setAppointmentForm] = useState({
    fecha_hora: '',
    duracion_estimada_minutos: 180,
    notas_cita: 'Traer piel hidratada y descansar bien la noche anterior.',
  });

  // Cargar datos del dashboard
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [kpisData, reqsData] = await Promise.all([
        api.getAdminKPIs(),
        api.getRequests(),
      ]);
      setKpis(kpisData);
      setRequests(reqsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Reasignar tatuador a una solicitud
  const handleAssignArtist = async (solicitudId, tatuadorId) => {
    try {
      await api.assignArtist(solicitudId, tatuadorId);
      const targetArtist = artists.find((a) => a.id === tatuadorId);
      setRequests((prev) =>
        prev.map((r) =>
          r.id === solicitudId
            ? {
                ...r,
                tatuador_sugerido_id: tatuadorId,
                tatuador_asignado_nombre: targetArtist?.nombre || 'Tatuador Asignado',
              }
            : r
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  // Emitir cotización desde Admin
  const handleQuoteSubmit = async (quoteData) => {
    try {
      const targetReq = requests.find((r) => r.id === quoteData.solicitud_id);
      await api.submitQuote({
        ...quoteData,
        tatuador_id: targetReq?.tatuador_sugerido_id || artists[0].id,
      });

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

  // Agendar cita
  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!scheduleModalRequest) return;

    try {
      await api.scheduleAppointment({
        cotizacion_id: scheduleModalRequest.cotizacion_id || 'cotiz-dummy',
        tatuador_id: scheduleModalRequest.tatuador_sugerido_id || artists[0].id,
        fecha_hora: appointmentForm.fecha_hora,
        duracion_estimada_minutos: parseInt(appointmentForm.duracion_estimada_minutos, 10),
        notas_cita: appointmentForm.notas_cita,
      });

      setRequests((prev) =>
        prev.map((r) =>
          r.id === scheduleModalRequest.id ? { ...r, estado: 'CITADO' } : r
        )
      );
      setScheduleModalRequest(null);
      alert('¡Cita agendada exitosamente!');
    } catch (err) {
      alert(err.message || 'Error al agendar cita');
    }
  };

  // Subir nueva obra
  const handleCreatePortfolio = async (e) => {
    e.preventDefault();
    try {
      await api.createPortfolioItem(newWork);
      alert('¡Nueva obra agregada exitosamente al portafolio!');
      setNewWorkModalOpen(false);
      setNewWork({
        titulo: '',
        descripcion: '',
        imagen_url: '',
        estilo_id: styles[0]?.id || '',
        tatuador_id: artists[0]?.id || '',
      });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredRequests = requests.filter(
    (r) => selectedStatusFilter === 'TODOS' || r.estado === selectedStatusFilter
  );

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* HEADER PRINCIPAL DE ADMINISTRADOR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl glass-panel border border-white/10 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gold-500/20 text-gold-400 border border-gold-500/30 uppercase tracking-wider">
              Control General
            </span>
            <span className="text-xs text-zinc-400">Rol: ADMINISTRADOR</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-cinzel font-bold text-white mt-0.5">
            PANEL DE ADMINISTRACIÓN • CHAKANA INK
          </h2>
          <p className="text-xs text-zinc-400">Carlos Mendoza (Director de Operaciones & Atelier)</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onSwitchToArtist}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 hover:border-gold-500/30 transition-all flex items-center gap-1.5"
          >
            <span>Ver como Tatuador</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* PESTAÑAS DE ADMINISTRACIÓN */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-4 mb-8">
        <button
          onClick={() => setActiveTab('kpis')}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
            activeTab === 'kpis'
              ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
              : 'bg-dark-850 text-zinc-400 hover:text-white border border-white/5'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Dashboard & KPIs</span>
        </button>

        <button
          onClick={() => setActiveTab('solicitudes')}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
            activeTab === 'solicitudes'
              ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
              : 'bg-dark-850 text-zinc-400 hover:text-white border border-white/5'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Gestión de Solicitudes ({requests.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('catalogo')}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
            activeTab === 'catalogo'
              ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
              : 'bg-dark-850 text-zinc-400 hover:text-white border border-white/5'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Artistas & Portafolio</span>
        </button>
      </div>

      {/* PESTAÑA 1: DASHBOARD & KPIS */}
      {activeTab === 'kpis' && kpis && (
        <div className="space-y-8 animate-fadeIn">
          {/* CUADRÍCULA DE KPIS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* KPI 1: TOTAL SOLICITUDES */}
            <div className="p-6 rounded-3xl glass-panel border border-white/10 hover:border-gold-500/30 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Solicitudes Recibidas</span>
                <div className="p-2.5 rounded-xl bg-gold-500/10 text-gold-400">
                  <FileText className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-4xl font-extrabold text-white mt-3">{kpis.total_solicitudes}</h3>
              <div className="flex items-center gap-2 mt-2 text-xs">
                <span className="text-amber-400 font-bold">{kpis.solicitudes_por_estado.PENDIENTE} Pendientes</span>
                <span className="text-zinc-500">•</span>
                <span className="text-emerald-400">{kpis.solicitudes_por_estado.CITADO} Citadas</span>
              </div>
            </div>

            {/* KPI 2: COTIZACIONES EMITIDAS */}
            <div className="p-6 rounded-3xl glass-panel border border-white/10 hover:border-gold-500/30 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Cotizaciones Emitidas</span>
                <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-4xl font-extrabold text-white mt-3">{kpis.total_cotizaciones}</h3>
              <p className="text-xs text-zinc-400 mt-2">
                Ticket Promedio: <strong className="text-white">${kpis.ticket_promedio.toFixed(2)} USD</strong>
              </p>
            </div>

            {/* KPI 3: VOLUMEN ECONÓMICO */}
            <div className="p-6 rounded-3xl glass-panel border border-white/10 hover:border-gold-500/30 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Monto Cotizado Total</span>
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gold-300 to-amber-500 mt-3">
                ${kpis.monto_total_estimado.toLocaleString()} USD
              </h3>
              <p className="text-xs text-emerald-400 mt-2">Pipeline de ventas del estudio</p>
            </div>

            {/* KPI 4: CITAS EN EL MES */}
            <div className="p-6 rounded-3xl glass-panel border border-white/10 hover:border-gold-500/30 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Citas del Mes Actual</span>
                <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
                  <Calendar className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-4xl font-extrabold text-white mt-3">{kpis.citas_mes_actual}</h3>
              <div className="flex items-center gap-2 mt-2 text-xs">
                <span className="text-emerald-400 font-bold">{kpis.citas_programadas} en Agenda</span>
                <span className="text-zinc-500">•</span>
                <span className="text-zinc-400">{kpis.citas_completadas} Realizadas</span>
              </div>
            </div>

          </div>

          {/* DESGLOSE RÁPIDO Y ALERTAS */}
          <div className="p-6 rounded-3xl glass-panel border border-white/10">
            <h4 className="text-lg font-cinzel font-bold text-white mb-4">Estado del Flujo Operativo</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                <span className="text-2xl font-bold text-amber-400">{kpis.solicitudes_por_estado.PENDIENTE}</span>
                <span className="text-xs text-zinc-300 block mt-1">Por Asignar o Cotizar</span>
              </div>
              <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20">
                <span className="text-2xl font-bold text-cyan-400">{kpis.solicitudes_por_estado.COTIZADO}</span>
                <span className="text-xs text-zinc-300 block mt-1">Cotizadas al Cliente</span>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                <span className="text-2xl font-bold text-emerald-400">{kpis.solicitudes_por_estado.CITADO}</span>
                <span className="text-xs text-zinc-300 block mt-1">Citas Confirmadas</span>
              </div>
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20">
                <span className="text-2xl font-bold text-red-400">{kpis.solicitudes_por_estado.RECHAZADO}</span>
                <span className="text-xs text-zinc-300 block mt-1">No Viables / Rechazadas</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PESTAÑA 2: GESTIÓN DE SOLICITUDES */}
      {activeTab === 'solicitudes' && (
        <div className="space-y-6 animate-fadeIn">
          {/* BARRA DE FILTROS */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              {['TODOS', 'PENDIENTE', 'COTIZADO', 'CITADO'].map((st) => (
                <button
                  key={st}
                  onClick={() => setSelectedStatusFilter(st)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedStatusFilter === st
                      ? 'bg-gold-500 text-black shadow-md'
                      : 'bg-dark-850 text-zinc-400 hover:text-white border border-white/5'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <span className="text-xs text-zinc-400">
              Mostrando <strong className="text-white">{filteredRequests.length}</strong> solicitudes
            </span>
          </div>

          {/* TABLA DE SOLICITUDES */}
          <div className="rounded-3xl glass-panel border border-white/10 overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-dark-950 text-zinc-400 uppercase text-[11px] font-semibold border-b border-white/10">
                  <tr>
                    <th className="p-4">Código / Cliente</th>
                    <th className="p-4">Idea / Zona</th>
                    <th className="p-4">Estilo</th>
                    <th className="p-4">Tatuador Asignado</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-white/5 transition-colors">
                      {/* CÓDIGO Y CLIENTE */}
                      <td className="p-4">
                        <span className="font-mono font-bold text-gold-400 block text-xs">
                          {req.codigo_seguimiento}
                        </span>
                        <strong className="text-white text-sm block mt-0.5">{req.nombre_cliente}</strong>
                        <span className="text-[11px] text-zinc-500">{req.contacto_cliente}</span>
                      </td>

                      {/* IDEA Y ZONA */}
                      <td className="p-4 max-w-xs">
                        <div className="flex items-start gap-2">
                          {req.imagen_referencia_url && (
                            <img
                              src={normalizeImagePath(req.imagen_referencia_url)}
                              alt={`Referencia de ${req.nombre_cliente}`}
                              className="w-12 h-12 rounded-lg object-cover shrink-0"
                              onError={handleImageFallback}
                            />
                          )}
                          <div className="min-w-0">
                            <p className="line-clamp-2 text-zinc-300 text-xs">{req.descripcion_idea}</p>
                            <span className="text-[11px] text-zinc-400 block mt-1">
                              {req.zona_cuerpo} ({req.tamano_cm})
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* ESTILO */}
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-white/5 border border-white/10 text-zinc-200">
                          {req.nombre_estilo || 'Por definir'}
                        </span>
                      </td>

                      {/* ASIGNACIÓN DE TATUADOR */}
                      <td className="p-4">
                        <select
                          value={req.tatuador_sugerido_id || ''}
                          onChange={(e) => handleAssignArtist(req.id, e.target.value)}
                          className="px-3 py-1.5 rounded-lg bg-dark-950 border border-white/10 text-xs text-white focus:border-gold-500 focus:outline-none"
                        >
                          <option value="">Sin Asignar</option>
                          {artists.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.nombre}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* ESTADO */}
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            req.estado === 'CITADO'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : req.estado === 'COTIZADO'
                              ? 'bg-cyan-500/20 text-cyan-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {req.estado}
                        </span>
                        {req.precio_estimado && (
                          <span className="block text-[11px] text-gold-400 font-bold mt-1">
                            ${req.precio_estimado} USD
                          </span>
                        )}
                      </td>

                      {/* ACCIONES */}
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => setQuoteModalRequest(req)}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold text-black bg-gold-500 hover:bg-gold-400 transition-all"
                        >
                          {req.precio_estimado ? 'Editar Cotiz.' : 'Cotizar'}
                        </button>

                        {req.estado === 'COTIZADO' && (
                          <button
                            onClick={() => {
                              setScheduleModalRequest(req);
                              setAppointmentForm({
                                fecha_hora: '2026-10-22T15:00',
                                duracion_estimada_minutos: 180,
                                notas_cita: 'Piel hidratada y evitar alcohol 24h antes.',
                              });
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-md"
                          >
                            Agendar Cita
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PESTAÑA 3: ARTISTAS & PORTAFOLIO */}
      {activeTab === 'catalogo' && (
        <div className="space-y-8 animate-fadeIn">
          {/* SECCIÓN 1: TATUADORES REGISTRADOS */}
          <div className="rounded-3xl glass-panel p-6 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-cinzel font-bold text-white">Tatuadores del Atelier</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Control de perfiles, especialidades y disponibilidad.</p>
              </div>

              <button
                onClick={() => alert('Modal para registrar nuevo artista abierto')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-gold-500 text-black hover:bg-gold-400 flex items-center gap-1.5 shadow-md"
              >
                <UserPlus className="w-4 h-4" />
                <span>Nuevo Tatuador</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {artists.map((artist) => (
                <div key={artist.id} className="p-4 rounded-2xl bg-dark-950 border border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={getArtistAvatar(artist)} alt={artist.nombre} className="w-12 h-12 rounded-xl object-cover" onError={handleImageFallback} />
                    <div>
                      <h4 className="text-sm font-bold text-white">{artist.nombre}</h4>
                      <span className="text-xs text-gold-400">{artist.especialidad}</span>
                      <span className="text-[11px] text-zinc-500 block">{artist.email}</span>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                    Activo
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* SECCIÓN 2: SUBIR NUEVAS FOTOS AL PORTAFOLIO */}
          <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-cinzel font-bold text-white">Publicar Nueva Obra en Portafolio</h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Al subir una foto se indexa y se le genera su vector de similitud para la IA de recomendación.
                </p>
              </div>
            </div>

            <form onSubmit={handleCreatePortfolio} className="space-y-4 max-w-2xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 uppercase mb-1">Título de la Obra</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Máscara Inti Raymi"
                    value={newWork.titulo}
                    onChange={(e) => setNewWork({ ...newWork, titulo: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-dark-950 border border-white/10 text-white text-sm focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 uppercase mb-1">URL de la Imagen</label>
                  <input
                    type="url"
                    required
                    placeholder="https://images.unsplash.com/..."
                    value={newWork.imagen_url}
                    onChange={(e) => setNewWork({ ...newWork, imagen_url: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-dark-950 border border-white/10 text-white text-sm focus:border-gold-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 uppercase mb-1">Estilo</label>
                  <select
                    value={newWork.estilo_id}
                    onChange={(e) => setNewWork({ ...newWork, estilo_id: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-dark-950 border border-white/10 text-white text-sm"
                  >
                    {styles.map((s) => (
                      <option key={s.id} value={s.id}>{s.nombre_estilo}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 uppercase mb-1">Tatuador Creador</label>
                  <select
                    value={newWork.tatuador_id}
                    onChange={(e) => setNewWork({ ...newWork, tatuador_id: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-dark-950 border border-white/10 text-white text-sm"
                  >
                    {artists.map((a) => (
                      <option key={a.id} value={a.id}>{a.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase mb-1">Descripción Breve</label>
                <textarea
                  rows={2}
                  placeholder="Detalla técnica, zona del cuerpo, agujas utilizadas..."
                  value={newWork.descripcion}
                  onChange={(e) => setNewWork({ ...newWork, descripcion: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-dark-950 border border-white/10 text-white text-sm"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-gold-400 to-amber-500 text-black hover:brightness-110 shadow-md"
              >
                Publicar e Indexar Obra
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PARA AGENDAR CITA FORMAL */}
      {scheduleModalRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full bg-dark-900 border border-gold-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl relative"
          >
            <h3 className="text-2xl font-cinzel font-bold text-white mb-2">
              AGENDAR CITA EN ATELIER
            </h3>
            <p className="text-xs text-zinc-400 mb-6">
              Para cliente: <strong className="text-white">{scheduleModalRequest.nombre_cliente}</strong> (#{scheduleModalRequest.codigo_seguimiento})
            </p>

            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase mb-1">Fecha y Hora de la Sesión</label>
                <input
                  type="datetime-local"
                  required
                  value={appointmentForm.fecha_hora}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, fecha_hora: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-dark-950 border border-white/10 text-white text-sm font-bold focus:border-gold-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase mb-1">Duración Estimada (minutos)</label>
                <input
                  type="number"
                  step="30"
                  required
                  value={appointmentForm.duracion_estimada_minutos}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, duracion_estimada_minutos: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-dark-950 border border-white/10 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase mb-1">Notas de Preparación para el Cliente</label>
                <textarea
                  rows={2}
                  value={appointmentForm.notas_cita}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, notas_cita: e.target.value })}
                  className="w-full p-3 rounded-xl bg-dark-950 border border-white/10 text-white text-xs"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setScheduleModalRequest(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/30"
                >
                  Confirmar y Agendar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE COTIZACIÓN */}
      <QuoteModal
        isOpen={Boolean(quoteModalRequest)}
        request={quoteModalRequest}
        onClose={() => setQuoteModalRequest(null)}
        onSubmitQuote={handleQuoteSubmit}
      />

    </div>
  );
};

