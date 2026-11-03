export const INITIAL_STYLES = [
  {
    id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    nombre_estilo: 'Neotradicional',
    descripcion: 'Evolución del tatuaje tradicional con paletas ricas, líneas de variado calibre y temáticas místicas.',
    imagen_ejemplo_url: 'https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?auto=format&fit=crop&w=800&q=80',
    color_badge: 'from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/30'
  },
  {
    id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    nombre_estilo: 'Blackwork',
    descripcion: 'Tinta negra profunda con altos contrastes, geometría sagrada, dotwork y tramas sólidas.',
    imagen_ejemplo_url: 'https://images.unsplash.com/photo-1562962230-16e4623d36e6?auto=format&fit=crop&w=800&q=80',
    color_badge: 'from-zinc-500/20 to-slate-500/20 text-zinc-300 border-zinc-500/30'
  },
  {
    id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
    nombre_estilo: 'Realismo',
    descripcion: 'Retratos de alta fidelidad, fauna y escultura clásica con degradados sutiles en escala de grises.',
    imagen_ejemplo_url: 'https://images.unsplash.com/photo-1611501275019-9b5cda994e8d?auto=format&fit=crop&w=800&q=80',
    color_badge: 'from-cyan-500/20 to-blue-500/20 text-cyan-300 border-cyan-500/30'
  },
  {
    id: 'dddddddd-dddd-dddd-dddd-dddddddddddd',
    nombre_estilo: 'Fine Line',
    descripcion: 'Técnica minimalista y elegante con agujas 1RL-3RL para trazos ultrafinos, botánica y micro-ilustraciones.',
    imagen_ejemplo_url: 'https://images.unsplash.com/photo-1560707303-4e980ce876ad?auto=format&fit=crop&w=800&q=80',
    color_badge: 'from-rose-500/20 to-pink-500/20 text-rose-300 border-rose-500/30'
  }
];

export const INITIAL_ARTISTS = [
  {
    id: '33333333-3333-3333-3333-333333333333',
    nombre: 'Josué Ink',
    rol: 'Tatuador & Administrador',
    email: 'josue.ink@chakanaink.com',
    telefono: '+593 98 155 6677',
    especialidad: 'Realismo & Fine Line',
    experiencia: '+4 años',
    biografia: 'Artistas ecuatorianos con más de 4 años de trayectoria recorriendo diversas provincias del Ecuador perfeccionando sus técnicas de autor.',
    avatar: '/img/adtatuadorjosuink.jpeg',
    estilos_manejados: ['Realismo', 'Fine Line'],
    tiktok_url: 'https://www.tiktok.com/@jotastattoo',
    instagram_url: 'https://www.instagram.com/chakanaink593/'
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    nombre: 'Stev Black',
    rol: 'Tatuador',
    email: 'stev.black@chakanaink.com',
    telefono: '+593 98 411 2233',
    especialidad: 'Neotradicional & Blackwork',
    experiencia: '+4 años',
    biografia: 'Artistas ecuatorianos con más de 4 años de trayectoria recorriendo diversas provincias del Ecuador perfeccionando sus técnicas de autor.',
    avatar: '/img/tatuadorstevblack.jpeg',
    estilos_manejados: ['Neotradicional', 'Blackwork'],
    tiktok_url: 'https://www.tiktok.com/@steveblackink',
    instagram_url: 'https://www.instagram.com/steveblackink/'
  }
];

