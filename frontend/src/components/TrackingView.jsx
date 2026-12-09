import React, { useState, useEffect } from 'react';
import {
  Search,
  CheckCircle2,
  Clock,
  Calendar,
  DollarSign,
  AlertCircle,
  Sparkles,
  FileText,
  User,
  ArrowRight,
  MessageCircle,
  Tag
} from 'lucide-react';
import { api } from '../services/api.js';

export const TrackingView = ({ initialCode = '', onGoToQuote }) => {
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [trackingData, setTrackingData] = useState(null);
  const [searched, setSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [approving, setApproving] = useState(false);

  // Si se pasa un código inicial (por ejemplo desde el modal de confirmación), buscar automáticamente
  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      handleSearch(initialCode);
    }
  }, [initialCode]);

  const handleSearch = async (codeToSearch = code) => {
    const trimmed = codeToSearch.trim().toUpperCase();
    if (!trimmed) {
      setErrorMessage('Por favor ingresa un código alfanumérico (ej: CHK-8592).');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setSearched(true);

    try {
      const data = await api.trackRequest(trimmed);
      setTrackingData(data);
    } catch (err) {
      setErrorMessage('Error al consultar el servidor. Intenta de nuevo.');
      setTrackingData(null);
    } finally {
      setLoading(false);
    }
  };

  // Determinar el paso actual en el stepper
  const getStepStatus = (estado) => {
    switch (estado) {
      case 'PENDIENTE':
        return 1;
      case 'COTIZADO':
      case 'APROBADA':
        return 2;
      case 'CITADO':
        return 3;
      case 'RECHAZADO':
        return -1;
      default:
        return 1;
    }
  };

  const currentStep = trackingData ? getStepStatus(trackingData.estado_solicitud) : 0;

  const handleApproveQuote = async () => {
    if (!trackingData?.codigo_seguimiento || approving) return;
    setApproving(true);
    setErrorMessage(null);
    try {
      await api.approveQuote(trackingData.codigo_seguimiento);
      await handleSearch(trackingData.codigo_seguimiento);
    } catch (error) {
      setErrorMessage(error.message || 'No se pudo aprobar la cotización. Inténtalo de nuevo.');
    } finally {
      setApproving(false);
    }
  };

  return (
    <section id="rastreo" className="py-12 sm:py-16 relative min-h-[80vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ENCABEZADO */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-400 text-xs font-bold uppercase tracking-wider mb-3">
            <Search className="w-3.5 h-3.5" />
            <span>Portal del Cliente Sin Cuenta</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-cinzel font-bold text-white">
            RASTREO DE SOLICITUD
          </h2>
          <p className="mt-3 text-zinc-400 text-sm sm:text-base max-w-lg mx-auto">
            Ingresa tu código único para revisar si tu cotización está lista, el precio estimado o la fecha de tu cita agendada.
          </p>
        </div>

        {/* BARRA DE BÚSQUEDA */}
        <div className="glass-panel rounded-2xl p-3 border border-white/10 shadow-2xl mb-8 max-w-2xl mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Ingresa tu código (ej: CHK-8592)"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-dark-950/80 border border-white/5 text-white placeholder-zinc-500 font-mono text-base uppercase tracking-wider focus:outline-none focus:border-gold-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3.5 rounded-xl font-bold text-sm text-black bg-gradient-to-r from-gold-400 to-amber-500 hover:brightness-110 active:scale-95 transition-all shadow-md shadow-gold-500/20 flex items-center gap-2 shrink-0 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Consultar</span>
              )}
            </button>
          </form>

          {/* PILL DE PRUEBA RÁPIDA PARA LA DEMO */}
          <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-zinc-400 px-2">
            <span>¿Quieres probar la consulta?</span>
            <button
              type="button"
              onClick={() => {
                setCode('CHK-8592');
                handleSearch('CHK-8592');
              }}
              className="text-gold-400 hover:text-gold-300 font-mono font-bold hover:underline"
            >
              Autocompletar con código de prueba: CHK-8592
            </button>
          </div>
        </div>

        {/* FEEDBACK DE ERROR */}
        {errorMessage && (
          <div className="max-w-2xl mx-auto mb-8 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* RESULTADO: NO ENCONTRADO */}
        {searched && !loading && !trackingData && !errorMessage && (
          <div className="max-w-2xl mx-auto text-center py-12 px-6 rounded-3xl glass-panel border border-white/10">
            <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
            <h4 className="text-lg font-bold text-white">No se encontró ninguna solicitud</h4>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
              Verifica que el código ingresado coincida exactamente con el entregado al enviar tu solicitud (formato CHK-XXXX).
            </p>
            <button
              onClick={onGoToQuote}
              className="mt-6 px-5 py-2.5 rounded-xl text-xs font-bold bg-white/10 text-white hover:bg-white/20"
            >
              Crear una nueva solicitud
            </button>
          </div>
        )}

        {/* RESULTADO: SOLICITUD ENCONTRADA */}
        {trackingData && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* TARJETA SUPERIOR: STATUS STEPPER */}
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Código Verificado</span>
                  <div className="flex items-center gap-3">
                    <h3 className="text-3xl font-mono font-extrabold text-gold-400 tracking-wider">
                      {trackingData.codigo_seguimiento}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      trackingData.estado_solicitud === 'CITADO'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : trackingData.estado_solicitud === 'APROBADA'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : trackingData.estado_solicitud === 'COTIZADO'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    }`}>
                      {trackingData.estado_solicitud}
                    </span>
                  </div>
                </div>

                <div className="text-left sm:text-right text-xs text-zinc-400">
                  <span>Cliente: <strong className="text-white">{trackingData.nombre_cliente}</strong></span>
                  <span className="block text-[11px] text-zinc-500 mt-0.5">
                    Registrado el {new Date(trackingData.fecha_creacion).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* STEPPER VISUAL DE PROGRESO */}
              <div className="pt-8 pb-4">
                <div className="grid grid-cols-3 relative">
                  {/* Línea conectora de fondo */}
                  <div className="absolute top-1/2 left-0 right-0 h-1 bg-white/10 -translate-y-1/2 z-0" />
                  
                  {/* Línea activa */}
                  <div
                    className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-gold-500 to-amber-400 -translate-y-1/2 z-0 transition-all duration-700"
                    style={{
                      width: currentStep === 1 ? '16%' : currentStep === 2 ? '50%' : '100%',
                    }}
                  />

                  {/* PASO 1: PENDIENTE */}
                  <div className="relative z-10 flex flex-col items-center text-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                      currentStep >= 1 ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/30' : 'bg-dark-850 text-zinc-500 border border-white/10'
                    }`}>
                      {currentStep > 1 ? <CheckCircle2 className="w-6 h-6 stroke-[3]" /> : '1'}
                    </div>
                    <span className="text-xs font-bold text-white mt-2">1. Pendiente</span>
                    <span className="text-[10px] text-zinc-400 hidden sm:block">En evaluación técnica</span>
                  </div>

                  {/* PASO 2: COTIZADO */}
                  <div className="relative z-10 flex flex-col items-center text-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                      currentStep >= 2 ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/30' : 'bg-dark-850 text-zinc-500 border border-white/10'
                    }`}>
                      {currentStep > 2 ? <CheckCircle2 className="w-6 h-6 stroke-[3]" /> : '2'}
                    </div>
                    <span className="text-xs font-bold text-white mt-2">2. Cotizado</span>
                    <span className="text-[10px] text-zinc-400 hidden sm:block">Precio & sesiones listos</span>
                  </div>

                  {/* PASO 3: CITADO */}
                  <div className="relative z-10 flex flex-col items-center text-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                      currentStep >= 3 ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/30' : 'bg-dark-850 text-zinc-500 border border-white/10'
                    }`}>
                      {currentStep === 3 ? <CheckCircle2 className="w-6 h-6 stroke-[3]" /> : '3'}
                    </div>
                    <span className="text-xs font-bold text-white mt-2">3. Citado</span>
                    <span className="text-[10px] text-zinc-400 hidden sm:block">Cita en agenda confirmada</span>
                  </div>
                </div>
              </div>
            </div>

            {/* SECCIÓN SI YA FUE COTIZADO O CITADO: TARJETA ECONÓMICA Y TÉCNICA */}
            {trackingData.precio_estimado && (
              <div className="glass-panel rounded-3xl p-6 sm:p-8 border-2 border-gold-500/30 shadow-xl bg-gradient-to-br from-dark-900 to-dark-850">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold-400 mb-4">
                  <DollarSign className="w-4 h-4" />
                  <span>Cotización Económica Emitida por el Estudio</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-6 border-b border-white/10">
                  <div>
                    <span className="text-xs text-zinc-400 block">Precio Estimado</span>
                    <span className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-amber-400 to-gold-500">
                      ${parseFloat(trackingData.precio_estimado).toFixed(2)} USD
                    </span>
                  </div>

                  <div>
                    <span className="text-xs text-zinc-400 block">Número de Sesiones</span>
                    <span className="text-2xl font-bold text-white mt-1 block">
                      {trackingData.numero_sesiones} {trackingData.numero_sesiones === 1 ? 'Sesión' : 'Sesiones'}
                    </span>
                  </div>

                  <div>
                    <span className="text-xs text-zinc-400 block">Tatuador Asignado</span>
                    <span className="text-base font-bold text-white mt-1 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-gold-400" />
                      {trackingData.tatuador_asignado || 'Artista del Estudio'}
                    </span>
                  </div>
                </div>

                {trackingData.observaciones_tecnicas && (
                  <div className="mt-5 p-4 rounded-2xl bg-white/5 border border-white/10">
                    <span className="text-xs font-bold text-gold-400 uppercase tracking-wider block mb-1">
                      Observaciones Técnicas del Artista:
                    </span>
                    <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-light">
                      "{trackingData.observaciones_tecnicas}"
                    </p>
                  </div>
                )}
                {trackingData.estado_solicitud === 'COTIZADO' && (
                  <button
                    type="button"
                    onClick={handleApproveQuote}
                    disabled={approving}
                    className="mt-5 px-5 py-3 rounded-xl font-bold text-sm text-black bg-gradient-to-r from-gold-400 to-amber-500 hover:brightness-110 disabled:opacity-60"
                  >
                    {approving ? 'Aprobando…' : 'Aprobar Cotización'}
                  </button>
                )}
                {trackingData.estado_solicitud === 'APROBADA' && (
                  <p className="mt-5 text-sm text-amber-300">Cotización aprobada. El estudio coordinará tu cita.</p>
                )}
              </div>
            )}

            {/* SECCIÓN SI YA TIENE CITA AGENDADA */}
            {trackingData.fecha_cita_programada && (
              <div className="p-6 sm:p-8 rounded-3xl bg-emerald-950/20 border-2 border-emerald-500/40 shadow-xl">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-2xl bg-emerald-500 text-black">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                      Cita Agendada & Confirmada
                    </span>
                    <h4 className="text-xl sm:text-2xl font-cinzel font-bold text-white mt-1">
                      {new Date(trackingData.fecha_cita_programada).toLocaleDateString('es-ES', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </h4>
                    <p className="text-sm text-emerald-200 mt-1">
                      Hora: {new Date(trackingData.fecha_cita_programada).toLocaleTimeString('es-ES', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })} hs • Tatuador: {trackingData.tatuador_asignado}
                    </p>
                    <p className="text-xs text-zinc-400 mt-2">
                      Lugar: Chakana Ink, Quito, Ecuador.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* DETALLES DE LA IDEA ORIGINAL */}
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10">
              <h4 className="text-sm font-bold uppercase tracking-wider text-zinc-300 mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4 text-gold-400" />
                <span>Detalles de tu Solicitud</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-zinc-300">
                <div className="p-3 rounded-xl bg-white/5">
                  <span className="text-zinc-500 block">Zona del Cuerpo</span>
                  <span className="font-semibold text-white text-sm">{trackingData.zona_cuerpo}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5">
                  <span className="text-zinc-500 block">Dimensiones</span>
                  <span className="font-semibold text-white text-sm">{trackingData.tamano_cm}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5">
                  <span className="text-zinc-500 block">Fecha estimada deseada</span>
                  <span className="font-semibold text-white text-sm">{trackingData.estimated_date ? new Date(`${String(trackingData.estimated_date).slice(0, 10)}T00:00:00`).toLocaleDateString('es-EC') : 'Sin fecha indicada'}</span>
                </div>
              </div>

              <div className="mt-4 p-4 rounded-xl bg-white/5">
                <span className="text-zinc-500 text-xs block mb-1">Descripción de la Idea</span>
                <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed font-light">
                  {trackingData.descripcion_idea}
                </p>
              </div>

              {trackingData.imagen_referencia_url && (
                <div className="mt-4">
                  <span className="text-zinc-500 text-xs block mb-2">Foto de Referencia Adjunta</span>
                  <img
                    src={trackingData.imagen_referencia_url}
                    alt="Referencia"
                    className="w-32 h-32 object-cover rounded-xl border border-white/20"
                  />
                </div>
              )}
            </div>

            {/* ACCIÓN DE CONTACTO POR WHATSAPP */}
            <div className="text-center pt-4">
              <a
                href={`https://wa.me/593995776438?text=Hola%20Chakana%20Ink,%20consulto%20por%20mi%20solicitud%20código%20${trackingData.codigo_seguimiento}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-md shadow-emerald-600/20"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Coordinar detalles de esta solicitud por WhatsApp</span>
              </a>
            </div>

          </div>
        )}

      </div>
    </section>
  );
};

