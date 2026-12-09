-- ==============================================================================
-- PROYECTO: Chakana Ink - Estudio de Tatuajes
-- ARQUITECTURA: Base de Datos Relacional PostgreSQL (Supabase / Neon compatible)
-- AUTOR: Arquitecto de Software Senior
-- DESCRIPCIÓN: DDL completo con extensiones, tipos ENUM, tablas, restricciones,
--              índices optimizados (B-Tree y HNSW para vectores) y disparadores.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Habilitación de Extensiones
-- ------------------------------------------------------------------------------
-- pgcrypto: Funciones criptográficas y hashing
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- uuid-ossp: Soporte para identificadores UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- vector: Extensión de pgvector para almacenamiento y búsqueda por similitud
CREATE EXTENSION IF NOT EXISTS "vector";

-- ------------------------------------------------------------------------------
-- 2. Definición de Tipos Enumerados (ENUM)
-- ------------------------------------------------------------------------------
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'rol_usuario') THEN
        CREATE TYPE rol_usuario AS ENUM ('ADMIN', 'TATUADOR');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'estado_solicitud') THEN
        CREATE TYPE estado_solicitud AS ENUM ('PENDIENTE', 'COTIZADO', 'APROBADA', 'CITADO', 'RECHAZADO');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'estado_cita') THEN
        CREATE TYPE estado_cita AS ENUM ('PROGRAMADA', 'COMPLETADA', 'CANCELADA');
    END IF;
END $$;

ALTER TYPE estado_solicitud ADD VALUE IF NOT EXISTS 'APROBADA' AFTER 'COTIZADO';


-- ------------------------------------------------------------------------------
-- 3. Funciones Utilitarias y Disparadores
-- ------------------------------------------------------------------------------

-- Función para actualizar automáticamente el campo 'fecha_actualizacion'
CREATE OR REPLACE FUNCTION fn_actualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.fecha_actualizacion = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Función para generar automáticamente el código único alfanumérico (ej: CHK-8592)
CREATE OR REPLACE FUNCTION fn_generar_codigo_seguimiento()
RETURNS TRIGGER AS $$
DECLARE
    v_chars TEXT := '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    v_random_code TEXT;
    v_exists BOOLEAN;
BEGIN
    -- Si el código ya fue provisto manualmente, validamos y conservamos
    IF NEW.codigo_seguimiento IS NOT NULL AND NEW.codigo_seguimiento <> '' THEN
        RETURN NEW;
    END IF;

    -- Generar código único con formato 'CHK-XXXX' garantizando unicidad
    LOOP
        v_random_code := 'CHK-' || 
            substr(v_chars, floor(random() * 36 + 1)::integer, 1) ||
            substr(v_chars, floor(random() * 36 + 1)::integer, 1) ||
            substr(v_chars, floor(random() * 36 + 1)::integer, 1) ||
            substr(v_chars, floor(random() * 36 + 1)::integer, 1);
            
        SELECT EXISTS (
            SELECT 1 FROM solicitudes WHERE codigo_seguimiento = v_random_code
        ) INTO v_exists;

        EXIT WHEN NOT v_exists;
    END LOOP;

    NEW.codigo_seguimiento := v_random_code;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ------------------------------------------------------------------------------
-- 4. Creación de Tablas Principales
-- ------------------------------------------------------------------------------

