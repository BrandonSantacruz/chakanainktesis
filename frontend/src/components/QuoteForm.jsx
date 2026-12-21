import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  UploadCloud,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Image as ImageIcon,
  X,
  Send,
  Camera,
} from 'lucide-react';
import { api } from '../services/api.js';
import { TrackingModal } from './TrackingModal.jsx';
import { DatePickerInput } from './DatePickerInput.jsx';

// ─── Validación Estricta de Campos ───────────────────────────────────────────
const NOMBRE_STRICT_REGEX = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{3,50}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function readAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.readAsDataURL(blob);
  });
}

async function prepareReferenceImage(file) {
  let image;
  let objectUrl;
  try {
    if (typeof createImageBitmap === 'function') {
      image = await createImageBitmap(file);
    } else {
      objectUrl = URL.createObjectURL(file);
      image = await new Promise((resolve, reject) => {
        const element = new Image();
        element.onload = () => resolve(element);
        element.onerror = () => reject(new Error('No se pudo procesar la imagen seleccionada.'));
        element.src = objectUrl;
      });
    }

    const width = image.width || image.naturalWidth;
    const height = image.height || image.naturalHeight;
    if (Math.max(width, height) <= 1024 && file.size <= 1024 * 1024) {
      return await readAsDataUrl(file);
    }

    const scale = Math.min(1, 1024 / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('No se pudo optimizar la imagen seleccionada.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const compressedBlob = await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('No se pudo comprimir la imagen.')), 'image/jpeg', 0.82);
    });
    return await readAsDataUrl(compressedBlob);
  } finally {
    image?.close?.();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Detecta si una cadena contiene caracteres basura repetitivos o tecleo sin sentido
 */
function esEntradaBasura(str) {
  const s = str.toLowerCase().trim();
  // Rechazar repeticiones consecutivas de 3 o más caracteres iguales (ej: "aaaa", "ffff")
  if (/(.)\1{2,}/.test(s)) return true;
  // Rechazar textos sin ninguna vocal (nombres en español/inglés requieren vocales)
  if (!/[aeiouáéíóú]/.test(s)) return true;
  // Rechazar patrones comunes de tecleo de prueba
  const garbageList = ['fewfewf', 'asdf', 'qwer', 'zxcv', 'hjkl', 'test', 'prueba', 'bla', 'xyz', 'abc'];
  if (garbageList.some(g => s.includes(g))) return true;
  // Rechazar más de 4 consonantes seguidas sin vocales intermedias
  if (/[bcdfghjklmnpqrstvwxyzñ]{4,}/i.test(s)) return true;
  return false;
}

function validarNombre(val) {
  const v = (val || '').trim();
  if (!v) return 'Por favor ingresa tu nombre completo.';
  if (v.length < 3) return 'El nombre debe tener al menos 3 letras.';
  if (v.length > 50) return 'El nombre no debe superar los 50 caracteres.';
  if (!NOMBRE_STRICT_REGEX.test(v)) {
    return 'El nombre solo debe contener letras y espacios (entre 3 y 50 caracteres).';
  }
  if (esEntradaBasura(v)) {
    return 'Por favor ingresa un nombre y apellido válido y real.';
  }
  return null;
}

function validarContacto(val) {
  const v = (val || '').trim();
  if (!v) return 'Por favor ingresa tu número de WhatsApp o correo electrónico.';
  const digits = v.replace(/\D/g, '');
  if (EMAIL_REGEX.test(v)) return null;
  if (/^\+?[\d\s()-]+$/.test(v) && digits.length >= 9 && digits.length <= 15) return null;
  return 'Ingresa un número de WhatsApp válido (mínimo 9 dígitos) o un correo electrónico válido.';
}

function validSize(value) {
  const match = /^\s*(\d+(?:[.,]\d+)?)\s*(?:[x×]\s*(\d+(?:[.,]\d+)?)\s*)?(?:cm)?\s*$/i.exec(value || '');
  return Boolean(match && Number(match[1].replace(',', '.')) > 0 && (!match[2] || Number(match[2].replace(',', '.')) > 0));
}

function localToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

// ─── Componente QuoteForm ─────────────────────────────────────────────────────
export const QuoteForm = ({ prefilledData, styles, artists, onGoToTracking }) => {
  const isDemoAccount = (artist) => {
    const name = String(artist?.nombre || '').trim().toLowerCase();
    const email = String(artist?.email || '').trim().toLowerCase();
    return ['administrador chakana ink', 'tatuador chakana ink'].includes(name)
      || ['admin@chakanaink.com', 'tatuador@chakanaink.com'].includes(email);
  };
  const publicArtists = Array.isArray(artists) ? artists.filter((artist) => artist && !isDemoAccount(artist)) : [];
  const publicStyles = Array.isArray(styles) ? styles : [];
  const savedForm = (() => {
    try { return JSON.parse(sessionStorage.getItem('chakana.quoteForm') || 'null'); } catch { return null; }
  })();
  const [formData, setFormData] = useState({
    nombre_cliente: '',
    contacto_cliente: '',
    zona_cuerpo: 'Antebrazo interno',
    tamano_cm: '12x8 cm',
    estimated_date: '',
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
  const [detailErrors, setDetailErrors] = useState({});

  const [imagePreview, setImagePreview] = useState(savedForm?.imageBase64 || savedForm?.imagePreview || null);
  const [imageBase64, setImageBase64]   = useState(savedForm?.imageBase64 || null);
  const fileInputRef                    = useRef(null);
  const aiResultRef                     = useRef(null);
  const aiResultMobileRef               = useRef(null);

  // Estados de IA
  const [isLoading,         setIsLoading]         = useState(false);
  const [isAnalyzingAI,     setIsAnalyzingAI]     = useState(false);
  const [aiProgressMessage, setAiProgressMessage] = useState('');
  const [aiElapsed, setAiElapsed] = useState(0);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [aiResult,          setAiResult]          = useState(null);
  const [suggestionApplied, setSuggestionApplied] = useState(false);

  // Variables de zona y descripción para enlace directo y depuración
  const zona_cuerpo = formData.zona_cuerpo;
  const descripcion = formData.descripcion_idea;

  // Estados de envío y modal
  const [isSubmitting,       setIsSubmitting]       = useState(false);
  const [errorMessage,       setErrorMessage]       = useState(null);
  const [createdRequestData, setCreatedRequestData] = useState(null);
  const [showModal,          setShowModal]          = useState(false);

  const errorTimeoutRef = useRef(null);
  const aiProgressTimeoutRef = useRef(null);
  const aiElapsedIntervalRef = useRef(null);

  const showErrorBanner = (msg) => {
    setErrorMessage(msg);
    if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
    errorTimeoutRef.current = setTimeout(() => {
      setErrorMessage(null);
    }, 7000);
  };

  useEffect(() => {
    return () => {
      if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!aiResult) return;
    const frame = requestAnimationFrame(() => {
      const target = window.matchMedia?.('(min-width: 1024px)').matches
        ? aiResultRef.current
        : aiResultMobileRef.current;
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [aiResult]);

  useEffect(() => {
    try { sessionStorage.setItem('chakana.quoteForm', JSON.stringify({ formData, imageBase64, imagePreview })); } catch (error) {
      console.warn('No se pudo persistir el formulario de cotización en esta sesión:', error);
    }
  }, [formData, imageBase64, imagePreview]);

  // Sincronizar datos prellenados desde portafolio o artistas
  useEffect(() => {
    if (!prefilledData) return;
    setFormData((prev) => ({
      ...prev,
      descripcion_idea: prefilledData.descripcion
        ? `Inspirado en la pieza "${prefilledData.titulo}": ${prefilledData.descripcion}`
        : prev.descripcion_idea,
      estilo_sugerido_id:   prefilledData.estilo_id   || prev.estilo_sugerido_id,
      tatuador_sugerido_id: prefilledData.tatuador_id || prev.tatuador_sugerido_id,
      imagen_referencia_url: prefilledData.imagen_url || prev.imagen_referencia_url,
      zona_cuerpo: prefilledData.zona_cuerpo || prev.zona_cuerpo,
    }));
    if (prefilledData.imagen_url) setImagePreview(prefilledData.imagen_url);
  }, [prefilledData]);

  // ── Conversión automática de imagen a Base64 con FileReader ─────────────────
  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      e.target.value = '';
      setDetailErrors((current) => ({ ...current, image: 'La imagen no puede superar 10 MB. Selecciona un archivo más pequeño.' }));
      return;
    }
    setDetailErrors((current) => ({ ...current, image: '' }));

    if (!file.type.startsWith('image/')) {
      showErrorBanner('Por favor selecciona un archivo de imagen válido (JPG, PNG, WebP).');
      return;
    }

    setIsProcessingImage(true);
    try {
      const b64 = await prepareReferenceImage(file);
      setImagePreview(b64);
      setImageBase64(b64);
      setFormData((prev) => ({ ...prev, imagen_referencia_url: b64 }));
      if (errorMessage) setErrorMessage(null);
    } catch (error) {
      showErrorBanner(error.message || 'No se pudo preparar la imagen de referencia.');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageBase64(null);
    setFormData((prev) => ({ ...prev, imagen_referencia_url: '' }));
    setAiResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ── 2. MANEJADOR ASÍNCRONO DE ANÁLISIS DE IA CON EVENT PREVENT DEFAULT ─────────
  const handleAnalyzeAI = async (e) => {
    e?.preventDefault?.();
    console.log("Iniciando análisis...", { zona_cuerpo, descripcion, hasImage: !!imageBase64 });

    setIsLoading(true);
    setIsAnalyzingAI(true);
    setAiElapsed(0);
    if (aiElapsedIntervalRef.current) clearInterval(aiElapsedIntervalRef.current);
    aiElapsedIntervalRef.current = window.setInterval(() => setAiElapsed((seconds) => seconds + 1), 1000);
    setAiProgressMessage(imageBase64 ? 'Analizando estilo y paleta...' : 'Analizando tu idea y la zona elegida...');
    if (aiProgressTimeoutRef.current) clearTimeout(aiProgressTimeoutRef.current);
    aiProgressTimeoutRef.current = window.setTimeout(() => {
      setAiProgressMessage('Buscando referencias similares en el portafolio...');
    }, 1100);
    setErrorMessage(null);
    if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
    setSuggestionApplied(false);

    try {
      const resultData = await api.getAIRecommendation({
        zona_cuerpo: formData.zona_cuerpo,
        descripcion: String(formData.descripcion_idea || '').trim(),
        tamano_cm: formData.tamano_cm,
        imagen_base64: imageBase64 || null,
      });
      setAiResult(resultData);
      setErrorMessage(null);
      return resultData;
    } catch (err) {
      console.error('Error al analizar con IA:', err);
      setAiResult(null);
      setErrorMessage(err.message || 'No pudimos preparar tu recomendación en este momento.');
      return null;
    } finally {
      setIsLoading(false);
      setIsAnalyzingAI(false);
      if (aiProgressTimeoutRef.current) clearTimeout(aiProgressTimeoutRef.current);
      aiProgressTimeoutRef.current = null;
      setAiProgressMessage('');
      clearInterval(aiElapsedIntervalRef.current);
      aiElapsedIntervalRef.current = null;
    }
  };

  // Alias para retrocompatibilidad
  const triggerAIAnalysis = handleAnalyzeAI;

  const handleZoneChange = (e) => {
    const newZone = e.target.value;
    setFormData((prev) => ({ ...prev, zona_cuerpo: newZone }));
    if (aiResult) setAiResult(null);
    if (errorMessage) setErrorMessage(null);
  };

  const handleApplyAISuggestion = () => {
    if (!aiResult) return;
    const topStyle = aiResult.top_3_estilos?.[0];
    const topArtist = aiResult.tatuador_recomendado;

    let targetStyleId = topStyle?.estilo_id;
    let targetArtistId = topArtist?.tatuador_id;

    if (topStyle?.nombre_estilo) {
      const m = publicStyles.find(
        (s) => s.id === targetStyleId ||
               s.nombre_estilo.toLowerCase() === topStyle.nombre_estilo.toLowerCase()
      );
      if (m) targetStyleId = m.id;
    }

    if (topArtist?.nombre) {
      const m = publicArtists.find(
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

  // ── Envío del Formulario con Validación Estricta ────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || isProcessingImage) return;
    setErrorMessage(null);

    const errNombre   = validarNombre(formData.nombre_cliente);
    const errContacto = validarContacto(formData.contacto_cliente);
    setFieldErrors({ nombre_cliente: errNombre, contacto_cliente: errContacto });

    if (errNombre || errContacto) {
      showErrorBanner('Por favor corrige los campos marcados en rojo antes de enviar tu solicitud.');
      return;
    }
    const details = {
      size: validSize(formData.tamano_cm) ? '' : 'Ingresa un tamaño positivo en centímetros, por ejemplo 12x8 cm.',
      date: formData.estimated_date && formData.estimated_date < localToday() ? 'La fecha estimada no puede ser anterior a hoy.' : '',
    };
    setDetailErrors(details);
    if (details.size || details.date) return;

    setIsSubmitting(true);
    try {
      let currentAiResult = aiResult;
      if (!currentAiResult) {
        currentAiResult = await triggerAIAnalysis();
      }

      let finalEstiloId   = formData.estilo_sugerido_id;
      let finalTatuadorId = formData.tatuador_sugerido_id;

      if (!finalEstiloId && currentAiResult?.top_3_estilos?.[0]) {
        const ts = currentAiResult.top_3_estilos[0];
        const ms = publicStyles.find(
          (s) => s.id === ts.estilo_id ||
                 s.nombre_estilo?.toLowerCase() === ts.nombre_estilo?.toLowerCase()
        );
        if (ms) finalEstiloId = ms.id;
      }

      if (!finalTatuadorId && currentAiResult?.tatuador_recomendado) {
        const ta = currentAiResult.tatuador_recomendado;
        const ma = publicArtists.find(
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
        estimated_date:       formData.estimated_date || null,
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

  // Helper de clases para inputs
  const inputBase = 'w-full px-4 py-3 rounded-xl bg-dark-950 border text-white placeholder-zinc-500 focus:ring-1 focus:outline-none transition-colors text-sm';
  const inputOk   = `${inputBase} border-white/10 focus:border-gold-500 focus:ring-gold-500`;
  const inputErr  = `${inputBase} border-red-500/60 focus:border-red-500 focus:ring-red-500 bg-red-950/10`;

  // Datos para renderizar la recomendación
  const topObra = aiResult?.match?.[0] ||
                  aiResult?.obras_similares_tatuador?.[0] ||
                  aiResult?.tatuador_recomendado?.obras_similares?.[0];
  const topTatuador = aiResult?.tatuador_recomendado;
  const topEstiloNombre = aiResult?.top_3_estilos?.[0]?.nombre_estilo || topObra?.nombre_estilo || 'Neotradicional';
  const justificacionTexto = aiResult?.justificacion || aiResult?.resena_justificada || aiResult?.justificacion_ia;
  const obrasZona = aiResult?.obras_zona || aiResult?.obras_similares_tatuador || [];
  const obrasAlternativas = obrasZona.filter((piece) => (piece.id || piece.portafolio_id) !== topObra?.id);
  const handleSelectZoneArtwork = (piece) => {
    const artistName = piece.tatuador_nombre || topTatuador?.nombre || '';
    const artistAvatar = artistName.toLowerCase().includes('stev') ? '/img/tatuadorstevblack.jpeg' : '/img/adtatuadorjosuink.jpeg';
    const selectedMatch = {
      ...piece,
      id: piece.id || piece.portafolio_id,
      nombre_estilo: piece.estilo_nombre || piece.nombre_estilo || topEstiloNombre,
      tatuador_id: piece.tatuador_id || topTatuador?.tatuador_id,
      tatuador_nombre: artistName,
    };
    setAiResult((current) => ({
      ...current,
      match: [selectedMatch],
      obra_referencia: selectedMatch,
      estilo_recomendado: selectedMatch.nombre_estilo,
      estilo_id: piece.estilo_id || current?.estilo_id,
      tatuador_id: selectedMatch.tatuador_id,
      top_3_estilos: [{ estilo_id: selectedMatch.estilo_id, nombre_estilo: selectedMatch.nombre_estilo, afinidad_score: piece.similitud_score || 0.9 }],
      tatuador_recomendado: {
        ...current?.tatuador_recomendado,
        tatuador_id: selectedMatch.tatuador_id,
        nombre: artistName,
        avatar: artistAvatar,
        estilo_especialidad: selectedMatch.nombre_estilo,
      },
    }));
  };

  const aiRecommendationCard = aiResult && !isLoading && !isAnalyzingAI ? (
    <div className="rounded-3xl bg-gradient-to-b from-dark-900 via-dark-850 to-dark-900 border-2 border-gold-500/50 shadow-2xl p-5 sm:p-7 animate-fadeIn">
      <div className="flex items-center gap-2 text-gold-400 text-xs font-bold uppercase tracking-wider pb-4 border-b border-white/10 mb-5">
        <Sparkles className="w-4 h-4" /><span>Recomendación de Chakana Ink</span>
      </div>
      <div className="rounded-2xl glass-panel border border-gold-500/30 bg-dark-950 p-4 shadow-xl">
        <div className="relative overflow-hidden bg-dark-900 mb-4">
          <img src={topObra?.imagen_url || aiResult?.obra_referencia?.imagen_url || '/img/antebrazointerno1.jpeg'} alt={topObra?.titulo || 'Obra recomendada'} className="h-64 sm:h-72 w-full object-cover rounded-xl" />
          <div className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-mono font-bold bg-dark-950/90 text-emerald-400 border border-emerald-500/40">
            {Math.round((topObra?.similitud_score || aiResult?.top_3_estilos?.[0]?.afinidad_score || 0.92) * 100)}% de coincidencia
          </div>
        </div>
        <div className="mb-4 space-y-3">
          <div className="min-w-0">
            <span className="text-[11px] uppercase tracking-widest text-gold-400 font-bold block">{topEstiloNombre}</span>
            <h4 className="text-lg sm:text-xl font-cinzel font-bold text-white mt-1">{topObra?.titulo || 'Pieza recomendada'}</h4>
            <p className="text-xs text-zinc-400 mt-1">{topObra?.zona_cuerpo || formData.zona_cuerpo}</p>
          </div>
          <button type="button" onClick={handleApplyAISuggestion} className={`px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-2 shrink-0 shadow-lg ${suggestionApplied ? 'bg-emerald-500 text-black' : 'bg-gold-500 hover:bg-gold-400 text-black'}`}>
            <CheckCircle className="w-4 h-4" /><span>{suggestionApplied ? '¡Aplicada!' : 'Aplicar sugerencia'}</span>
          </button>
        </div>
        <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-4">
          <img src={topTatuador?.foto_url || topTatuador?.avatar || '/img/tatuadorstevblack.jpeg'} alt={topTatuador?.nombre || 'Artista recomendado'} className="w-20 h-20 rounded-full object-cover border-2 border-gold-500/50" />
          <div className="min-w-0">
            <span className="text-[10px] uppercase tracking-widest text-gold-400 font-bold block">Artista recomendado</span>
            <span className="text-lg font-bold text-white block truncate">{topTatuador?.nombre || 'Artista Chakana Ink'}</span>
            <span className="text-xs text-zinc-400 block truncate">{topTatuador?.estilo_especialidad || topTatuador?.especialidad || topEstiloNombre}</span>
          </div>
        </div>
      </div>
      <div className="mt-5 rounded-2xl bg-gradient-to-br from-dark-900 via-dark-850 to-dark-950 border border-gold-500/40 p-5 shadow-xl">
        <div className="flex items-center gap-2 mb-3"><Sparkles className="w-5 h-5 text-gold-400" /><h5 className="text-sm sm:text-base font-cinzel font-bold text-white">Asesoría personalizada</h5></div>
        {justificacionTexto && <blockquote className="my-3 p-4 rounded-xl bg-dark-950/80 border-l-4 border-gold-500 text-zinc-200 text-sm font-light leading-relaxed italic">“{justificacionTexto}”</blockquote>}
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-gold-500/20 text-gold-400 border border-gold-500/50">{topEstiloNombre}</span>
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-zinc-300 border border-white/10">📍 {formData.zona_cuerpo}</span>
        </div>
      </div>
      {obrasAlternativas.length > 0 && <div className="mt-6 pt-5 border-t border-white/10">
        <span className="text-xs font-bold text-gold-400 uppercase tracking-wider block mb-3">Diseños similares de lo que buscas</span>
        <div className="grid grid-cols-2 gap-3">
          {obrasAlternativas.map((piece, index) => <button key={piece.id || piece.portafolio_id || `${piece.titulo}-${index}`} type="button" onClick={() => handleSelectZoneArtwork(piece)} className="group/w relative rounded-xl overflow-hidden glass-panel border border-white/10 hover:border-gold-500/50 bg-dark-950/80 p-2 flex flex-col text-left transition-all shadow-md">
            <img src={piece.imagen_url} alt={piece.titulo || 'Diseño de tatuaje'} className="w-full aspect-[4/3] object-cover rounded-lg" />
            <span className="text-xs font-bold text-white mt-2 line-clamp-2">{piece.titulo}</span>
            <span className="text-[10px] text-zinc-400 mt-1">{piece.tatuador_nombre} · {piece.estilo_nombre}</span>
          </button>)}
        </div>
      </div>}
    </div>
  ) : null;

  return (
    <section id="cotizar" className="py-12 sm:py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ENCABEZADO */}
          <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-400 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sin Registro • Asesoría personalizada</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-cinzel font-bold text-white leading-tight">
            COTIZA TU IDEA
          </h2>
          <p className="mt-3 text-zinc-400 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Cuéntanos tu idea o sube una referencia visual y te recomendaremos la mejor pieza y artista de autor para tu piel.
          </p>
        </div>

        {/* CONTENEDOR PRINCIPAL */}
        <div className="glass-panel rounded-3xl border border-white/10 p-5 sm:p-10 shadow-2xl relative">

          {/* BANNER CARGANDO IA */}
          {isAnalyzingAI && (
            <div className="mb-6 sm:mb-8 p-4 rounded-2xl bg-dark-900 border border-gold-500/40 flex items-center gap-4 animate-pulse">
              <div className="p-3 rounded-xl bg-gold-500/20 text-gold-400 shrink-0">
                <Sparkles className="w-6 h-6 animate-spin" style={{ animationDuration: '3s' }} />
              </div>
              <div className="min-w-0">
                <h4 role="status" className="text-sm font-bold text-white">{aiProgressMessage || 'Preparando tu recomendación...'} <span className="text-gold-400">· {aiElapsed}s</span></h4>
                <p className="text-xs text-zinc-400 mt-0.5 truncate">
                  Revisando tu idea y la zona elegida para encontrar opciones que conecten contigo.
                </p>
              </div>
            </div>
          )}

          {/* ── FORMULARIO ────────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handleSubmit} className={`${aiResult ? 'lg:col-span-7' : 'lg:col-span-12'} flex flex-col space-y-5 sm:space-y-6 min-w-0`} noValidate>

            {/* Fila 1: Nombre + Contacto con Validación Estricta */}
            <div className="order-3">
              <h3 className="text-sm font-bold text-gold-400 uppercase tracking-wider mb-4">3. Tus Datos</h3>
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
                  <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1 font-medium">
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
                  <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {fieldErrors.contacto_cliente}
                  </p>
                )}
              </div>
              </div>
            </div>

            {/* Fila 2: Zona del Cuerpo + Tamaño + Botón Analizar con IA */}
            <div className="order-2">
              <h3 className="text-sm font-bold text-gold-400 uppercase tracking-wider mb-4">2. Zona, Tamaño y Fecha Estimada</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div>
                <div className="mb-2 flex flex-col gap-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                    Zona del Cuerpo <span className="text-amber-500">*</span>
                  </label>
                  <span className="text-[10px] leading-relaxed text-zinc-400">
                    Cuéntanos tu idea para recibir una recomendación
                  </span>
                </div>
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
                {detailErrors.size && <p role="alert" className="mt-1 text-xs text-red-300">{detailErrors.size}</p>}
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">Fecha estimada deseada</label>
                <DatePickerInput
                  type="date"
                  min={localToday()}
                  value={formData.estimated_date || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, estimated_date: e.target.value }))}
                  className={inputOk}
                />
                {detailErrors.date && <p role="alert" className="mt-1 text-xs text-red-300">{detailErrors.date}</p>}
              </div>
              </div>
            </div>

            {/* ── CAJA DE ALERTA CLARA ARRIBA DEL BOTÓN DE IA (Error 400 / Contradicción Gemini) ── */}
            {errorMessage && (
              <div
                role="alert"
                className="order-1 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-red-500/20 via-amber-500/15 to-red-500/20 border-2 border-red-500/60 shadow-xl shadow-red-950/40 text-amber-100 flex items-start justify-between gap-4 animate-fadeIn"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="p-2.5 rounded-xl bg-red-500/20 text-red-400 border border-red-500/40 shrink-0 mt-0.5">
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-bold text-xs uppercase tracking-wider text-red-300 flex items-center gap-2">
                      <span>Revisemos juntos la zona y la idea</span>
                    </h5>
                    <p className="mt-1 text-xs sm:text-sm text-zinc-100 leading-relaxed font-normal">
                      {errorMessage}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage(null);
                    if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
                  }}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-red-400 hover:text-white transition-colors shrink-0 cursor-pointer"
                  title="Cerrar advertencia"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Descripción + Botón Analizar con IA Habilitado por Zona */}
            <div className="order-1">
              <h3 className="text-sm font-bold text-gold-400 uppercase tracking-wider mb-4">1. Tu idea y referencia</h3>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Descripción Conceptual de tu Idea <span className="text-zinc-500 font-normal">(Opcional)</span>
                </label>

              </div>

              <textarea
                rows={4}
                placeholder="Cuéntanos qué te inspira, qué símbolos imaginas y si prefieres color o sombras. Si aún no tienes una idea definida, te mostraremos opciones para la zona que elegiste."
                value={formData.descripcion_idea}
                onChange={(e) => {
                  setFormData({ ...formData, descripcion_idea: e.target.value });
                  if (errorMessage) setErrorMessage(null);
                }}
                className="w-full px-4 py-3 rounded-xl bg-dark-950 border border-white/10 text-white text-sm placeholder-zinc-500 focus:border-gold-500 focus:ring-1 focus:ring-gold-500 focus:outline-none transition-colors resize-none"
              />


            </div>

            {/* Referencia visual del cliente */}
            <div className="order-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                Foto de Referencia o Boceto
                <span className="ml-1 text-zinc-500 font-normal normal-case">(Opcional)</span>
              </label>
              {detailErrors.image && <p role="alert" className="mb-2 text-xs text-red-300">{detailErrors.image}</p>}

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
                        Referencia lista
                      </span>
                      <span className="text-[11px] text-zinc-400 block mt-0.5">
                        La tendremos en cuenta para tu recomendación en {formData.zona_cuerpo}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={removeImage}
                      className="min-h-[44px] min-w-[44px] p-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-colors flex items-center justify-center cursor-pointer"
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
                    {isProcessingImage ? 'Optimizando tu imagen...' : 'Haz clic o arrastra una imagen de referencia aquí'}
                  </span>
                  <span className="text-xs text-zinc-500 mt-1 text-center">
                    Subir foto de referencia o boceto — Formatos JPG, PNG o WebP
                  </span>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs text-gold-400 bg-gold-500/10 border border-gold-500/30 px-3 py-1.5 rounded-full">
                    <Camera className="w-3.5 h-3.5" />
                    Elegir desde galería o tomar foto
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div className="order-1">
              <button type="button" disabled={!formData.zona_cuerpo || isLoading || isAnalyzingAI || isProcessingImage} onClick={handleAnalyzeAI} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-black shadow-md shadow-gold-500/20 transition-colors hover:bg-gold-400 disabled:opacity-50">
                <Sparkles className="h-4 w-4" />{isAnalyzingAI ? 'Preparando recomendación…' : 'Obtener recomendación'}
              </button>
            </div>

            {aiRecommendationCard && <div ref={aiResultMobileRef} className="order-1 lg:hidden scroll-mt-24">{aiRecommendationCard}</div>}

            {/* Selectores: Estilo + Tatuador */}
            <div className="order-2 grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-white/10">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-2">
                  Estilo Preferido <span className="font-normal text-zinc-500">(te ayudaremos a elegirlo)</span>
                </label>
                <select
                  value={formData.estilo_sugerido_id}
                  onChange={(e) => setFormData({ ...formData, estilo_sugerido_id: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-dark-950 border border-white/10 text-zinc-200 text-sm focus:border-gold-500 focus:ring-1 focus:ring-gold-500 focus:outline-none"
                >
                  <option value="">Dejar que el estudio elija el estilo</option>
                  {publicStyles.map((s) => (
                    <option key={s.id} value={s.id}>{s.nombre_estilo}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-2">
                  Tatuador Sugerido <span className="font-normal text-zinc-500">(según tu idea y estilo)</span>
                </label>
                <select
                  value={formData.tatuador_sugerido_id}
                  onChange={(e) => setFormData({ ...formData, tatuador_sugerido_id: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-dark-950 border border-white/10 text-zinc-200 text-sm focus:border-gold-500 focus:ring-1 focus:ring-gold-500 focus:outline-none"
                >
                  <option value="">Cualquier artista disponible</option>
                  {publicArtists.map((a) => (
                    <option key={a.id} value={a.id}>{a.nombre} ({a.especialidad || (Array.isArray(a.especialidades) ? a.especialidades.map((item) => item.nombre_estilo).filter(Boolean).join(', ') : 'Artista')})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Botón Submit Oficial */}
            <div className="order-3 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[56px] py-4 rounded-2xl font-bold text-base text-black bg-gradient-to-r from-gold-400 via-amber-500 to-gold-600 hover:brightness-110 active:scale-[0.99] transition-all shadow-xl shadow-gold-500/25 flex items-center justify-center gap-3 disabled:opacity-50 cursor-pointer"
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
          {aiRecommendationCard && <aside ref={aiResultRef} className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24 lg:self-start min-w-0 scroll-mt-24">{aiRecommendationCard}</aside>}
          </div>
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

export default QuoteForm;
