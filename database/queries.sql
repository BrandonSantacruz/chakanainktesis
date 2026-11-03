-- ==============================================================================
-- PROYECTO: Chakana Ink - Estudio de Tatuajes
-- SCRIPT: Consultas de Referencia y Operaciones Típicas (queries.sql)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. CONSULTA DE CLIENTE: Seguimiento con código único alfanumérico (ej: CHK-8592)
-- ------------------------------------------------------------------------------
SELECT 
    s.codigo_seguimiento,
    s.nombre_cliente,
    s.descripcion_idea,
    s.zona_cuerpo,
    s.tamano_cm,
    s.estado AS estado_solicitud,
    s.fecha_creacion AS fecha_solicitud,
    e.nombre_estilo,
    u.nombre AS tatuador_asignado,
    c.precio_estimado,
    c.numero_sesiones,
    c.observaciones_tecnicas,
    ci.fecha_hora AS fecha_cita_programada,
    ci.estado_cita
FROM solicitudes s
LEFT JOIN estilos e ON s.estilo_sugerido_id = e.id
LEFT JOIN usuarios u ON s.tatuador_sugerido_id = u.id
LEFT JOIN cotizaciones c ON c.solicitud_id = s.id
LEFT JOIN citas ci ON ci.cotizacion_id = c.id
WHERE s.codigo_seguimiento = 'CHK-8592';


-- ------------------------------------------------------------------------------
-- 2. BÚSQUEDA VECTORIAL: Similitud Semántica / Visual con pgvector
--    Encuentra los 3 tatuajes del portafolio más similares a un vector de entrada
--    Utiliza el operador de distancia coseno (<=>)
-- ------------------------------------------------------------------------------
-- Nota: En tu backend (Node.js/Python), reemplazas '$1' por el embedding del cliente
SELECT 
    p.id,
    p.titulo,
    p.descripcion,
    p.imagen_url,
    e.nombre_estilo,
    u.nombre AS tatuador,
    -- Similitud coseno (1 - distancia coseno)
    ROUND((1 - (p.embedding_vectorial <=> (SELECT embedding_vectorial FROM portafolio WHERE id = 'e1111111-1111-1111-1111-111111111111')))::numeric, 4) AS similitud_score
FROM portafolio p
JOIN estilos e ON p.estilo_id = e.id
JOIN usuarios u ON p.tatuador_id = u.id
ORDER BY p.embedding_vectorial <=> (SELECT embedding_vectorial FROM portafolio WHERE id = 'e1111111-1111-1111-1111-111111111111') ASC
LIMIT 3;


-- ------------------------------------------------------------------------------
-- 3. AGENDA DEL TATUADOR: Detección de disponibilidad / Citas programadas
-- ------------------------------------------------------------------------------
SELECT 
    c.id AS cita_id,
    c.fecha_hora AS inicio,
    (c.fecha_hora + (c.duracion_estimada_minutos || ' minutes')::interval) AS fin,
    c.duracion_estimada_minutos,
    s.nombre_cliente,
    s.contacto_cliente,
    s.codigo_seguimiento
FROM citas c
JOIN cotizaciones co ON c.cotizacion_id = co.id
JOIN solicitudes s ON co.solicitud_id = s.id
WHERE c.tatuador_id = '33333333-3333-3333-3333-333333333333' -- Valentina Rojas
  AND c.estado_cita = 'PROGRAMADA'
  AND c.fecha_hora >= CURRENT_TIMESTAMP
ORDER BY c.fecha_hora ASC;


-- ------------------------------------------------------------------------------
-- 4. DASHBOARD ADMINISTRADOR: Resumen de solicitudes pendientes por asignar
-- ------------------------------------------------------------------------------
SELECT 
    s.id,
    s.codigo_seguimiento,
    s.nombre_cliente,
    s.contacto_cliente,
    s.zona_cuerpo,
    s.tamano_cm,
    s.fecha_creacion,
    e.nombre_estilo AS estilo_interes,
    u.nombre AS tatuador_preferido
FROM solicitudes s
LEFT JOIN estilos e ON s.estilo_sugerido_id = e.id
LEFT JOIN usuarios u ON s.tatuador_sugerido_id = u.id
WHERE s.estado = 'PENDIENTE'
ORDER BY s.fecha_creacion ASC;


-- ------------------------------------------------------------------------------
-- 5. CATÁLOGO PÚBLICO: Tatuadores con sus estilos y especialidad
-- ------------------------------------------------------------------------------
SELECT 
    u.id AS tatuador_id,
    u.nombre,
    u.telefono,
    u.biografia,
    ARRAY_AGG(
        json_build_object(
            'estilo', e.nombre_estilo,
            'es_principal', te.es_especialidad_principal,
            'anios_experiencia', te.anios_experiencia
        )
    ) AS especialidades
FROM usuarios u
JOIN tatuadores_estilos te ON u.id = te.tatuador_id
JOIN estilos e ON te.estilo_id = e.id
WHERE u.activo = true AND u.rol = 'TATUADOR'
GROUP BY u.id, u.nombre, u.telefono, u.biografia;