export const INITIAL_PORTFOLIO = [
  // --- Diseños Stev Black ---
  {
    id: 'e1111111-1111-1111-1111-111111111111',
    titulo: 'Composición Mística Antebrazo',
    descripcion: 'Diseño de alto contraste y líneas sólidas adaptado anatómicamente al antebrazo interno.',
    imagen_url: '/img/antebrazointerno1.jpeg',
    estilo_nombre: 'Blackwork',
    estilo_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    tatuador_nombre: 'Stev Black',
    tatuador_id: '22222222-2222-2222-2222-222222222222',
    zona_cuerpo: 'Antebrazo interno'
  },
  {
    id: 'e2222222-2222-2222-2222-222222222222',
    titulo: 'Guardián Neotradicional',
    descripcion: 'Pieza neotradicional con trazos firmes y saturación sólida en la zona exterior del antebrazo.',
    imagen_url: '/img/antebrazoexterno1.jpeg',
    estilo_nombre: 'Neotradicional',
    estilo_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    tatuador_nombre: 'Stev Black',
    tatuador_id: '22222222-2222-2222-2222-222222222222',
    zona_cuerpo: 'Antebrazo externo'
  },
  {
    id: 'e3333333-3333-3333-3333-333333333333',
    titulo: 'Geometría Sagrada Exterior',
    descripcion: 'Tramas geométricas y contraste profundo en el antebrazo externo con precisión milimétrica.',
    imagen_url: '/img/antebrazoexterno2.jpeg',
    estilo_nombre: 'Blackwork',
    estilo_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    tatuador_nombre: 'Stev Black',
    tatuador_id: '22222222-2222-2222-2222-222222222222',
    zona_cuerpo: 'Antebrazo externo'
  },
  {
    id: 'e4444444-4444-4444-4444-444444444444',
    titulo: 'Fuerza Ancestral en Brazo Superior',
    descripcion: 'Composición estructurada que acompaña la musculatura del brazo superior, bíceps y tríceps.',
    imagen_url: '/img/brazosuperior-tricep.jpeg',
    estilo_nombre: 'Neotradicional',
    estilo_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    tatuador_nombre: 'Stev Black',
    tatuador_id: '22222222-2222-2222-2222-222222222222',
    zona_cuerpo: 'Brazo superior / Bíceps/Tríceps'
  },
  {
    id: 'e5555555-5555-5555-5555-555555555555',
    titulo: 'Pectoral y Clavícula Ritual',
    descripcion: 'Composición abierta y simétrica sobre el pecho y la clavícula con texturas densas y místicas.',
    imagen_url: '/img/pecho-clavicula1.jpeg',
    estilo_nombre: 'Blackwork',
    estilo_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    tatuador_nombre: 'Stev Black',
    tatuador_id: '22222222-2222-2222-2222-222222222222',
    zona_cuerpo: 'Pecho / Clavícula'
  },

  // --- Diseños Josue Ink ---
  {
    id: 'e6666666-6666-6666-6666-666666666666',
    titulo: 'Alas en Hombro y Omóplato',
    descripcion: 'Retrato y alas en degradados sutiles que abrazan el omóplato con flujo anatómico natural.',
    imagen_url: '/img/hombro-omoplato1.jpeg',
    estilo_nombre: 'Realismo',
    estilo_id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
    tatuador_nombre: 'Josue Ink',
    tatuador_id: '33333333-3333-3333-3333-333333333333',
    zona_cuerpo: 'Hombro / Omóplato'
  },
  {
    id: 'e7777777-7777-7777-7777-777777777777',
    titulo: 'Detalle Botánico en Costillas',
    descripcion: 'Líneas delicadas y sombras difuminadas sobre el torso lateral y la zona costal con aguja 1RL.',
    imagen_url: '/img/costillas-torso1f.jpeg',
    estilo_nombre: 'Fine Line',
    estilo_id: 'dddddddd-dddd-dddd-dddd-dddddddddddd',
    tatuador_nombre: 'Josue Ink',
    tatuador_id: '33333333-3333-3333-3333-333333333333',
    zona_cuerpo: 'Costillas / Torso'
  },
  {
    id: 'e8888888-8888-8888-8888-888888888888',
    titulo: 'Estatua Clásica en Muslo',
    descripcion: 'Realismo en escala de grises con volumen, textura de mármol y degradados continuos en pierna.',
    imagen_url: '/img/muslo-pierna1.jpeg',
    estilo_nombre: 'Realismo',
    estilo_id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
    tatuador_nombre: 'Josue Ink',
    tatuador_id: '33333333-3333-3333-3333-333333333333',
    zona_cuerpo: 'Muslo / Pierna'
  },
  {
    id: 'e9999999-9999-9999-9999-999999999999',
    titulo: 'Micro-Ilustración en Pantorrilla',
    descripcion: 'Composición vertical con aguja micro 1RL adaptada a la curvatura de la pantorrilla y tobillo.',
    imagen_url: '/img/pantorilla-tobilllo.jpeg',
    estilo_nombre: 'Fine Line',
    estilo_id: 'dddddddd-dddd-dddd-dddd-dddddddddddd',
    tatuador_nombre: 'Josue Ink',
    tatuador_id: '33333333-3333-3333-3333-333333333333',
    zona_cuerpo: 'Pantorrilla / Tobillo'
  },
  {
    id: 'e0000000-0000-0000-0000-000000000000',
    titulo: 'Insignia Chakana Ink Studio',
    descripcion: 'Diseño oficial de la marca: cruz andina Chakana con estética ritual y geometría contemporánea.',
    imagen_url: '/img/logot.jpeg',
    estilo_nombre: 'Blackwork',
    estilo_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    tatuador_nombre: 'Josue Ink',
    tatuador_id: '33333333-3333-3333-3333-333333333333',
    zona_cuerpo: 'Diseño de marca / Estudio'
  }
];

