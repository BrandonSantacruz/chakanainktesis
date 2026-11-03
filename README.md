# Chakana Ink - Arquitectura de Base de Datos Relacional

Este repositorio contiene el diseño, DDL, datos iniciales (`seed.sql`), políticas de seguridad (RLS) y consultas de referencia para la base de datos de la plataforma web del estudio de tatuajes **"Chakana Ink"**, optimizada para **PostgreSQL**, **Supabase** y **Neon**.

---

## 🏛️ 1. Diagrama Entidad-Relación (ER)

```mermaid
erDiagram
    usuarios ||--o{ tatuadores_estilos : "maneja"
    estilos ||--o{ tatuadores_estilos : "es manejado por"
    usuarios ||--o{ portafolio : "publica"
    estilos ||--o{ portafolio : "clasifica"
    
    estilos ||--o{ solicitudes : "sugerido en"
    usuarios ||--o{ solicitudes : "asignado / sugerido"
    
    solicitudes ||--o{ cotizaciones : "origina"
    usuarios ||--o{ cotizaciones : "cotiza"
    
    cotizaciones ||--o{ citas : "agenda"
    usuarios ||--o{ citas : "atiende"

    usuarios {
        UUID id PK
        VARCHAR nombre
        VARCHAR email UK
        VARCHAR password_hash
        rol_usuario rol "ADMIN | TATUADOR"
        VARCHAR telefono
        TEXT biografia
        BOOLEAN activo
        TIMESTAMPTZ fecha_creacion
    }

    estilos {
        UUID id PK
        VARCHAR nombre_estilo UK
        TEXT descripcion
        TEXT imagen_ejemplo_url
        BOOLEAN activo
    }

    tatuadores_estilos {
        UUID tatuador_id PK,FK
        UUID estilo_id PK,FK
        BOOLEAN es_especialidad_principal
        SMALLINT anios_experiencia
    }

    portafolio {
        UUID id PK
        UUID tatuador_id FK
        UUID estilo_id FK
        VARCHAR titulo
        TEXT descripcion
        TEXT imagen_url
        vector_512 embedding_vectorial "CLIP ViT-B/32"
    }

    solicitudes {
        UUID id PK
        VARCHAR codigo_seguimiento UK "CHK-XXXX"
        VARCHAR nombre_cliente
        VARCHAR contacto_cliente
        TEXT descripcion_idea
        VARCHAR zona_cuerpo
        VARCHAR tamano_cm
        TEXT imagen_referencia_url
        UUID estilo_sugerido_id FK
        UUID tatuador_sugerido_id FK
        estado_solicitud estado "PENDIENTE | COTIZADO | CITADO | RECHAZADO"
        TIMESTAMPTZ fecha_creacion
    }

    cotizaciones {
        UUID id PK
        UUID solicitud_id FK
        UUID tatuador_id FK
        NUMERIC precio_estimado
        SMALLINT numero_sesiones
        TEXT observaciones_tecnicas
        TIMESTAMPTZ fecha_emision
    }

    citas {
        UUID id PK
        UUID cotizacion_id FK
        UUID tatuador_id FK
        TIMESTAMPTZ fecha_hora
        INTEGER duracion_estimada_minutos
        estado_cita estado_cita "PROGRAMADA | COMPLETADA | CANCELADA"
        TEXT notas_cita
    }
```

---

## 💡 2. Decisiones de Arquitectura y Racional Técnico

### 2.1 Identificadores UUIDv4 (`gen_random_uuid()`)
- Se emplean **UUIDs v4** en lugar de enteros autoincrementales (`SERIAL`/`IDENTITY`) para evitar ataques de enumeración en URLs públicas (ej. perfiles de artistas, portafolios e imágenes).
- Facilita la sincronización descentralizada y es el estándar de facto en Supabase y arquitecturas Serverless.

### 2.2 Código de Seguimiento de Cliente (`CHK-XXXX`)
- Los clientes visitantes **no requieren cuenta** para cotizar.
- Se implementó la función y disparador `fn_generar_codigo_seguimiento()` que genera un identificador corto y memorable (ej. `CHK-8592`) con validación de colisiones en bucle y restricción `CHECK (codigo_seguimiento ~ '^CHK-[A-Z0-9]{4,10}$')`.

### 2.3 Similitud Vectorial con `pgvector`
- La columna `embedding_vectorial` en `portafolio` utiliza tipo `vector(512)`, estándar para embeddings visuales multimodales (como **OpenAI CLIP ViT-B/32**).
- Se implementó un índice **HNSW (Hierarchical Navigable Small World)** con operador de distancia coseno `vector_cosine_ops`, el cual supera en throughput y latencia a IVFFlat en búsquedas de recomendación visual.

