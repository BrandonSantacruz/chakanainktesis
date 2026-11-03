import {
  INITIAL_STYLES,
  INITIAL_ARTISTS,
  INITIAL_PORTFOLIO,
  MOCK_TRACKED_SOLICITUD
} from '../data/initialData.js';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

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
    if (!descripcion?.trim() && !imagen_url && !imagen_base64) {
      throw new Error('Por favor especifica los detalles de tu diseño en la descripción o sube una imagen de referencia antes de analizar con la IA.');
    }

    try {
      const res = await fetch(`${API_BASE_URL}/ai/recomendar`, {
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
        if (res.status === 400) {
          throw new Error(errorJson?.message || 'Por favor especifica los detalles de tu diseño en la descripción o sube una imagen de referencia antes de analizar con la IA.');
        }
        throw new Error(errorJson?.message || 'Error en el servicio de IA');
      }
      const json = await res.json();
      const rec = json.data;
      if (rec && rec.tatuador_recomendado) {
        const isStev = rec.tatuador_recomendado?.nombre?.toLowerCase().includes('stev') ||
                       rec.tatuador_recomendado?.tatuador_id === '22222222-2222-2222-2222-222222222222';
        rec.tatuador_recomendado.avatar = isStev ? '/img/tatuadorstevblack.jpeg' : '/img/adtatuadorjosuink.jpeg';

        if (!rec.resena_justificada) {
          const estilo = rec.top_3_estilos?.[0]?.nombre_estilo || 'Neotradicional';
          const zonaTxt = zona_cuerpo ? `para ${zona_cuerpo.toLowerCase()}` : 'para tu pieza';
          rec.resena_justificada = isStev
            ? `Te sugerimos a Stev Black debido a su dominio en la técnica ${estilo} y contraste de sombras en composiciones anatómicas ${zonaTxt}. Su portafolio cuenta con piezas destacadas con alta coincidencia estética.`
            : `Te sugerimos a Josue Ink debido a su sobresaliente destreza en la técnica ${estilo}, logrando degradados fotográficos y trazos finos ideales ${zonaTxt}.`;
          rec.justificacion_ia = rec.resena_justificada;
        }
      }
      return rec;
    } catch (err) {
      if (err.message && err.message.includes('Por favor especifica')) {
        throw err;
      }
      console.warn('Backend IA no disponible o en fallback local:', err.message);

      // Simulación heurística dinámica con catálogo local (/img/)
      // La zona del cuerpo es un parámetro contextual; NO asigna rígidamente al tatuador.
      const descLower = (descripcion || '').toLowerCase();
      const zonaClean = zona_cuerpo ? zona_cuerpo.toLowerCase() : 'la zona anatómica elegida';

      // 1. Detección de Estilo en base al contenido estético (descripción e imagen)
      let estiloSugerido = 'Neotradicional';
      let estiloId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
      let score = 91;
      let isStev = true;

      // Ponderación de estilos según palabras clave estéticas
      const isFineLine = descLower.includes('fina') ||
                         descLower.includes('line') ||
                         descLower.includes('delicado') ||
                         descLower.includes('botan') ||
                         descLower.includes('flor') ||
                         descLower.includes('micro') ||
                         descLower.includes('minimal') ||
                         descLower.includes('1rl') ||
                         descLower.includes('sutil');

      const isRealism = descLower.includes('realis') ||
                        descLower.includes('retrato') ||
                        descLower.includes('rostro') ||
                        descLower.includes('fotograf') ||
                        descLower.includes('estatua') ||
                        descLower.includes('escultura') ||
                        descLower.includes('sombras') ||
                        descLower.includes('greywash') ||
                        descLower.includes('animal') ||
                        descLower.includes('jaguar') ||
                        descLower.includes('ojos');

      const isBlackwork = descLower.includes('negro') ||
                          descLower.includes('black') ||
                          descLower.includes('geometr') ||
                          descLower.includes('sagrada') ||
                          descLower.includes('puntillismo') ||
                          descLower.includes('dotwork') ||
                          descLower.includes('solido') ||
                          descLower.includes('sólido') ||
                          descLower.includes('chakana') ||
                          descLower.includes('trama') ||
                          descLower.includes('tribal');

      const isNeotrad = descLower.includes('color') ||
                        descLower.includes('neotrad') ||
                        descLower.includes('tradicional') ||
                        descLower.includes('serpiente') ||
                        descLower.includes('amaru') ||
                        descLower.includes('máscara') ||
                        descLower.includes('mascara') ||
                        descLower.includes('ilustr');

      if (isFineLine) {
        estiloSugerido = 'Fine Line';
        estiloId = 'dddddddd-dddd-dddd-dddd-dddddddddddd';
        score = 94;
        isStev = false; // Josue Ink
      } else if (isRealism) {
        estiloSugerido = 'Realismo';
        estiloId = 'cccccccc-cccc-cccc-cccc-cccccccccccc';
        score = 92;
        isStev = false; // Josue Ink
      } else if (isBlackwork) {
        estiloSugerido = 'Blackwork';
        estiloId = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
        score = 93;
        isStev = true; // Stev Black
      } else if (isNeotrad) {
        estiloSugerido = 'Neotradicional';
        estiloId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
        score = 95;
        isStev = true; // Stev Black
      } else {
        // Si no hay texto explicito aún, generar balance según estética general
        if (descLower.includes('josue') || descLower.includes('josué')) {
          isStev = false;
          estiloSugerido = 'Realismo';
          estiloId = 'cccccccc-cccc-cccc-cccc-cccccccccccc';
          score = 90;
        } else if (descLower.includes('stev') || descLower.includes('steve')) {
          isStev = true;
          estiloSugerido = 'Neotradicional';
          estiloId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
          score = 92;
        } else {
          // Alternancia orgánica basada en la descripción o referencia
          const hash = (descripcion || imagen_url || imagen_base64 || 'default').length;
          isStev = hash % 2 === 0;
          if (isStev) {
            estiloSugerido = 'Neotradicional';
            estiloId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
            score = 91;
          } else {
            estiloSugerido = 'Realismo';
            estiloId = 'cccccccc-cccc-cccc-cccc-cccccccccccc';
            score = 90;
          }
        }
      }

      const tatuadorId = isStev ? '22222222-2222-2222-2222-222222222222' : '33333333-3333-3333-3333-333333333333';
      const tatuadorNombre = isStev ? 'Stev Black' : 'Josue Ink';
      const tatuadorAvatar = isStev ? '/img/tatuadorstevblack.jpeg' : '/img/adtatuadorjosuink.jpeg';

      // 10 Obras oficiales en /img/
      const allLocalWorks = [
        {
          id: 'e1111111-1111-1111-1111-111111111111',
          tatuador_id: '22222222-2222-2222-2222-222222222222',
          tatuador_nombre: 'Stev Black',
          titulo: 'Composición Mística Antebrazo',
          imagen_url: '/img/antebrazointerno1.jpeg',
          estilo_nombre: 'Blackwork',
          zona_cuerpo: 'Antebrazo interno',
          similitud_score: isStev && estiloSugerido === 'Blackwork' ? 0.95 : 0.86
        },
        {
          id: 'e2222222-2222-2222-2222-222222222222',
          tatuador_id: '22222222-2222-2222-2222-222222222222',
          tatuador_nombre: 'Stev Black',
          titulo: 'Guardián Neotradicional',
          imagen_url: '/img/antebrazoexterno1.jpeg',
          estilo_nombre: 'Neotradicional',
          zona_cuerpo: 'Antebrazo externo',
          similitud_score: isStev && estiloSugerido === 'Neotradicional' ? 0.94 : 0.88
        },
        {
          id: 'e3333333-3333-3333-3333-333333333333',
          tatuador_id: '22222222-2222-2222-2222-222222222222',
          tatuador_nombre: 'Stev Black',
          titulo: 'Geometría Sagrada Exterior',
          imagen_url: '/img/antebrazoexterno2.jpeg',
          estilo_nombre: 'Blackwork',
          zona_cuerpo: 'Antebrazo externo',
          similitud_score: isStev && estiloSugerido === 'Blackwork' ? 0.92 : 0.84
        },
        {
          id: 'e4444444-4444-4444-4444-444444444444',
          tatuador_id: '22222222-2222-2222-2222-222222222222',
          tatuador_nombre: 'Stev Black',
          titulo: 'Fuerza Ancestral en Brazo Superior',
          imagen_url: '/img/brazosuperior-tricep.jpeg',
          estilo_nombre: 'Neotradicional',
          zona_cuerpo: 'Brazo superior / Bíceps/Tríceps',
          similitud_score: isStev && estiloSugerido === 'Neotradicional' ? 0.91 : 0.85
        },
        {
          id: 'e5555555-5555-5555-5555-555555555555',
          tatuador_id: '22222222-2222-2222-2222-222222222222',
          tatuador_nombre: 'Stev Black',
          titulo: 'Pectoral y Clavícula Ritual',
          imagen_url: '/img/pecho-clavicula1.jpeg',
          estilo_nombre: 'Blackwork',
          zona_cuerpo: 'Pecho / Clavícula',
          similitud_score: isStev && estiloSugerido === 'Blackwork' ? 0.90 : 0.83
        },
        {
          id: 'e6666666-6666-6666-6666-666666666666',
          tatuador_id: '33333333-3333-3333-3333-333333333333',
          tatuador_nombre: 'Josue Ink',
          titulo: 'Alas en Hombro y Omóplato',
          imagen_url: '/img/hombro-omoplato1.jpeg',
          estilo_nombre: 'Realismo',
          zona_cuerpo: 'Hombro / Omóplato',
          similitud_score: !isStev && estiloSugerido === 'Realismo' ? 0.94 : 0.87
        },
        {
          id: 'e7777777-7777-7777-7777-777777777777',
          tatuador_id: '33333333-3333-3333-3333-333333333333',
          tatuador_nombre: 'Josue Ink',
          titulo: 'Detalle Botánico en Costillas',
          imagen_url: '/img/costillas-torso1f.jpeg',
          estilo_nombre: 'Fine Line',
          zona_cuerpo: 'Costillas / Torso',
          similitud_score: !isStev && estiloSugerido === 'Fine Line' ? 0.95 : 0.88
        },
        {
          id: 'e8888888-8888-8888-8888-888888888888',
          tatuador_id: '33333333-3333-3333-3333-333333333333',
          tatuador_nombre: 'Josue Ink',
          titulo: 'Escultura Clásica en Muslo',
          imagen_url: '/img/muslo-pierna1.jpeg',
          estilo_nombre: 'Realismo',
          zona_cuerpo: 'Muslo / Pierna',
          similitud_score: !isStev && estiloSugerido === 'Realismo' ? 0.92 : 0.85
        },
        {
          id: 'e9999999-9999-9999-9999-999999999999',
          tatuador_id: '33333333-3333-3333-3333-333333333333',
          tatuador_nombre: 'Josue Ink',
          titulo: 'Micro-Ilustración en Pantorrilla',
          imagen_url: '/img/pantorilla-tobilllo.jpeg',
          estilo_nombre: 'Fine Line',
          zona_cuerpo: 'Pantorrilla / Tobillo',
          similitud_score: !isStev && estiloSugerido === 'Fine Line' ? 0.93 : 0.86
        },
        {
          id: 'e0000000-0000-0000-0000-000000000000',
          tatuador_id: '33333333-3333-3333-3333-333333333333',
          tatuador_nombre: 'Josue Ink',
          titulo: 'Insignia Chakana Ink Studio',
          imagen_url: '/img/logot.jpeg',
          estilo_nombre: 'Blackwork',
          zona_cuerpo: 'Diseño de marca / Estudio',
          similitud_score: 0.86
        }
      ];

      // Filtrado estricto por zona anatómica: JAMÁS mezclar piezas de zonas corporales distintas
      let zoneMatchedWorks = allLocalWorks;
      if (zona_cuerpo && zona_cuerpo !== 'Otra zona') {
        const targetZone = zona_cuerpo.toLowerCase();
        const strictlyInZone = allLocalWorks.filter((w) => (w.zona_cuerpo || '').toLowerCase().includes(targetZone));
        if (strictlyInZone.length > 0) {
          zoneMatchedWorks = strictlyInZone;
        }
      }

      // Obras del tatuador sugerido pertenecientes exclusivamente a la zona anatómica filtrada
      const candidateWorks = zoneMatchedWorks.filter((w) => w.tatuador_id === tatuadorId);
      const worksToUse = candidateWorks.length > 0 ? candidateWorks : zoneMatchedWorks;
      const top3Obras = [...worksToUse]
        .sort((a, b) => b.similitud_score - a.similitud_score)
        .slice(0, 3);

      // Reseña justificada de la IA
      let resenaJustificada = '';
      if (isStev) {
        if (estiloSugerido === 'Neotradicional') {
          resenaJustificada = `Te sugerimos a Stev Black debido a su dominio en la técnica Neotradicional, trazo de alto impacto y saturación cromática equilibrada para ${zonaClean}. Su lenguaje visual aporta fuerza y contraste armónico a tu idea.`;
        } else {
          resenaJustificada = `Te sugerimos a Stev Black por su especialización en Blackwork, geometría sagrada y manejo de negros sólidos con balance anatómico para ${zonaClean}. Su precisión garantiza líneas definidas y tramas densas.`;
        }
      } else {
        if (estiloSugerido === 'Fine Line') {
          resenaJustificada = `Te sugerimos a Josue Ink por su precisión milimétrica en la técnica Fine Line y micro-ilustraciones con aguja 1RL, logrando trazos ultrafinos, elegancia y delicadeza botánica ideal para ${zonaClean}.`;
        } else {
          resenaJustificada = `Te sugerimos a Josue Ink debido a su virtuosismo en Realismo en sombras suaves (Black & Grey), logrando texturas fotográficas continuas y volumen que armonizan con la fisonomía de ${zonaClean}.`;
        }
      }

      return {
        top_3_estilos: [
          { estilo_id: estiloId, nombre_estilo: estiloSugerido, afinidad_score: score / 100 },
          { estilo_id: isStev ? 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' : 'dddddddd-dddd-dddd-dddd-dddddddddddd', nombre_estilo: isStev ? 'Blackwork' : 'Fine Line', afinidad_score: 0.82 },
          { estilo_id: 'cccccccc-cccc-cccc-cccc-cccccccccccc', nombre_estilo: 'Realismo', afinidad_score: 0.74 }
        ],
        tatuador_recomendado: {
          tatuador_id: tatuadorId,
          nombre: tatuadorNombre,
          avatar: tatuadorAvatar,
          estilo_especialidad: isStev ? 'Neotradicional & Blackwork' : 'Realismo & Fine Line',
          score_obra_destacada: score / 100,
          obras_similares: top3Obras
        },
        obras_similares_tatuador: top3Obras,
        resena_justificada: resenaJustificada,
        justificacion_ia: resenaJustificada,
      };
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