export const INITIAL_FAQS = [
  {
    pregunta: '¿Necesito crear una cuenta para solicitar una cotización?',
    respuesta: 'No. En Chakana Ink no necesitas registrarte ni recordar contraseñas. Al enviar tu idea o foto de referencia, el sistema te asigna un Código Único de Seguimiento (ej: CHK-8592) con el que puedes revisar el estado y precio en cualquier momento.'
  },
  {
    pregunta: '¿Cómo funciona la recomendación inteligente con IA?',
    respuesta: 'Utilizamos el modelo de visión artificial CLIP (openai/clip-vit-base-patch32). Nuestro sistema analiza la foto de referencia o la descripción conceptual que ingresas, la compara matemáticamente con el catálogo de obras del estudio y te sugiere el estilo artístico y el tatuador más afín.'
  },
  {
    pregunta: '¿Cuánto tiempo tarda en responderse una cotización?',
    respuesta: 'El equipo técnico o el artista asignado evalúa la viabilidad, el tamaño y la complejidad de la pieza. Generalmente recibes tu cotización con el precio estimado y número de sesiones en menos de 24 a 48 horas hábiles.'
  },
  {
    pregunta: '¿Qué cuidados debo tener antes de mi sesión de tatuaje?',
    respuesta: 'Recomendamos descansar bien la noche anterior, mantener la piel hidratada los días previos, no consumir alcohol 24 horas antes y comer un desayuno o almuerzo sustancioso antes de tu cita.'
  }
];

export const MOCK_TRACKED_SOLICITUD = {
  codigo_seguimiento: 'CHK-8592',
  nombre_cliente: 'Camila Vargas',
  contacto_cliente: 'camila.vargas@gmail.com',
  descripcion_idea: 'Deseo una pieza de alto impacto anatómico con contrastes oscuros.',
  zona_cuerpo: 'Antebrazo interno',
  tamano_cm: '12x7 cm',
  imagen_referencia_url: '/img/antebrazointerno1.jpeg',
  estado_solicitud: 'CITADO',
  fecha_creacion: '2026-10-11T14:30:00Z',
  nombre_estilo: 'Blackwork',
  tatuador_asignado: 'Stev Black',
  precio_estimado: '350.00',
  numero_sesiones: 1,
  observaciones_tecnicas: 'El diseño se trabajará con líneas sólidas y contrastes profundos. Cuidado post-tatuaje con film adhesivo durante 3 días.',
  fecha_cita_programada: '2026-10-18T16:00:00Z',
  estado_cita: 'PROGRAMADA'
};

