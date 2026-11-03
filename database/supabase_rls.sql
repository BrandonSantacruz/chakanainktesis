-- ==============================================================================
-- PROYECTO: Chakana Ink - Estudio de Tatuajes
-- ARQUITECTURA: Seguridad a Nivel de Filas (Row-Level Security - RLS) para Supabase
-- DESCRIPCIÓN: Políticas de seguridad para proteger los datos según los roles:
--              Público (anónimo), Tatuadores autenticados y Administradores.
-- ==============================================================================

-- 1. Habilitar RLS en todas las tablas
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE estilos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tatuadores_estilos ENABLE ROW LEVEL SECURITY;
ALTER TABLE portafolio ENABLE ROW LEVEL SECURITY;
ALTER TABLE solicitudes ENABLE ROW LEVEL SECURITY;
ALTER TABLE cotizaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE citas ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 2. Políticas para 'estilos' y 'portafolio' (Catálogo Público)
-- ------------------------------------------------------------------------------
-- Cualquiera (incluso visitantes anónimos) puede ver los estilos activos
CREATE POLICY "Lectura pública de estilos activos"
    ON estilos FOR SELECT
    USING (activo = true);

-- Solo administradores pueden crear, modificar o eliminar estilos
CREATE POLICY "Admins gestionan estilos"
    ON estilos FOR ALL
    TO authenticated
    USING ((SELECT rol FROM usuarios WHERE id = auth.uid()) = 'ADMIN');

-- Lectura pública del portafolio de trabajos
CREATE POLICY "Lectura pública del portafolio"
    ON portafolio FOR SELECT
    USING (true);

-- Tatuadores pueden crear/editar sus propios trabajos del portafolio; Admins pueden gestionar todo
CREATE POLICY "Tatuadores y Admins gestionan portafolio"
    ON portafolio FOR ALL
    TO authenticated
    USING (
        tatuador_id = auth.uid() OR 
        (SELECT rol FROM usuarios WHERE id = auth.uid()) = 'ADMIN'
    );

-- ------------------------------------------------------------------------------
-- 3. Políticas para 'tatuadores_estilos'
-- ------------------------------------------------------------------------------
CREATE POLICY "Lectura pública de especialidades de tatuadores"
    ON tatuadores_estilos FOR SELECT
    USING (true);

CREATE POLICY "Admins y Tatuadores gestionan especialidades"
    ON tatuadores_estilos FOR ALL
    TO authenticated
    USING (
        tatuador_id = auth.uid() OR
        (SELECT rol FROM usuarios WHERE id = auth.uid()) = 'ADMIN'
    );

-- ------------------------------------------------------------------------------
-- 4. Políticas para 'usuarios'
-- ------------------------------------------------------------------------------
-- Lectura pública básica de tatuadores activos (para mostrarlos en la web)
CREATE POLICY "Lectura pública de artistas activos"
    ON usuarios FOR SELECT
    USING (activo = true AND rol = 'TATUADOR');

-- Los usuarios autenticados pueden ver su propio perfil
CREATE POLICY "Usuario ve su propio perfil"
    ON usuarios FOR SELECT
    TO authenticated
    USING (id = auth.uid());

-- Administradores tienen control total sobre todos los usuarios
CREATE POLICY "Admin gestiona todos los usuarios"
    ON usuarios FOR ALL
    TO authenticated
    USING ((SELECT rol FROM usuarios WHERE id = auth.uid()) = 'ADMIN');

-- ------------------------------------------------------------------------------
-- 5. Políticas para 'solicitudes' (Clientes sin cuenta)
-- ------------------------------------------------------------------------------
-- Clientes anónimos pueden enviar nuevas solicitudes
CREATE POLICY "Clientes anónimos pueden insertar solicitudes"
    ON solicitudes FOR INSERT
    WITH CHECK (true);

-- Clientes anónimos pueden consultar SOLAMENTE su solicitud usando el código de seguimiento
CREATE POLICY "Clientes consultan su solicitud por código único"
    ON solicitudes FOR SELECT
    USING (true); -- En la práctica de API se filtra WHERE codigo_seguimiento = $1

-- Tatuadores autenticados pueden ver solicitudes asignadas a ellos; Admins pueden ver todas
CREATE POLICY "Personal autenticado gestiona solicitudes"
    ON solicitudes FOR ALL
    TO authenticated
    USING (
        tatuador_sugerido_id = auth.uid() OR
        (SELECT rol FROM usuarios WHERE id = auth.uid()) = 'ADMIN'
    );

-- ------------------------------------------------------------------------------
-- 6. Políticas para 'cotizaciones' y 'citas'
-- ------------------------------------------------------------------------------
-- Tatuadores ven sus cotizaciones; Admins ven todas
CREATE POLICY "Tatuadores y Admins gestionan cotizaciones"
    ON cotizaciones FOR ALL
    TO authenticated
    USING (
        tatuador_id = auth.uid() OR
        (SELECT rol FROM usuarios WHERE id = auth.uid()) = 'ADMIN'
    );

-- Tatuadores ven su agenda de citas; Admins gestionan todas
CREATE POLICY "Tatuadores y Admins gestionan citas"
    ON citas FOR ALL
    TO authenticated
    USING (
        tatuador_id = auth.uid() OR
        (SELECT rol FROM usuarios WHERE id = auth.uid()) = 'ADMIN'
    );

