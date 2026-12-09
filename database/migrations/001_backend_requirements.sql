-- Migration idempotente para instalaciones existentes de Chakana Ink.
ALTER TABLE solicitudes ADD COLUMN IF NOT EXISTS estimated_date DATE;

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

-- Hashes bcrypt de las credenciales iniciales definidas para cada rol.
INSERT INTO usuarios (id, nombre, email, password_hash, rol, activo)
VALUES
    ('33333333-3333-3333-3333-333333333333', 'Josué Ink', 'josue.ink@chakanaink.com', '$2b$12$Doei/b570s44XtgV81EaKesW8vRh9xN5N4tKgxaE9A6SEmi1FWcdO', 'ADMIN', true),
    ('22222222-2222-2222-2222-222222222222', 'Stev Black', 'stev.black@chakanaink.com', '$2b$12$jeOpUfeMKXVttQm0Ys2hy.gNjF1BqyaiXRs8oHWP4zzrBs90g6yTO', 'TATUADOR', true)
ON CONFLICT (id) DO UPDATE SET
    nombre = EXCLUDED.nombre,
    email = EXCLUDED.email,
    password_hash = EXCLUDED.password_hash,
    rol = EXCLUDED.rol,
    activo = true;