export const MOCK_REQUESTS = [
  {
    id: 'f1111111-1111-1111-1111-111111111111',
    codigo_seguimiento: 'CHK-8592',
    nombre_cliente: 'Camila Vargas',
    contacto_cliente: 'camila.vargas@gmail.com',
    descripcion_idea: 'Composición geométrica y líneas sólidas en antebrazo.',
    zona_cuerpo: 'Antebrazo interno',
    tamano_cm: '12x7 cm',
    imagen_referencia_url: '/img/antebrazointerno1.jpeg',
    estado: 'CITADO',
    tatuador_sugerido_id: '22222222-2222-2222-2222-222222222222',
    tatuador_asignado_nombre: 'Stev Black',
    nombre_estilo: 'Blackwork',
    precio_estimado: '350.00',
    numero_sesiones: 1,
    fecha_creacion: '2026-10-11T14:30:00Z'
  },
  {
    id: 'f2222222-2222-2222-2222-222222222222',
    codigo_seguimiento: 'CHK-4107',
    nombre_cliente: 'Diego Morales',
    contacto_cliente: '+51 971 234 567',
    descripcion_idea: 'Composición neotradicional en brazo superior y tríceps.',
    zona_cuerpo: 'Brazo superior (Bíceps/Tríceps)',
    tamano_cm: '20x8 cm',
    imagen_referencia_url: '/img/brazosuperior-tricep.jpeg',
    estado: 'PENDIENTE',
    tatuador_sugerido_id: '22222222-2222-2222-2222-222222222222',
    tatuador_asignado_nombre: 'Stev Black',
    nombre_estilo: 'Neotradicional',
    precio_estimado: null,
    numero_sesiones: 1,
    fecha_creacion: '2026-10-13T09:15:00Z'
  },
  {
    id: 'f3333333-3333-3333-3333-333333333333',
    codigo_seguimiento: 'CHK-1984',
    nombre_cliente: 'Luciana Paredes',
    contacto_cliente: 'luciana.p@hotmail.com',
    descripcion_idea: 'Retrato de alas y sombras suaves en hombro y omóplato.',
    zona_cuerpo: 'Hombro / Omóplato',
    tamano_cm: '18x14 cm',
    imagen_referencia_url: '/img/hombro-omoplato1.jpeg',
    estado: 'PENDIENTE',
    tatuador_sugerido_id: '33333333-3333-3333-3333-333333333333',
    tatuador_asignado_nombre: 'Josue Ink',
    nombre_estilo: 'Realismo',
    precio_estimado: null,
    numero_sesiones: 2,
    fecha_creacion: '2026-10-14T08:00:00Z'
  },
  {
    id: 'f4444444-4444-4444-4444-444444444444',
    codigo_seguimiento: 'CHK-7721',
    nombre_cliente: 'Rodrigo Cáceres',
    contacto_cliente: '+51 983 445 566',
    descripcion_idea: 'Pieza botánica y microdetalles en costillas y torso.',
    zona_cuerpo: 'Costillas / Torso',
    tamano_cm: '22x15 cm',
    imagen_referencia_url: '/img/costillas-torso1f.jpeg',
    estado: 'COTIZADO',
    tatuador_sugerido_id: '33333333-3333-3333-3333-333333333333',
    tatuador_asignado_nombre: 'Josue Ink',
    nombre_estilo: 'Fine Line',
    precio_estimado: '420.00',
    numero_sesiones: 2,
    fecha_creacion: '2026-10-12T11:45:00Z'
  }
];

export const MOCK_APPOINTMENTS = [
  {
    id: 'd1111111-1111-1111-1111-111111111111',
    fecha_hora: '2026-10-18T16:00:00Z',
    duracion_estimada_minutos: 180,
    estado_cita: 'PROGRAMADA',
    tatuador_id: '22222222-2222-2222-2222-222222222222',
    tatuador_nombre: 'Stev Black',
    nombre_cliente: 'Camila Vargas',
    contacto_cliente: 'camila.vargas@gmail.com',
    codigo_seguimiento: 'CHK-8592',
    descripcion_idea: 'Composición geométrica y líneas sólidas en antebrazo.',
    precio_estimado: '350.00',
    notas_cita: 'Piel hidratada previa y agujas preparadas.'
  },
  {
    id: 'd2222222-2222-2222-2222-222222222222',
    fecha_hora: '2026-10-19T11:00:00Z',
    duracion_estimada_minutos: 240,
    estado_cita: 'PROGRAMADA',
    tatuador_id: '33333333-3333-3333-3333-333333333333',
    tatuador_nombre: 'Josue Ink',
    nombre_cliente: 'Rodrigo Cáceres',
    contacto_cliente: '+51 983 445 566',
    codigo_seguimiento: 'CHK-7721',
    descripcion_idea: 'Botánica delicada en costillas.',
    precio_estimado: '420.00',
    notas_cita: 'Sesión 1 de 2: Trazado fino con aguja 1RL.'
  }
];

export const MOCK_KPIS = {
  total_solicitudes: 34,
  solicitudes_por_estado: {
    PENDIENTE: 8,
    COTIZADO: 14,
    CITADO: 10,
    RECHAZADO: 2
  },
  total_cotizaciones: 24,
  monto_total_estimado: 7850.00,
  ticket_promedio: 327.08,
  citas_mes_actual: 18,
  citas_programadas: 12,
  citas_completadas: 6
};
