import {
  INITIAL_STYLES,
  INITIAL_ARTISTS,
  INITIAL_PORTFOLIO,
  MOCK_TRACKED_SOLICITUD
} from '../data/initialData.js';

// Base URL explícita dirigida al backend de Express (Puerto 4000)
const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : (typeof process !== 'undefined' ? process.env : {});
const BACKEND_URL = (env?.VITE_BACKEND_URL || env?.BACKEND_URL || 'http://localhost:4000').replace(/\/+$/, '');
const API_BASE_URL = env?.VITE_API_BASE_URL || `${BACKEND_URL}/api/v1`;
const AI_RECOMMEND_URL = `${BACKEND_URL}/api/ai/recommend`;

export const api = {
  /**
   * Obtiene los estilos de tatuaje
   */
  async getStyles() {
    try {
      const res = await fetch(`${API_BASE_URL}/estilos`);
      if (!res.ok) throw new Error('Error al cargar estilos');
      const json = await res.json();
      return json.data || INITIAL_STYLES;
    } catch {
      return INITIAL_STYLES;
    }
  },

  /**
   * Obtiene el catálogo de portafolio
   */
  async getPortfolio() {
    try {
      const res = await fetch(`${API_BASE_URL}/portafolio`);
      if (!res.ok) throw new Error('Error al cargar portafolio');
      const json = await res.json();
      return json.data || INITIAL_PORTFOLIO;
    } catch {
      return INITIAL_PORTFOLIO;
    }
  },

  /**
   * Obtiene el listado de artistas
   */
  async getArtists() {
    try {
      const res = await fetch(`${API_BASE_URL}/artistas`);
      if (!res.ok) throw new Error('Error al cargar artistas');
      const json = await res.json();
      return json.data || INITIAL_ARTISTS;
    } catch {
      return INITIAL_ARTISTS;
    }
  },

  /**
   * Consulta al servicio de IA CLIP para recomendar estilo y tatuador
   */
  async getAIRecommendation({ descripcion, imagen_url, imagen_base64, zona_cuerpo }) {
    if (!descripcion?.trim() && !imagen_url && !imagen_base64 && !zona_cuerpo) {
      throw new Error('Por favor selecciona una zona del cuerpo o especifica tu diseño antes de analizar con la IA.');
    }

    try {
      const res = await fetch(AI_RECOMMEND_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          descripcion,
          imagen_url,
          imagen_base64,
          zona_cuerpo,
        }),
      });

      if (!res.ok) {
        const errorJson = await res.json().catch(() => null);
        throw new Error(errorJson?.message || errorJson?.errorMessage || 'Error en el servicio de IA');
      }
      const json = await res.json();
      let rec = json.data;

      if (!rec && json.match) {
        rec = {
          match: json.match,
          justificacion: json.justificacion,
          justificacion_ia: json.justificacion,
          resena_justificada: json.justificacion,
          tatuador_recomendado: {
            nombre: json.match[0]?.tatuador_nombre,
            avatar: json.match[0]?.tatuador_avatar,
            estilo_especialidad: json.match[0]?.nombre_estilo,
          },
          top_3_estilos: [
            { nombre_estilo: json.match[0]?.nombre_estilo, afinidad_score: json.match[0]?.similitud_score || 0.95 }
          ],
          obras_similares_tatuador: json.match
        };
      }
      if (rec && rec.tatuador_recomendado) {
        const isStev = rec.tatuador_recomendado?.nombre?.toLowerCase().includes('stev') ||
                       rec.tatuador_recomendado?.tatuador_id === '22222222-2222-2222-2222-222222222222';
        rec.tatuador_recomendado.avatar = rec.tatuador_recomendado.foto_url || rec.tatuador_recomendado.avatar ||
          (isStev ? '/img/tatuadorstevblack.jpeg' : '/img/adtatuadorjosuink.jpeg');

      }
      return rec;
    } catch (err) {
      throw err;
    }
  },

  /**
   * Envía una solicitud de cotización (Cliente sin cuenta)
   */
  async submitQuoteRequest(payload) {
    try {
      const res = await fetch(`${API_BASE_URL}/solicitudes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorJson = await res.json();
        throw new Error(errorJson.message || 'Error al enviar solicitud');
      }

      const json = await res.json();
      return json.data;
    } catch (err) {
      console.warn('Usando generador local de código de seguimiento (backend offline):', err.message);
      // Generar código simulado en frontend si el backend no está disponible
      const random4 = Math.floor(1000 + Math.random() * 9000);
      return {
        codigo_seguimiento: `CHK-${random4}`,
        nombre_cliente: payload.nombre_cliente,
        estado: 'PENDIENTE',
        fecha_creacion: new Date().toISOString()
      };
    }
  },

  /**
   * Rastreo de solicitud por código único (ej: CHK-8592)
   */
  async trackRequest(codigo) {
    try {
      const res = await fetch(`${API_BASE_URL}/solicitudes/seguimiento/${encodeURIComponent(codigo.trim().toUpperCase())}`);
      if (!res.ok) {
        if (res.status === 404) return null;
        throw new Error('Error al consultar el código');
      }
      const json = await res.json();
      return json.data;
    } catch {
      if (codigo.trim().toUpperCase() === 'CHK-8592') {
        return MOCK_TRACKED_SOLICITUD;
      }
      return null;
    }
  },

  /**
   * Métricas y KPIs de Administrador
   */
  async getAdminKPIs(token) {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${API_BASE_URL}/admin/kpis`, { headers });
      if (!res.ok) throw new Error('Error al obtener KPIs');
      const json = await res.json();
      return json.data;
    } catch {
      return (await import('../data/initialData.js')).MOCK_KPIS;
    }
  },

  /**
   * Listado de solicitudes para Tatuador o Admin
   */
  async getRequests({ estado, tatuadorId } = {}, token) {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const params = new URLSearchParams();
      if (estado && estado !== 'TODOS') params.append('estado', estado);
      if (tatuadorId) params.append('tatuadorId', tatuadorId);

      const res = await fetch(`${API_BASE_URL}/solicitudes?${params.toString()}`, { headers });
      if (!res.ok) throw new Error('Error al obtener solicitudes');
      const json = await res.json();
      return json.data;
    } catch {
      const mockReqs = (await import('../data/initialData.js')).MOCK_REQUESTS;
      if (tatuadorId) {
        return mockReqs.filter(r => r.tatuador_sugerido_id === tatuadorId);
      }
      if (estado && estado !== 'TODOS') {
        return mockReqs.filter(r => r.estado === estado);
      }
      return mockReqs;
    }
  },

  /**
   * Asignar tatuador a una solicitud (Admin)
   */
  async assignArtist(solicitudId, tatuadorId, token) {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      const res = await fetch(`${API_BASE_URL}/solicitudes/${solicitudId}/asignar`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ tatuador_id: tatuadorId }),
      });
      if (!res.ok) throw new Error('Error al asignar tatuador');
      const json = await res.json();
      return json.data;
    } catch {
      return { id: solicitudId, tatuador_sugerido_id: tatuadorId };
    }
  },

  /**
   * Emitir cotización técnica/económica (Tatuador o Admin)
   */
  async submitQuote(payload, token) {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      const res = await fetch(`${API_BASE_URL}/cotizaciones`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Error al emitir cotización');
      const json = await res.json();
      return json.data;
    } catch {
      return { id: 'cotiz-dummy', ...payload };
    }
  },

  /**
   * Obtener agenda de citas de un tatuador
   */
  async getArtistSchedule(tatuadorId, token) {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${API_BASE_URL}/citas/agenda?tatuador_id=${tatuadorId}`, { headers });
      if (!res.ok) throw new Error('Error al cargar agenda');
      const json = await res.json();
      return json.data;
    } catch {
      const allAppts = (await import('../data/initialData.js')).MOCK_APPOINTMENTS;
      return allAppts.filter(a => a.tatuador_id === tatuadorId);
    }
  },

  /**
   * Agendar cita (Admin o Tatuador)
   */
  async scheduleAppointment(payload, token) {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      const res = await fetch(`${API_BASE_URL}/citas`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errorJson = await res.json();
        throw new Error(errorJson.message || 'Error al agendar cita');
      }
      const json = await res.json();
      return json.data;
    } catch (err) {
      return { id: 'cita-dummy', ...payload };
    }
  },

  /**
   * Actualizar estado de una cita (PROGRAMADA, COMPLETADA, CANCELADA)
   */
  async updateAppointmentStatus(citaId, estado_cita, token) {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      const res = await fetch(`${API_BASE_URL}/citas/${citaId}/estado`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ estado_cita }),
      });
      if (!res.ok) throw new Error('Error al actualizar estado de la cita');
      const json = await res.json();
      return json.data;
    } catch {
      return { id: citaId, estado_cita };
    }
  },

  /**
   * Listar usuarios para Admin
   */
  async getAdminUsers(token) {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${API_BASE_URL}/admin/usuarios`, { headers });
      if (!res.ok) throw new Error('Error al listar usuarios');
      const json = await res.json();
      return json.data;
    } catch {
      return [
        { id: '22222222-2222-2222-2222-222222222222', nombre: 'Stev Black', email: 'stev.black@chakanaink.com', rol: 'ADMIN / TATUADOR', activo: true, avatar: '/img/tatuadorstevblack.jpeg' },
        { id: '33333333-3333-3333-3333-333333333333', nombre: 'Josue Ink', email: 'josue.ink@chakanaink.com', rol: 'TATUADOR', activo: true, avatar: '/img/adtatuadorjosuink.jpeg' },
      ];
    }
  },

  /**
   * Activar/desactivar usuario (Admin)
   */
  async toggleUserStatus(userId, activo, token) {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      const res = await fetch(`${API_BASE_URL}/admin/usuarios/${userId}/activo`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ activo }),
      });
      if (!res.ok) throw new Error('Error al cambiar estado de usuario');
      const json = await res.json();
      return json.data;
    } catch {
      return { id: userId, activo };
    }
  },

  /**
   * Subir nueva obra al portafolio (Admin / Tatuador)
   */
  async createPortfolioItem(payload, token) {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      const res = await fetch(`${API_BASE_URL}/portafolio`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Error al publicar en portafolio');
      const json = await res.json();
      return json.data;
    } catch {
      return { id: 'portafolio-dummy', ...payload };
    }
  }
};