-- TABLA: usuarios
-- Gestiona a Administradores y Tatuadores con autenticación
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol rol_usuario NOT NULL DEFAULT 'TATUADOR',
    telefono VARCHAR(30),
    biografia TEXT,
    tiktok_url VARCHAR(255),
    instagram_url VARCHAR(255),
    activo BOOLEAN NOT NULL DEFAULT true,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_email_formato CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Migraciones seguras para columnas de redes sociales si la tabla ya existía
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS tiktok_url VARCHAR(255);
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS instagram_url VARCHAR(255);

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity_created ON audit_logs (entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_created ON audit_logs (user_id, created_at DESC);

-- TABLA: estilos
-- Catálogo de estilos de tatuaje ofrecidos en el estudio
CREATE TABLE IF NOT EXISTS estilos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre_estilo VARCHAR(80) NOT NULL UNIQUE,
    descripcion TEXT NOT NULL,
    imagen_ejemplo_url TEXT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT true,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- TABLA: tatuadores_estilos (Intermedia M:N)
-- Relaciona qué tatuadores manejan qué estilos artísticos
CREATE TABLE IF NOT EXISTS tatuadores_estilos (
    tatuador_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    estilo_id UUID NOT NULL REFERENCES estilos(id) ON DELETE CASCADE,
    es_especialidad_principal BOOLEAN NOT NULL DEFAULT false,
    anios_experiencia SMALLINT DEFAULT 1 CHECK (anios_experiencia >= 0),
    fecha_asignacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (tatuador_id, estilo_id)
);

-- TABLA: portafolio
-- Trabajos de los tatuadores con soporte de búsqueda semántica/vectorial
-- Embedding de dimensión 512 (estándar CLIP ViT-B/32 para imágenes)
CREATE TABLE IF NOT EXISTS portafolio (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tatuador_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    estilo_id UUID NOT NULL REFERENCES estilos(id) ON DELETE RESTRICT,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT,
    imagen_url TEXT NOT NULL,
    zona_cuerpo VARCHAR(100),
    embedding_vectorial vector(512),
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Migración segura para zona_cuerpo si la tabla ya existía
ALTER TABLE portafolio ADD COLUMN IF NOT EXISTS zona_cuerpo VARCHAR(100);
CREATE INDEX IF NOT EXISTS idx_portafolio_zona_cuerpo ON portafolio (LOWER(zona_cuerpo));

-- TABLA: solicitudes
-- Solicitudes de cotización enviadas por clientes (sin cuenta)
CREATE TABLE IF NOT EXISTS solicitudes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo_seguimiento VARCHAR(16) NOT NULL UNIQUE,
    nombre_cliente VARCHAR(120) NOT NULL,
    contacto_cliente VARCHAR(255) NOT NULL, -- Email, WhatsApp o teléfono
    descripcion_idea TEXT NOT NULL,
    zona_cuerpo VARCHAR(100) NOT NULL,
    tamano_cm VARCHAR(50) NOT NULL,         -- Ej: '15x10 cm' o '15 cm'
    estimated_date DATE,
    imagen_referencia_url TEXT,
    estilo_sugerido_id UUID REFERENCES estilos(id) ON DELETE SET NULL,
    tatuador_sugerido_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    estado estado_solicitud NOT NULL DEFAULT 'PENDIENTE',
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_codigo_formato CHECK (codigo_seguimiento ~ '^CHK-[A-Z0-9]{4,10}$')
);

ALTER TABLE solicitudes ADD COLUMN IF NOT EXISTS estimated_date DATE;

-- TABLA: cotizaciones
-- Evaluaciones económicas y técnicas emitidas por Admin o Tatuador
CREATE TABLE IF NOT EXISTS cotizaciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    solicitud_id UUID NOT NULL REFERENCES solicitudes(id) ON DELETE CASCADE,
    tatuador_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    precio_estimado NUMERIC(10, 2) NOT NULL CHECK (precio_estimado >= 0),
    numero_sesiones SMALLINT NOT NULL DEFAULT 1 CHECK (numero_sesiones >= 1),
    observaciones_tecnicas TEXT,
    fecha_emision TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- TABLA: citas
-- Agendamiento formal de sesiones de tatuaje
CREATE TABLE IF NOT EXISTS citas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cotizacion_id UUID NOT NULL REFERENCES cotizaciones(id) ON DELETE CASCADE,
    tatuador_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    fecha_hora TIMESTAMPTZ NOT NULL,
    duracion_estimada_minutos INTEGER NOT NULL DEFAULT 180 CHECK (duracion_estimada_minutos > 0),
    estado_cita estado_cita NOT NULL DEFAULT 'PROGRAMADA',
    notas_cita TEXT,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Inventario y movimientos de existencias
CREATE TABLE IF NOT EXISTS inventory_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    unit VARCHAR(40) NOT NULL,
    current_stock NUMERIC(12, 3) NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
    min_stock NUMERIC(12, 3) NOT NULL DEFAULT 0 CHECK (min_stock >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id UUID NOT NULL REFERENCES inventory_items(id) ON DELETE RESTRICT,
    movement_type VARCHAR(12) NOT NULL CHECK (movement_type IN ('ENTRADA', 'SALIDA')),
    quantity NUMERIC(12, 3) NOT NULL CHECK (quantity > 0),
    reason TEXT,
    user_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE FUNCTION fn_inventory_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_inventory_items_updated_at ON inventory_items;
CREATE TRIGGER trg_inventory_items_updated_at
    BEFORE UPDATE ON inventory_items
    FOR EACH ROW EXECUTE FUNCTION fn_inventory_updated_at();

CREATE INDEX IF NOT EXISTS idx_inventory_movements_item_date
    ON inventory_movements (item_id, created_at DESC);

-- Disponibilidad semanal por tatuador
CREATE TABLE IF NOT EXISTS artist_availability (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    artist_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT chk_artist_availability_time CHECK (end_time > start_time),
    CONSTRAINT uq_artist_availability_day UNIQUE (artist_id, day_of_week)
);

-- ------------------------------------------------------------------------------
-- 5. Creación de Disparadores (Triggers)
-- ------------------------------------------------------------------------------

-- Trigger para autogenerar código de seguimiento en 'solicitudes'
DROP TRIGGER IF EXISTS trg_generar_codigo_seguimiento ON solicitudes;
CREATE TRIGGER trg_generar_codigo_seguimiento
    BEFORE INSERT ON solicitudes
    FOR EACH ROW
    EXECUTE FUNCTION fn_generar_codigo_seguimiento();

-- Triggers para actualización automática de 'fecha_actualizacion'
DROP TRIGGER IF EXISTS trg_actualizar_timestamp_usuarios ON usuarios;
CREATE TRIGGER trg_actualizar_timestamp_usuarios
    BEFORE UPDATE ON usuarios
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_timestamp();

DROP TRIGGER IF EXISTS trg_actualizar_timestamp_estilos ON estilos;
CREATE TRIGGER trg_actualizar_timestamp_estilos
    BEFORE UPDATE ON estilos
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_timestamp();

DROP TRIGGER IF EXISTS trg_actualizar_timestamp_portafolio ON portafolio;
CREATE TRIGGER trg_actualizar_timestamp_portafolio
    BEFORE UPDATE ON portafolio
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_timestamp();

DROP TRIGGER IF EXISTS trg_actualizar_timestamp_solicitudes ON solicitudes;
CREATE TRIGGER trg_actualizar_timestamp_solicitudes
    BEFORE UPDATE ON solicitudes
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_timestamp();

DROP TRIGGER IF EXISTS trg_actualizar_timestamp_cotizaciones ON cotizaciones;
CREATE TRIGGER trg_actualizar_timestamp_cotizaciones
    BEFORE UPDATE ON cotizaciones
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_timestamp();

DROP TRIGGER IF EXISTS trg_actualizar_timestamp_citas ON citas;
CREATE TRIGGER trg_actualizar_timestamp_citas
    BEFORE UPDATE ON citas
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_timestamp();

-- ------------------------------------------------------------------------------
-- 6. Índices para Alto Rendimiento
-- ------------------------------------------------------------------------------

-- Índice único case-insensitive para emails de usuarios
CREATE UNIQUE INDEX IF NOT EXISTS idx_usuarios_email_lower ON usuarios (LOWER(email));

-- Índice en estado de usuarios activos
CREATE INDEX IF NOT EXISTS idx_usuarios_rol_activo ON usuarios (rol, activo);

-- Índices en solicitudes para búsquedas rápidas de seguimiento y cola de trabajo
CREATE INDEX IF NOT EXISTS idx_solicitudes_codigo ON solicitudes (codigo_seguimiento);
CREATE INDEX IF NOT EXISTS idx_solicitudes_estado_fecha ON solicitudes (estado, fecha_creacion DESC);
CREATE INDEX IF NOT EXISTS idx_solicitudes_tatuador ON solicitudes (tatuador_sugerido_id);
CREATE INDEX IF NOT EXISTS idx_solicitudes_estilo ON solicitudes (estilo_sugerido_id);

-- Índices para relaciones de cotizaciones
CREATE INDEX IF NOT EXISTS idx_cotizaciones_solicitud ON cotizaciones (solicitud_id);
CREATE INDEX IF NOT EXISTS idx_cotizaciones_tatuador ON cotizaciones (tatuador_id);

-- Índices para agenda y prevención de solapamientos en citas
CREATE INDEX IF NOT EXISTS idx_citas_tatuador_fecha ON citas (tatuador_id, fecha_hora);
CREATE INDEX IF NOT EXISTS idx_citas_activas ON citas (tatuador_id, fecha_hora) WHERE estado_cita = 'PROGRAMADA';
CREATE INDEX IF NOT EXISTS idx_citas_cotizacion ON citas (cotizacion_id);

-- Índice relacional en portafolio
CREATE INDEX IF NOT EXISTS idx_portafolio_tatuador_estilo ON portafolio (tatuador_id, estilo_id);

-- Índice HNSW para búsqueda por similitud vectorial (Distancia Coseno)
-- HNSW (Hierarchical Navigable Small World) ofrece excelente velocidad de recuperación y precisión en pgvector
CREATE INDEX IF NOT EXISTS idx_portafolio_embedding_hnsw 
    ON portafolio 
    USING hnsw (embedding_vectorial vector_cosine_ops)
    WITH (m = 16, ef_construction = 64);

-- ------------------------------------------------------------------------------
-- 7. Vistas de Utilidad para el Negocio
-- ------------------------------------------------------------------------------

-- Vista para el detalle completo de solicitudes y su estado actual
CREATE OR REPLACE VIEW v_solicitudes_resumen AS
SELECT 
    s.id AS solicitud_id,
    s.codigo_seguimiento,
    s.nombre_cliente,
    s.contacto_cliente,
    s.descripcion_idea,
    s.zona_cuerpo,
    s.tamano_cm,
    s.imagen_referencia_url,
    s.estado AS estado_solicitud,
    s.fecha_creacion AS fecha_solicitud,
    e.nombre_estilo AS estilo_sugerido,
    u.nombre AS tatuador_sugerido,
    c.id AS cotizacion_id,
    c.precio_estimado,
    c.numero_sesiones,
    ci.fecha_hora AS fecha_cita,
    ci.estado_cita
FROM solicitudes s
LEFT JOIN estilos e ON s.estilo_sugerido_id = e.id
LEFT JOIN usuarios u ON s.tatuador_sugerido_id = u.id
LEFT JOIN cotizaciones c ON c.solicitud_id = s.id
LEFT JOIN citas ci ON ci.cotizacion_id = c.id;

-- Vista para la agenda consolidada de tatuadores
CREATE OR REPLACE VIEW v_agenda_tatuadores AS
SELECT 
    ci.id AS cita_id,
    ci.fecha_hora,
    ci.duracion_estimada_minutos,
    (ci.fecha_hora + (ci.duracion_estimada_minutos || ' minutes')::interval) AS fecha_hora_fin,
    ci.estado_cita,
    u.id AS tatuador_id,
    u.nombre AS tatuador_nombre,
    s.nombre_cliente,
    s.contacto_cliente,
    s.descripcion_idea,
    s.codigo_seguimiento,
    co.precio_estimado
FROM citas ci
JOIN usuarios u ON ci.tatuador_id = u.id
JOIN cotizaciones co ON ci.cotizacion_id = co.id
JOIN solicitudes s ON co.solicitud_id = s.id;