### 2.4 Integridad Referencial y Estrategia de Borrado
- `ON DELETE CASCADE` en tablas dependientes de ciclo de vida directo (`tatuadores_estilos`, `portafolio` al borrar artista, `citas` al cancelar cotización).
- `ON DELETE RESTRICT` en entidades críticas para auditoría financiera y operativa (`cotizaciones` no pueden eliminarse si el usuario sigue existiendo; estilos con portafolios no pueden ser purgados por error).
- `ON DELETE SET NULL` en sugerencias de solicitudes (`estilo_sugerido_id`, `tatuador_sugerido_id`) para no perder la cotización del cliente si un estilo o usuario es reestructurado.

### 2.5 Estrategia de Indexación
- **Índices parciales:** `idx_citas_activas` solo indexa citas con estado `'PROGRAMADA'`, acelerando las validaciones de colisión de horarios para los tatuadores.
- **Normalización de correo:** Índice único funcional `idx_usuarios_email_lower` sobre `LOWER(email)` para garantizar unicidad insensible a mayúsculas/minúsculas.

---

## 🚀 3. Instrucciones de Despliegue

### Opción A: Despliegue en Supabase
1. Ingresa a tu panel en [Supabase](https://supabase.com).
2. Ve a la sección **SQL Editor**.
3. Pega y ejecuta el contenido de [`database/schema.sql`](file:///Users/brandonsantacruz/Desktop/Proyecto-tesis-estudio%20chakanaink/database/schema.sql).
4. Pega y ejecuta el contenido de [`database/seed.sql`](file:///Users/brandonsantacruz/Desktop/Proyecto-tesis-estudio%20chakanaink/database/seed.sql).
5. (Opcional recomendado) Si consumirás la API directa de Supabase desde el cliente web/móvil, ejecuta [`database/supabase_rls.sql`](file:///Users/brandonsantacruz/Desktop/Proyecto-tesis-estudio%20chakanaink/database/supabase_rls.sql).

### Opción B: Despliegue en Neon / PostgreSQL Estándar
1. Conéctate vía CLI o GUI (DBeaver, TablePlus, psql):
   ```bash
   psql "postgresql://[usuario]:[password]@[endpoint-neon].neon.tech/neondb?sslmode=require" -f database/schema.sql
   psql "postgresql://[usuario]:[password]@[endpoint-neon].neon.tech/neondb?sslmode=require" -f database/seed.sql
   ```

---

## 📂 4. Estructura de Archivos

- [`database/schema.sql`](file:///Users/brandonsantacruz/Desktop/Proyecto-tesis-estudio%20chakanaink/database/schema.sql): DDL completo con tipos ENUM, tablas, triggers, constraints e índices HNSW.
- [`database/seed.sql`](file:///Users/brandonsantacruz/Desktop/Proyecto-tesis-estudio%20chakanaink/database/seed.sql): Datos iniciales con 1 Admin, 2 Tatuadores, 4 Estilos requeridos, 5 piezas de portafolio con vectores generados y flujo de cotización/cita de prueba.
- [`database/supabase_rls.sql`](file:///Users/brandonsantacruz/Desktop/Proyecto-tesis-estudio%20chakanaink/database/supabase_rls.sql): Políticas de Row-Level Security según roles de usuario.
- [`database/queries.sql`](file:///Users/brandonsantacruz/Desktop/Proyecto-tesis-estudio%20chakanaink/database/queries.sql): Consultas de ejemplo (tracking de cliente, búsqueda semántica vectorial, agenda y métricas).

---

## 🤖 5. Motor de Inteligencia Artificial (Hugging Face CLIP)

El backend incorpora un servicio de IA multimodal (`src/services/aiService.js`) conectado a la API de inferencia gratuita de **Hugging Face** con el modelo **CLIP (`openai/clip-vit-base-patch32`)**:

1. **Entrada Multimodal:** Acepta texto (idea/descripción del cliente) o imagen (URL o Base64).
2. **Generación de Embedding (512 dimensiones):** Proyecta tanto imágenes como texto en el mismo espacio vectorial latente.
3. **Similitud Cosenoidal:** Calcula matemáticamente la afinidad entre el embedding de entrada y los vectores del portafolio.
4. **Recomendación Inteligente:** Retorna los **3 estilos más afines** y el **tatuador especialista** con mayor volumen de trabajos afines en dicho estilo.

### Endpoint de Recomendación
`POST /api/v1/ai/recomendar`

**Payload de ejemplo (por texto):**
```json
{
  "descripcion": "Quiero un colibrí posado en ramas de cantuta con trazos muy finos y delicados"
}
```

**Payload de ejemplo (por imagen):**
```json
{
  "imagen_url": "https://images.unsplash.com/photo-1560707303-4e980ce876ad"
}
```

---

## 💻 6. Ejecución del Servidor Backend

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env

# 3. Iniciar en modo desarrollo
npm run dev

# 4. Iniciar en producción
npm start
```

