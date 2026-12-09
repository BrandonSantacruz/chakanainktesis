-- ==============================================================================
-- PROYECTO: Chakana Ink - Estudio de Tatuajes
-- ARQUITECTURA: Base de Datos Relacional PostgreSQL (Supabase / Neon compatible)
-- SCRIPT: Inserción de Datos Iniciales (seed.sql)
-- DESCRIPCIÓN: Carga de usuarios (admin y tatuadores), catálogo de estilos,
--              asignaciones M:N, portafolio con vectores (pgvector) y fotos locales (/img/),
--              y solicitudes de prueba con flujo completo de cotización y cita.
-- ==============================================================================

BEGIN;

-- ------------------------------------------------------------------------------
-- 0. Función Auxiliar Temporal para Generar Vectores Simulados Normalizados
--    (Produce arrays de dimensión 512 compatibles con pgvector)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_generar_vector_dummy(p_seed INT, p_dim INT DEFAULT 512)
RETURNS vector AS $$
BEGIN
    RETURN (
        SELECT array_agg(
            ROUND((sin(i * p_seed * 0.173) * cos(i * 0.311) * 0.5)::numeric, 4)::float4
        )::vector
        FROM generate_series(1, p_dim) AS i
    );
END;
$$ LANGUAGE plpgsql;

-- ------------------------------------------------------------------------------
-- 1. Inserción de Usuarios (Admin y Tatuadores)
--    Credenciales iniciales: admin1234 para ADMIN y tato1234 para TATUADOR
-- ------------------------------------------------------------------------------
INSERT INTO usuarios (id, nombre, email, password_hash, rol, telefono, biografia, tiktok_url, instagram_url, activo)
VALUES 
    (
        '33333333-3333-3333-3333-333333333333',
        'Josué Ink',
        'josue.ink@chakanaink.com',
        '$2b$12$Doei/b570s44XtgV81EaKesW8vRh9xN5N4tKgxaE9A6SEmi1FWcdO',
        'ADMIN',
        '+593 98 155 6677',
        'Artistas ecuatorianos con más de 4 años de trayectoria recorriendo diversas provincias del Ecuador perfeccionando sus técnicas de autor.',
        'https://www.tiktok.com/@jotastattoo',
        'https://www.instagram.com/chakanaink593/',
        true
    ),
    (
        '22222222-2222-2222-2222-222222222222',
        'Stev Black',
        'stev.black@chakanaink.com',
        '$2b$12$jeOpUfeMKXVttQm0Ys2hy.gNjF1BqyaiXRs8oHWP4zzrBs90g6yTO',
        'TATUADOR',
        '+593 98 411 2233',
        'Artistas ecuatorianos con más de 4 años de trayectoria recorriendo diversas provincias del Ecuador perfeccionando sus técnicas de autor.',
        'https://www.tiktok.com/@steveblackink',
        'https://www.instagram.com/steveblackink/',
        true
    )
ON CONFLICT (id) DO UPDATE SET
    nombre = EXCLUDED.nombre,
    email = EXCLUDED.email,
    password_hash = EXCLUDED.password_hash,
    rol = EXCLUDED.rol,
    telefono = EXCLUDED.telefono,
    biografia = EXCLUDED.biografia,
    tiktok_url = EXCLUDED.tiktok_url,
    instagram_url = EXCLUDED.instagram_url;

