import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  UploadCloud,
  CheckCircle,
  AlertCircle,
  Image as ImageIcon,
  X,
  Send,
  Camera,
} from 'lucide-react';
import { api } from '../services/api.js';
import { TrackingModal } from './TrackingModal.jsx';

// ─── Helpers de validación ────────────────────────────────────────────────────
const NOMBRE_REGEX   = /^[a-zA-ZáéíóúÁÉÍÓÚàèìòùÀÈÌÒÙäëïöüÄËÏÖÜñÑ\s'-]+$/;
const EMAIL_REGEX    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEFONO_REGEX = /^[+\d\s\-().]{9,20}$/;

function validarNombre(val) {
  if (!val.trim()) return 'Por favor ingresa tu nombre completo.';
  if (!NOMBRE_REGEX.test(val.trim()))
    return 'El nombre solo debe contener letras y espacios, sin números ni símbolos.';
  return null;
}
function validarContacto(val) {
  const v = val.trim();
  if (!v) return 'Por favor ingresa tu número de WhatsApp o correo electrónico.';
  if (EMAIL_REGEX.test(v)) return null;
  if (TELEFONO_REGEX.test(v)) return null;
  return 'Ingresa un correo válido (usuario@dominio.com) o un número de teléfono con mínimo 9 dígitos.';
}

// ─── Componente ───────────────────────────────────────────────────────────────
export const QuoteForm = ({ prefilledData, styles, artists, onGoToTracking }) => {
  const savedForm = (() => {
    try { return JSON.parse(sessionStorage.getItem('chakana.quoteForm') || 'null'); } catch { return null; }
  })();
  const [formData, setFormData] = useState({
    nombre_cliente: '',
    contacto_cliente: '',
    zona_cuerpo: 'Antebrazo interno',
    tamano_cm: '12x8 cm',
    descripcion_idea: '',
    imagen_referencia_url: '',
    estilo_sugerido_id: '',
    tatuador_sugerido_id: '',
    ...savedForm?.formData,
  });

  // Errores inline por campo
  const [fieldErrors, setFieldErrors] = useState({
    nombre_cliente: null,
    contacto_cliente: null,
  });

  const [imagePreview, setImagePreview] = useState(savedForm?.imageBase64 || savedForm?.imagePreview || null);
  const [imageBase64, setImageBase64]   = useState(savedForm?.imageBase64 || null);
  const fileInputRef                    = useRef(null);

  // Estados IA
  const [isAnalyzingAI,    setIsAnalyzingAI]    = useState(false);
  const [aiResult,         setAiResult]         = useState(null);
  const [suggestionApplied, setSuggestionApplied] = useState(false);

  // Estados submit / modal
  const [isSubmitting,       setIsSubmitting]       = useState(false);
  const [errorMessage,       setErrorMessage]       = useState(null);
  const [createdRequestData, setCreatedRequestData] = useState(null);
  const [showModal,          setShowModal]          = useState(false);

  const errorTimeoutRef = useRef(null);

  const showErrorBanner = (msg) => {
    setErrorMessage(msg);
    if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
    errorTimeoutRef.current = setTimeout(() => setErrorMessage(null), 5000);
  };

  useEffect(() => {
    return () => { if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current); };
  }, []);

  useEffect(() => {
    try { sessionStorage.setItem('chakana.quoteForm', JSON.stringify({ formData, imageBase64, imagePreview })); } catch (error) {
      console.warn('No se pudo persistir el formulario de cotización en esta sesión:', error);
    }
  }, [formData, imageBase64, imagePreview]);

  // Prerellenado desde portafolio / artistas
  useEffect(() => {
    if (!prefilledData) return;
    setFormData((prev) => ({
      ...prev,
      descripcion_idea: prefilledData.descripcion
        ? `Inspirado en la pieza "${prefilledData.titulo}": ${prefilledData.descripcion}`
        : prev.descripcion_idea,
      estilo_sugerido_id:  prefilledData.estilo_id   || prev.estilo_sugerido_id,
      tatuador_sugerido_id: prefilledData.tatuador_id || prev.tatuador_sugerido_id,
      imagen_referencia_url: prefilledData.imagen_url || prev.imagen_referencia_url,
      zona_cuerpo: prefilledData.zona_cuerpo || prev.zona_cuerpo,
    }));
    if (prefilledData.imagen_url) setImagePreview(prefilledData.imagen_url);
  }, [prefilledData]);

  // ── Manejo de imagen ────────────────────────────────────────────────────────
  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showErrorBanner('Por favor selecciona un archivo de imagen válido (JPG, PNG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const b64 = ev.target.result;
      setImagePreview(b64);
      setImageBase64(b64);
      setFormData((prev) => ({ ...prev, imagen_referencia_url: b64 }));
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageBase64(null);
    setFormData((prev) => ({ ...prev, imagen_referencia_url: '' }));
    setAiResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ── Motor IA ────────────────────────────────────────────────────────────────
  const triggerAIAnalysis = async ({ imageBase64: imgB64, imageUrl, text, zona } = {}) => {
    const activeText   = text     !== undefined ? text     : formData.descripcion_idea;
    const activeImgUrl = imageUrl !== undefined ? imageUrl : formData.imagen_referencia_url;
    const activeImgB64 = imgB64   !== undefined ? imgB64   : imageBase64;
    const activeZona   = zona     !== undefined ? zona     : formData.zona_cuerpo;

    if (!activeText.trim() && !activeImgUrl && !activeImgB64) {
      showErrorBanner(
        'Por favor escribe una descripción de tu idea o sube una imagen de referencia antes de analizar con la IA.'
      );
      return null;
    }

    setIsAnalyzingAI(true);
    setErrorMessage(null);
    if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
    setSuggestionApplied(false);

    try {
      const recommendation = await api.getAIRecommendation({
        descripcion:    activeText,
        imagen_url:     activeImgUrl,
        imagen_base64:  activeImgB64,
        zona_cuerpo:    activeZona,
      });
      if (recommendation?.top_3_estilos?.length > 0) {
        setAiResult(recommendation);
        return recommendation;
      }
    } catch (err) {
      console.error('Error al consultar IA:', err);
      showErrorBanner(err.message || 'No se pudo completar el análisis de la IA. Intenta de nuevo.');
    } finally {
      setIsAnalyzingAI(false);
    }
    return null;
  };

  const handleZoneChange = (e) => {
    setFormData((prev) => ({ ...prev, zona_cuerpo: e.target.value }));
    if (aiResult) setAiResult(null);
  };

  const handleApplyAISuggestion = () => {
    if (!aiResult) return;
    const topStyle  = aiResult.top_3_estilos?.[0];
    const topArtist = aiResult.tatuador_recomendado;

    let targetStyleId  = topStyle?.estilo_id;
    let targetArtistId = topArtist?.tatuador_id;

    if (topStyle?.nombre_estilo) {
      const m = styles.find(
        (s) => s.id === targetStyleId ||
               s.nombre_estilo.toLowerCase() === topStyle.nombre_estilo.toLowerCase()
      );
      if (m) targetStyleId = m.id;
    }
    if (topArtist?.nombre) {
      const m = artists.find(
        (a) => a.id === targetArtistId ||
               a.nombre.toLowerCase().includes(topArtist.nombre.toLowerCase()) ||
               topArtist.nombre.toLowerCase().includes(a.nombre.toLowerCase())
      );
      if (m) targetArtistId = m.id;
    }

    setFormData((prev) => ({
      ...prev,
      estilo_sugerido_id:   targetStyleId  || prev.estilo_sugerido_id,
      tatuador_sugerido_id: targetArtistId || prev.tatuador_sugerido_id,
    }));
    setSuggestionApplied(true);
    setTimeout(() => setSuggestionApplied(false), 3500);
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validación estricta por campo
    const errNombre   = validarNombre(formData.nombre_cliente);
    const errContacto = validarContacto(formData.contacto_cliente);
    const newFieldErrors = { nombre_cliente: errNombre, contacto_cliente: errContacto };
    setFieldErrors(newFieldErrors);

    if (errNombre || errContacto) {
      showErrorBanner('Por favor corrige los campos marcados en rojo antes de continuar.');
      return;
    }
    if (!formData.descripcion_idea.trim()) {
      showErrorBanner('Por favor describe brevemente la idea de tu tatuaje.');
      return;
    }

    setIsSubmitting(true);
    try {
      let currentAiResult = aiResult;
      if (!currentAiResult) {
        currentAiResult = await triggerAIAnalysis({
          text:        formData.descripcion_idea,
          zona:        formData.zona_cuerpo,
          imageBase64,
          imageUrl:    formData.imagen_referencia_url,
        });
      }

      let finalEstiloId   = formData.estilo_sugerido_id;
      let finalTatuadorId = formData.tatuador_sugerido_id;

      if (!finalEstiloId && currentAiResult?.top_3_estilos?.[0]) {
        const ts  = currentAiResult.top_3_estilos[0];
        const ms  = styles.find(
          (s) => s.id === ts.estilo_id ||
                 s.nombre_estilo?.toLowerCase() === ts.nombre_estilo?.toLowerCase()
        );
        if (ms) finalEstiloId = ms.id;
      }
      if (!finalTatuadorId && currentAiResult?.tatuador_recomendado) {
        const ta = currentAiResult.tatuador_recomendado;
        const ma = artists.find(
          (a) => a.id === ta.tatuador_id ||
                 a.nombre?.toLowerCase().includes(ta.nombre?.toLowerCase()) ||
                 ta.nombre?.toLowerCase().includes(a.nombre?.toLowerCase())
        );
        if (ma) finalTatuadorId = ma.id;
      }

      const result = await api.submitQuoteRequest({
        nombre_cliente:       formData.nombre_cliente,
        contacto_cliente:     formData.contacto_cliente,
        zona_cuerpo:          formData.zona_cuerpo,
        tamano_cm:            formData.tamano_cm,
        descripcion_idea:     formData.descripcion_idea,
        imagen_referencia_url: formData.imagen_referencia_url,
        estilo_sugerido_id:   finalEstiloId   || null,
        tatuador_sugerido_id: finalTatuadorId || null,
      });

      setCreatedRequestData(result);
      setShowModal(true);
    } catch (err) {
      showErrorBanner(err.message || 'Error al enviar la solicitud. Por favor intenta de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Helpers inline ──────────────────────────────────────────────────────────
  const inputBase = 'w-full px-4 py-3 rounded-xl bg-dark-950 border text-white placeholder-zinc-500 focus:ring-1 focus:outline-none transition-colors text-sm';
  const inputOk   = `${inputBase} border-white/10 focus:border-gold-500 focus:ring-gold-500`;
  const inputErr  = `${inputBase} border-red-500/60 focus:border-red-500 focus:ring-red-500`;

  const obras = aiResult?.obras_similares_tatuador ||
                aiResult?.tatuador_recomendado?.obras_similares || [];
  const geminiText = aiResult?.resena_justificada || aiResult?.justificacion_ia;

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <section id="cotizar" className="py-12 sm:py-20 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ENCABEZADO */}
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-400 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sin Registro • Respuesta Rápida</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-cinzel font-bold text-white leading-tight">
            COTIZA TU IDEA DE TATUAJE
          </h2>
          <p className="mt-3 text-zinc-400 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Completa los detalles de tu diseño. Nuestro motor con visión artificial analizará tu referencia estética y zona para conectarte con el mejor artista.
          </p>
        </div>

        {/* CONTENEDOR PRINCIPAL */}
        <div className="glass-panel rounded-3xl border border-white/10 p-5 sm:p-10 shadow-2xl relative overflow-hidden">

          {/* BANNER CARGANDO IA */}
          {isAnalyzingAI && (
            <div className="mb-6 sm:mb-8 p-4 rounded-2xl bg-dark-900 border border-gold-500/40 flex items-center gap-4 animate-pulse">
              <div className="p-3 rounded-xl bg-gold-500/20 text-gold-400 shrink-0">
                <Sparkles className="w-6 h-6 animate-spin" style={{ animationDuration: '3s' }} />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-white">Analizando estética con modelo CLIP + Gemini...</h4>
                <p className="text-xs text-zinc-400 mt-0.5 truncate">Extrayendo vectores de características y buscando similitud en el catálogo.</p>
              </div>
            </div>
          )}

          {/* ── PANEL DE RESULTADO IA ─────────────────────────────────────── */}
          {aiResult && !isAnalyzingAI && (
            <div className="mb-6 sm:mb-8 rounded-2xl bg-gradient-to-b from-dark-900 to-dark-950 border-2 border-gold-500/50 shadow-xl overflow-hidden animate-fadeIn">

              {/* Cabecera: avatar + estilo + botón */}
              <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-gold-500/60 shadow-lg shadow-gold-500/20 shrink-0 bg-dark-950">
                    <img
                      src={
                        aiResult.tatuador_recomendado?.avatar ||
                        (aiResult.tatuador_recomendado?.nombre?.toLowerCase().includes('stev')
                          ? '/img/tatuadorstevblack.jpeg'
                          : '/img/adtatuadorjosuink.jpeg')
                      }
                      alt={aiResult.tatuador_recomendado?.nombre}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-gold-400 flex items-center gap-1.5 flex-wrap">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>Recomendación Inteligente (CLIP + Gemini)</span>
                    </span>
                    <h4 className="text-base sm:text-xl font-cinzel font-bold text-white mt-0.5 leading-tight">
                      Estilo:{' '}
                      <span className="text-gold-400">{aiResult.top_3_estilos[0]?.nombre_estilo}</span>{' '}
                      <span className="text-xs text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30 whitespace-nowrap">
                        {Math.round((aiResult.top_3_estilos[0]?.afinidad_score || 0.90) * 100)}% match
                      </span>
                    </h4>
                    <p className="text-xs sm:text-sm text-zinc-300 mt-1">
                      Artista sugerido:{' '}
                      <strong className="text-white">{aiResult.tatuador_recomendado?.nombre}</strong>{' '}
                      <span className="text-zinc-500">
                        ({aiResult.tatuador_recomendado?.estilo_especialidad || 'Especialista'})
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleApplyAISuggestion}
                  className={`min-h-[44px] px-5 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shrink-0 shadow-lg active:scale-95 w-full sm:w-auto ${
                    suggestionApplied
                      ? 'bg-emerald-500 text-black border border-emerald-400'
                      : 'bg-gold-500 hover:bg-gold-400 text-black'
                  }`}
                >
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{suggestionApplied ? '¡Sugerencia Aplicada!' : 'Aplicar Sugerencia'}</span>
                </button>
              </div>

              {/* ── Justificación técnica de Gemini ── */}
              {geminiText && (
                <div className="mx-4 sm:mx-6 my-4 p-4 sm:p-5 rounded-2xl bg-dark-950/90 border border-gold-500/30 shadow-inner">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-gold-500/15 text-gold-400 shrink-0 mt-0.5 border border-gold-500/20">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] sm:text-[11px] font-bold text-gold-400 uppercase tracking-wider block mb-2">
                        Justificación Técnica de la IA (Gemini):
                      </span>
                      <blockquote className="text-zinc-200 text-xs sm:text-sm font-light leading-relaxed border-l-2 border-gold-500/40 pl-3 italic">
                        "{geminiText}"
                      </blockquote>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Top-3 estilos por afinidad ── */}
              {aiResult.top_3_estilos?.length > 0 && (
                <div className="px-4 sm:px-6 pb-4">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Top afinidades detectadas:</p>
                  <div className="flex flex-wrap gap-2">
                    {aiResult.top_3_estilos.map((es, i) => (
                      <span
                        key={i}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          i === 0
                            ? 'bg-gold-500/20 text-gold-400 border-gold-500/40'
                            : 'bg-white/5 text-zinc-300 border-white/10'
                        }`}
                      >
                        {es.nombre_estilo} — {Math.round((es.afinidad_score || 0) * 100)}%
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Obras similares del portafolio ── */}
              {obras.length > 0 && (
                <div className="px-4 sm:px-6 pb-5 pt-2 border-t border-white/5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-4">
                    <h5 className="text-xs sm:text-sm font-cinzel font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-gold-400 shrink-0" />
                      Obras similares en el portafolio del tatuador
                    </h5>
                    <span className="text-[10px] text-zinc-500 font-mono">Top 3 · similitud cosenoidal</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {obras.slice(0, 3).map((obra, idx) => (
                      <div
                        key={obra.id || idx}
                        className="group/w relative rounded-xl overflow-hidden glass-panel border border-white/10 hover:border-gold-500/50 bg-dark-950/80 p-2 flex flex-col transition-all duration-300 hover:-translate-y-1 shadow-md"
                      >
                        <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-dark-900 mb-2">
                          <img
                            src={obra.imagen_url}
                            alt={obra.titulo}
                            className="w-full h-full object-cover group-hover/w:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-dark-950/90 text-emerald-400 border border-emerald-500/30 backdrop-blur-md">
                            {Math.round((obra.similitud_score || 0.88) * 100)}% sim.
                          </div>
                        </div>
                        <h6 className="text-xs font-bold text-white line-clamp-1 group-hover/w:text-gold-300 transition-colors mb-1.5">
                          {obra.titulo}
                        </h6>
                        <div className="flex flex-wrap gap-1">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gold-500/15 text-gold-400 border border-gold-500/30">
                            {obra.estilo_nombre}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] bg-white/5 text-zinc-300 border border-white/10">
                            {obra.zona_cuerpo}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── FORMULARIO ────────────────────────────────────────────────── */}
          <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6" noValidate>

            {/* Fila 1: Nombre + Contacto */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Nombre */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                  Tu Nombre Completo <span className="text-amber-500">*</span>
                </label>
                <input
                  type="text"
                  autoComplete="name"
                  placeholder="Ej: Camila Vargas"
                  value={formData.nombre_cliente}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormData((p) => ({ ...p, nombre_cliente: val }));
                    setFieldErrors((p) => ({ ...p, nombre_cliente: validarNombre(val) }));
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className={fieldErrors.nombre_cliente ? inputErr : inputOk}
                />
                {fieldErrors.nombre_cliente && (
                  <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {fieldErrors.nombre_cliente}
                  </p>
                )}
              </div>

              {/* Contacto */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                  WhatsApp o Correo <span className="text-amber-500">*</span>
                </label>
                <input
                  type="text"
                  autoComplete="tel email"
                  inputMode="email"
                  placeholder="Ej: +593 987654321 o camila@gmail.com"
                  value={formData.contacto_cliente}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormData((p) => ({ ...p, contacto_cliente: val }));
                    setFieldErrors((p) => ({ ...p, contacto_cliente: validarContacto(val) }));
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className={fieldErrors.contacto_cliente ? inputErr : inputOk}
                />
                {fieldErrors.contacto_cliente && (
                  <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {fieldErrors.contacto_cliente}
                  </p>
                )}
              </div>
            </div>

            {/* Fila 2: Zona + Tamaño */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                  Zona del Cuerpo <span className="text-amber-500">*</span>
                </label>
                <select
                  value={formData.zona_cuerpo}
                  onChange={handleZoneChange}
                  className="w-full px-4 py-3 rounded-xl bg-dark-950 border border-white/10 text-white text-sm focus:border-gold-500 focus:ring-1 focus:ring-gold-500 focus:outline-none"
                >
                  <option value="Antebrazo interno">Antebrazo interno</option>
                  <option value="Antebrazo externo">Antebrazo externo</option>
                  <option value="Brazo superior / Bíceps/Tríceps">Brazo superior / Bíceps/Tríceps</option>
                  <option value="Pecho / Clavícula">Pecho / Clavícula</option>
                  <option value="Hombro / Omóplato">Hombro / Omóplato</option>
                  <option value="Costillas / Torso">Costillas / Torso</option>
                  <option value="Muslo / Pierna">Muslo / Pierna</option>
                  <option value="Pantorrilla / Tobillo">Pantorrilla / Tobillo</option>
                  <option value="Espalda completa / Alta">Espalda completa / Alta</option>
                  <option value="Otra zona">Otra zona</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                  Tamaño Aproximado (cm) <span className="text-amber-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Ej: 15x10 cm ó 12 cm"
                  value={formData.tamano_cm}
                  onChange={(e) => setFormData({ ...formData, tamano_cm: e.target.value })}
                  className={inputOk}
                />
              </div>
            </div>

            {/* Descripción + botón "Analizar texto" */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Descripción Conceptual de tu Idea <span className="text-amber-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    triggerAIAnalysis({
                      text:      formData.descripcion_idea,
                      zona:      formData.zona_cuerpo,
                      imageBase64,
                      imageUrl:  formData.imagen_referencia_url,
                    })
                  }
                  className="min-h-[36px] text-xs text-gold-400 hover:text-gold-300 inline-flex items-center gap-1.5 font-bold px-3 py-1.5 rounded-lg bg-gold-500/10 hover:bg-gold-500/20 border border-gold-500/30 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Analizar texto con IA</span>
                </button>
              </div>
              <textarea
                rows={4}
                placeholder="Cuéntanos los elementos visuales, significado simbólico, si deseas color o solo tinta negra, detalles específicos, etc."
                value={formData.descripcion_idea}
                onChange={(e) => {
                  setFormData({ ...formData, descripcion_idea: e.target.value });
                  if (errorMessage) setErrorMessage(null);
                }}
                className="w-full px-4 py-3 rounded-xl bg-dark-950 border border-white/10 text-white text-sm placeholder-zinc-500 focus:border-gold-500 focus:ring-1 focus:ring-gold-500 focus:outline-none transition-colors resize-none"
              />
            </div>

            {/* Subida de foto */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                Foto de Referencia o Boceto
                <span className="ml-1 text-zinc-500 font-normal normal-case">(Opcional · recomendado para IA multimodal)</span>
              </label>

              {imagePreview ? (
                <div className="rounded-2xl border border-gold-500/40 bg-dark-950 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={imagePreview}
                      alt="Referencia"
                      className="w-20 h-20 object-cover rounded-xl shrink-0 border border-white/10"
                    />
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-gold-400 shrink-0" />
                        Imagen de referencia cargada
                      </span>
                      <span className="text-[11px] text-zinc-400 block mt-0.5">
                        Lista para análisis visual CLIP + Gemini
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    {/* Analizar imagen — botón principal */}
                    <button
                      type="button"
                      onClick={() =>
                        triggerAIAnalysis({
                          text:      formData.descripcion_idea,
                          zona:      formData.zona_cuerpo,
                          imageBase64,
                          imageUrl:  formData.imagen_referencia_url,
                        })
                      }
                      className="min-h-[44px] px-4 py-2.5 text-sm font-bold rounded-xl bg-gold-500 hover:bg-gold-400 text-black transition-colors flex items-center gap-2 shadow-md shadow-gold-500/20"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Analizar imagen con IA</span>
                    </button>
                    {/* Remover imagen */}
                    <button
                      type="button"
                      onClick={removeImage}
                      className="min-h-[44px] min-w-[44px] p-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-colors flex items-center justify-center"
                      title="Remover imagen"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ) : (
                <label className="border-2 border-dashed border-white/20 hover:border-gold-500/60 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center cursor-pointer bg-dark-950/60 hover:bg-dark-950 transition-all group">
                  <div className="p-4 rounded-2xl bg-white/5 text-zinc-400 group-hover:text-gold-400 group-hover:scale-110 transition-all">
                    <UploadCloud className="w-8 h-8" />
                  </div>
                  <span className="text-sm font-semibold text-zinc-200 mt-3 text-center">
                    Haz clic o arrastra una imagen de referencia aquí
                  </span>
                  <span className="text-xs text-zinc-500 mt-1 text-center">
                    Formatos JPG, PNG, WebP — también abre la galería en móvil
                  </span>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs text-gold-400 bg-gold-500/10 border border-gold-500/30 px-3 py-1.5 rounded-full">
                    <Camera className="w-3.5 h-3.5" />
                    Tomar foto o elegir desde galería
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImageFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Selectores: Estilo + Tatuador */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-white/10">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-2">
                  Estilo Preferido <span className="font-normal text-zinc-500">(IA lo sugiere automáticamente)</span>
                </label>
                <select
                  value={formData.estilo_sugerido_id}
                  onChange={(e) => setFormData({ ...formData, estilo_sugerido_id: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-dark-950 border border-white/10 text-zinc-200 text-sm focus:border-gold-500 focus:ring-1 focus:ring-gold-500 focus:outline-none"
                >
                  <option value="">Dejar que el estudio elija el estilo</option>
                  {styles.map((s) => (
                    <option key={s.id} value={s.id}>{s.nombre_estilo}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-2">
                  Tatuador Sugerido <span className="font-normal text-zinc-500">(IA lo recomienda automáticamente)</span>
                </label>
                <select
                  value={formData.tatuador_sugerido_id}
                  onChange={(e) => setFormData({ ...formData, tatuador_sugerido_id: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-dark-950 border border-white/10 text-zinc-200 text-sm focus:border-gold-500 focus:ring-1 focus:ring-gold-500 focus:outline-none"
                >
                  <option value="">Cualquier artista disponible</option>
                  {artists.map((a) => (
                    <option key={a.id} value={a.id}>{a.nombre} ({a.especialidad})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Banner de error global (auto-dismiss 5s) */}
            {errorMessage && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-red-500/15 via-amber-500/10 to-red-500/15 border border-amber-500/40 text-amber-200 text-xs sm:text-sm flex items-start gap-3 shadow-lg animate-fadeIn">
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMessage}</span>
              </div>
            )}

            {/* Botón submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[56px] py-4 rounded-2xl font-bold text-base text-black bg-gradient-to-r from-gold-400 via-amber-500 to-gold-600 hover:brightness-110 active:scale-[0.99] transition-all shadow-xl shadow-gold-500/25 flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>Generando código y registrando solicitud...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    <span>Enviar Solicitud y Obtener Código</span>
                  </>
                )}
              </button>
            </div>

          </form>
        </div>
      </div>

      <TrackingModal
        isOpen={showModal}
        trackingData={createdRequestData}
        onClose={() => setShowModal(false)}
        onGoToTracking={(code) => {
          setShowModal(false);
          onGoToTracking(code);
        }}
      />
    </section>
  );
};