const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
const API_ROOT = (env.VITE_API_URL || (env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/+$/, '');
const API_BASE_URL = `${API_ROOT}/v1`;
const AI_RECOMMEND_URL = `${API_ROOT}/ai/recommend`;

async function request(url, { token, ...options } = {}) {
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.');
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || payload.errorMessage || 'No se pudo completar la solicitud. Inténtalo de nuevo.');
  }
  return payload;
}

const jsonBody = (body) => JSON.stringify(body);

export const api = {
  async login(email, password) {
    const result = await request(`${API_BASE_URL}/auth/login`, { method: 'POST', body: jsonBody({ email, password }) });
    return result.data;
  },
  async getStyles() { return (await request(`${API_BASE_URL}/estilos`)).data; },
  async getPortfolio(artistId) {
    const query = artistId ? `?tatuador_id=${encodeURIComponent(artistId)}` : '';
    return (await request(`${API_BASE_URL}/portafolio${query}`)).data;
  },
  async getArtists() { return (await request(`${API_BASE_URL}/artistas`)).data; },

  async getAIRecommendation({ descripcion, imagen_url, imagen_base64, zona_cuerpo, tamano_cm }) {
    if (!descripcion?.trim() && !imagen_url && !imagen_base64 && !zona_cuerpo) {
      throw new Error('Selecciona una zona del cuerpo, describe tu idea o adjunta una imagen.');
    }
    const payload = await request(AI_RECOMMEND_URL, {
      method: 'POST',
      body: jsonBody({
        descripcion: typeof descripcion === 'string' ? descripcion : '',
        imagen_url: typeof imagen_url === 'string' && !imagen_url.startsWith('data:image/') ? imagen_url : undefined,
        imagen_base64: imagen_base64 || null,
        zona_cuerpo,
        tamano_cm,
      }),
    });
    const recommendation = payload.data || payload;
    if (recommendation?.tatuador_recomendado) {
      const artist = recommendation.tatuador_recomendado;
      const isStev = artist.nombre?.toLowerCase().includes('stev') || artist.tatuador_id === '22222222-2222-2222-2222-222222222222';
      artist.avatar = artist.foto_url || artist.avatar || (isStev ? '/img/tatuadorstevblack.jpeg' : '/img/adtatuadorjosuink.jpeg');
    }
    return recommendation;
  },

  async submitQuoteRequest(payload) {
    return (await request(`${API_ROOT}/requests`, { method: 'POST', body: jsonBody(payload) })).data;
  },
  async trackRequest(code) {
    const response = await fetch(`${API_ROOT}/requests/seguimiento/${encodeURIComponent(code.trim().toUpperCase())}`);
    if (response.status === 404) return null;
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.message || 'No se pudo consultar el código de seguimiento.');
    return payload.data;
  },
  async approveQuote(code) {
    return (await request(`${API_ROOT}/requests/track/${encodeURIComponent(code.trim().toUpperCase())}/approve`, {
      method: 'POST', body: jsonBody({}),
    })).data;
  },

  async getAdminKPIs(token) { return (await request(`${API_BASE_URL}/admin/kpis`, { token })).data; },
  async getRequests({ estado, tatuadorId } = {}, token, role) {
    const params = new URLSearchParams();
    if (estado && estado !== 'TODOS') params.set('estado', estado);
    if (tatuadorId && role !== 'TATUADOR') params.set('tatuadorId', tatuadorId);
    const path = role === 'TATUADOR' ? '/tatuador/solicitudes' : '/solicitudes';
    return (await request(`${API_BASE_URL}${path}?${params}`, { token })).data;
  },
  async assignArtist(solicitudId, tatuadorId, token) {
    return (await request(`${API_BASE_URL}/solicitudes/${solicitudId}/asignar`, {
      method: 'PATCH', token, body: jsonBody({ tatuador_id: tatuadorId }),
    })).data;
  },
  async submitQuote(payload, token, role) {
    const path = role === 'TATUADOR' ? '/tatuador/cotizaciones' : '/cotizaciones';
    return (await request(`${API_BASE_URL}${path}`, { method: 'POST', token, body: jsonBody(payload) })).data;
  },
  async getArtistSchedule(tatuadorId, token, role) {
    const path = role === 'TATUADOR' ? '/tatuador/citas/agenda' : `/citas/agenda?tatuador_id=${encodeURIComponent(tatuadorId)}`;
    return (await request(`${API_BASE_URL}${path}`, { token })).data;
  },
  async scheduleAppointment(payload, token, role) {
    const path = role === 'TATUADOR' ? '/tatuador/citas' : '/citas';
    return (await request(`${API_BASE_URL}${path}`, { method: 'POST', token, body: jsonBody(payload) })).data;
  },
  async updateAppointmentStatus(citaId, estado_cita, token, role) {
    const path = role === 'TATUADOR' ? `/tatuador/citas/${citaId}/estado` : `/citas/${citaId}/estado`;
    return (await request(`${API_BASE_URL}${path}`, { method: 'PATCH', token, body: jsonBody({ estado_cita }) })).data;
  },
  async getAdminUsers(token) { return (await request(`${API_BASE_URL}/admin/usuarios`, { token })).data; },
  async toggleUserStatus(userId, activo, token) {
    return (await request(`${API_BASE_URL}/admin/usuarios/${userId}/activo`, {
      method: 'PATCH', token, body: jsonBody({ activo }),
    })).data;
  },
  async createPortfolioItem(payload, token) {
    return (await request(`${API_BASE_URL}/portafolio`, { method: 'POST', token, body: jsonBody(payload) })).data;
  },

  async getInventory(token) { return (await request(`${API_ROOT}/inventory`, { token })).data; },
  async createInventoryItem(payload, token) {
    return (await request(`${API_ROOT}/inventory`, { method: 'POST', token, body: jsonBody(payload) })).data;
  },
  async createInventoryMovement(itemId, payload, token) {
    return (await request(`${API_ROOT}/inventory/${itemId}/movements`, { method: 'POST', token, body: jsonBody(payload) })).data;
  },
  async getArtistAvailability(artistId, token) {
    return (await request(`${API_ROOT}/artists/${artistId}/availability`, { token })).data;
  },
  async saveArtistAvailability(artistId, availability, token) {
    return (await request(`${API_ROOT}/artists/${artistId}/availability`, {
      method: 'PUT', token, body: jsonBody({ availability }),
    })).data;
  },
};