-- ------------------------------------------------------------------------------
-- 2. Inserción de Estilos de Tatuaje Requeridos
-- ------------------------------------------------------------------------------
INSERT INTO estilos (id, nombre_estilo, descripcion, imagen_ejemplo_url, activo)
VALUES
    (
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        'Neotradicional',
        'Evolución del tatuaje tradicional clásico americano; combina líneas de variado grosor, degradados cromáticos ricos y temáticas orgánicas o místicas.',
        'https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?auto=format&fit=crop&w=800&q=80',
        true
    ),
    (
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        'Blackwork',
        'Estilo basado exclusivamente en tinta negra de alto contraste; abarca geometría sagrada, dotwork (puntillismo), tramas oscuras y sólidas.',
        'https://images.unsplash.com/photo-1562962230-16e4623d36e6?auto=format&fit=crop&w=800&q=80',
        true
    ),
    (
        'cccccccc-cccc-cccc-cccc-cccccccccccc',
        'Realismo',
        'Representación fotográfica de alta fidelidad, enfocado en retratos humanos, fauna y escultura clásica con degradados sutiles en escala de grises.',
        'https://images.unsplash.com/photo-1611501275019-9b5cda994e8d?auto=format&fit=crop&w=800&q=80',
        true
    ),
    (
        'dddddddd-dddd-dddd-dddd-dddddddddddd',
        'Fine Line',
        'Técnica minimalista y elegante que utiliza agujas de calibre micro (1RL - 3RL) para trazos ultrafinos, botánica delicada y caligrafía de precisión.',
        'https://images.unsplash.com/photo-1560707303-4e980ce876ad?auto=format&fit=crop&w=800&q=80',
        true
    )
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 3. Mapeo Tatuador - Estilos (tatuadores_estilos)
-- ------------------------------------------------------------------------------
INSERT INTO tatuadores_estilos (tatuador_id, estilo_id, es_especialidad_principal, anios_experiencia)
VALUES
    -- Stev Black: Neotradicional (Principal) y Blackwork
    ('22222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true, 9),
    ('22222222-2222-2222-2222-222222222222', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', false, 7),
    
    -- Josue Ink: Realismo (Principal) y Fine Line
    ('33333333-3333-3333-3333-333333333333', 'cccccccc-cccc-cccc-cccc-cccccccccccc', true, 7),
    ('33333333-3333-3333-3333-333333333333', 'dddddddd-dddd-dddd-dddd-dddddddddddd', false, 5)
ON CONFLICT (tatuador_id, estilo_id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 4. Portafolio de Tatuajes con Vectores de Simulación y Rutas Locales (/img/)
-- ------------------------------------------------------------------------------
INSERT INTO portafolio (id, tatuador_id, estilo_id, titulo, descripcion, imagen_url, zona_cuerpo, embedding_vectorial)
VALUES
    -- Diseños Stev Black
    (
        'e1111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222',
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        'Composición Mística Antebrazo',
        'Diseño de alto contraste y líneas sólidas adaptado anatómicamente al antebrazo interno.',
        '/img/antebrazointerno1.jpeg',
        'Antebrazo interno',
        fn_generar_vector_dummy(101, 512)
    ),
    (
        'e2222222-2222-2222-2222-222222222222',
        '22222222-2222-2222-2222-222222222222',
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        'Guardián Neotradicional',
        'Pieza neotradicional con trazos firmes y saturación sólida en la zona exterior del antebrazo.',
        '/img/antebrazoexterno1.jpeg',
        'Antebrazo externo',
        fn_generar_vector_dummy(202, 512)
    ),
    (
        'e3333333-3333-3333-3333-333333333333',
        '22222222-2222-2222-2222-222222222222',
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        'Geometría Sagrada Exterior',
        'Tramas geométricas y contraste profundo en el antebrazo externo con precisión milimétrica.',
        '/img/antebrazoexterno2.jpeg',
        'Antebrazo externo',
        fn_generar_vector_dummy(303, 512)
    ),
    (
        'e4444444-4444-4444-4444-444444444444',
        '22222222-2222-2222-2222-222222222222',
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        'Fuerza Ancestral en Brazo Superior',
        'Composición estructurada que acompaña la musculatura del brazo superior, bíceps y tríceps.',
        '/img/brazosuperior-tricep.jpeg',
        'Brazo superior / Bíceps/Tríceps',
        fn_generar_vector_dummy(404, 512)
    ),
    (
        'e5555555-5555-5555-5555-555555555555',
        '22222222-2222-2222-2222-222222222222',
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        'Pectoral y Clavícula Ritual',
        'Composición abierta y simétrica sobre el pecho y la clavícula con texturas densas y místicas.',
        '/img/pecho-clavicula1.jpeg',
        'Pecho / Clavícula',
        fn_generar_vector_dummy(505, 512)
    ),

    -- Diseños Josue Ink
    (
        'e6666666-6666-6666-6666-666666666666',
        '33333333-3333-3333-3333-333333333333',
        'cccccccc-cccc-cccc-cccc-cccccccccccc',
        'Alas en Hombro y Omóplato',
        'Retrato y alas en degradados sutiles que abrazan el omóplato con flujo anatómico natural.',
        '/img/hombro-omoplato1.jpeg',
        'Hombro / Omóplato',
        fn_generar_vector_dummy(606, 512)
    ),
    (
        'e7777777-7777-7777-7777-777777777777',
        '33333333-3333-3333-3333-333333333333',
        'dddddddd-dddd-dddd-dddd-dddddddddddd',
        'Detalle Botánico en Costillas',
        'Líneas delicadas y sombras difuminadas sobre el torso lateral y la zona costal con aguja 1RL.',
        '/img/costillas-torso1f.jpeg',
        'Costillas / Torso',
        fn_generar_vector_dummy(707, 512)
    ),
    (
        'e8888888-8888-8888-8888-888888888888',
        '33333333-3333-3333-3333-333333333333',
        'cccccccc-cccc-cccc-cccc-cccccccccccc',
        'Escultura Clásica en Muslo',
        'Realismo en escala de grises con volumen, textura de mármol y degradados continuos en pierna.',
        '/img/muslo-pierna1.jpeg',
        'Muslo / Pierna',
        fn_generar_vector_dummy(808, 512)
    ),
    (
        'e9999999-9999-9999-9999-999999999999',
        '33333333-3333-3333-3333-333333333333',
        'dddddddd-dddd-dddd-dddd-dddddddddddd',
        'Micro-Ilustración en Pantorrilla',
        'Composición vertical con aguja micro 1RL adaptada a la curvatura de la pantorrilla y tobillo.',
        '/img/pantorilla-tobilllo.jpeg',
        'Pantorrilla / Tobillo',
        fn_generar_vector_dummy(909, 512)
    ),
    (
        'e0000000-0000-0000-0000-000000000000',
        '33333333-3333-3333-3333-333333333333',
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        'Insignia Chakana Ink Studio',
        'Diseño oficial de la marca: cruz andina Chakana con estética ritual y geometría contemporánea.',
        '/img/logot.jpeg',
        'Espalda completa / Alta',
        fn_generar_vector_dummy(1001, 512)
    )
ON CONFLICT (id) DO UPDATE SET
    titulo = EXCLUDED.titulo,
    descripcion = EXCLUDED.descripcion,
    imagen_url = EXCLUDED.imagen_url,
    zona_cuerpo = EXCLUDED.zona_cuerpo,
    estilo_id = EXCLUDED.estilo_id,
    tatuador_id = EXCLUDED.tatuador_id;

-- ------------------------------------------------------------------------------
-- 5. Solicitudes de Cotización (Ejemplo funcional con código de seguimiento)
-- ------------------------------------------------------------------------------
INSERT INTO solicitudes (
    id, codigo_seguimiento, nombre_cliente, contacto_cliente, descripcion_idea,
    zona_cuerpo, tamano_cm, imagen_referencia_url, estilo_sugerido_id,
    tatuador_sugerido_id, estado, fecha_creacion
)
VALUES
    (
        'f1111111-1111-1111-1111-111111111111',
        'CHK-8592',
        'Camila Vargas',
        'camila.vargas@gmail.com',
        'Deseo una pieza de alto impacto anatómico con contrastes oscuros.',
        'Antebrazo interno',
        '12x7 cm',
        '/img/antebrazointerno1.jpeg',
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', -- Blackwork
        '22222222-2222-2222-2222-222222222222', -- Stev Black
        'CITADO',
        CURRENT_TIMESTAMP - INTERVAL '3 days'
    ),
    (
        'f2222222-2222-2222-2222-222222222222',
        'CHK-4107',
        'Diego Morales',
        '+51 971234567',
        'Composición neotradicional en brazo superior y tríceps.',
        'Brazo superior / Bíceps/Tríceps',
        '20x8 cm',
        '/img/brazosuperior-tricep.jpeg',
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', -- Neotradicional
        '22222222-2222-2222-2222-222222222222', -- Stev Black
        'PENDIENTE',
        CURRENT_TIMESTAMP - INTERVAL '1 day'
    )
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 6. Cotizaciones y Citas Vinculadas
-- ------------------------------------------------------------------------------
INSERT INTO cotizaciones (
    id, solicitud_id, tatuador_id, precio_estimado, numero_sesiones, observaciones_tecnicas, fecha_emision
)
VALUES (
    'c1111111-1111-1111-1111-111111111111',
    'f1111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222', -- Stev Black
    350.00,
    1,
    'El diseño se trabajará con líneas sólidas y contrastes profundos. Cuidado post-tatuaje con film adhesivo durante 3 días.',
    CURRENT_TIMESTAMP - INTERVAL '2 days'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO citas (
    id, cotizacion_id, tatuador_id, fecha_hora, duracion_estimada_minutos, estado_cita, notas_cita
)
VALUES (
    'd1111111-1111-1111-1111-111111111111',
    'c1111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222', -- Stev Black
    CURRENT_TIMESTAMP + INTERVAL '4 days' + INTERVAL '4 hours',
    180,
    'PROGRAMADA',
    'Traer piel hidratada y evitar exposición solar previa. Plantilla digital pre-aprobada.'
)
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 7. Limpieza de función auxiliar de simulación
-- ------------------------------------------------------------------------------
DROP FUNCTION IF EXISTS fn_generar_vector_dummy(INT, INT);

COMMIT;
