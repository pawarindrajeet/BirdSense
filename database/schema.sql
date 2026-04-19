-- ============================================================
-- BirdSense — Complete Database Schema
-- Compatible with: PostgreSQL 14+
-- ============================================================

-- ── Users ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(120)    NOT NULL,
    email       VARCHAR(255)    NOT NULL UNIQUE,
    hashed_pw   VARCHAR(255)    NOT NULL,
    role        VARCHAR(20)     NOT NULL DEFAULT 'user'
                                CHECK (role IN ('user', 'admin')),
    is_active   BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);


-- ── Birds ────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS birds (
    id                  SERIAL PRIMARY KEY,
    name                VARCHAR(120)    NOT NULL UNIQUE,
    scientific_name     VARCHAR(180)    NOT NULL,
    family              VARCHAR(120),
    "order"             VARCHAR(120),
    type                VARCHAR(80),
    region              VARCHAR(120),
    habitat             VARCHAR(255),
    diet                VARCHAR(255),
    description         TEXT,
    conservation_status VARCHAR(80),
    iucn_status         VARCHAR(10),
    avg_length_cm       NUMERIC(6,2),
    avg_weight_kg       NUMERIC(6,3),
    wingspan_cm         NUMERIC(6,2),
    lifespan_years      INTEGER,
    breeding_season     VARCHAR(120),
    clutch_size         VARCHAR(80),
    interesting_facts   JSONB,
    tags                JSONB,
    image_url           VARCHAR(512),
    audio_url           VARCHAR(512),
    is_active           BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_birds_name   ON birds(name);
CREATE INDEX IF NOT EXISTS idx_birds_region ON birds(region);
CREATE INDEX IF NOT EXISTS idx_birds_type   ON birds(type);


-- ── Audio Samples ────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS audio_samples (
    id          SERIAL PRIMARY KEY,
    bird_id     INTEGER         NOT NULL REFERENCES birds(id) ON DELETE CASCADE,
    file_path   VARCHAR(512)    NOT NULL,
    duration_s  NUMERIC(8,2),
    source      VARCHAR(120),       -- 'xeno-canto', 'recorded', 'uploaded'
    created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audio_bird ON audio_samples(bird_id);


-- ── Predictions ──────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS predictions (
    id               SERIAL PRIMARY KEY,
    user_id          INTEGER         REFERENCES users(id) ON DELETE SET NULL,
    bird_id          INTEGER         REFERENCES birds(id) ON DELETE SET NULL,
    bird_name        VARCHAR(120),
    confidence       NUMERIC(5,2)    NOT NULL,
    recognized       BOOLEAN         NOT NULL DEFAULT FALSE,
    audio_file       VARCHAR(512),
    top_predictions  JSONB,          -- list of {bird_name, confidence}
    features_used    JSONB,          -- optional metadata
    created_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_pred_user    ON predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_pred_bird    ON predictions(bird_id);
CREATE INDEX IF NOT EXISTS idx_pred_created ON predictions(created_at DESC);


-- ── Sample data: admin user ──────────────────────────────────
-- Replace the hash below with a freshly generated one via seed.py

INSERT INTO users (name, email, hashed_pw, role)
VALUES (
    'Admin',
    'admin@birdsense.com',
    '$2b$12$placeholder_run_seed_py_to_insert_real_hash',
    'admin'
) ON CONFLICT (email) DO NOTHING;


-- ── Useful views ─────────────────────────────────────────────

CREATE OR REPLACE VIEW prediction_summary AS
SELECT
    p.id,
    u.name          AS user_name,
    u.email         AS user_email,
    p.bird_name,
    b.scientific_name,
    p.confidence,
    p.recognized,
    p.created_at
FROM predictions p
LEFT JOIN users u ON p.user_id = u.id
LEFT JOIN birds b ON p.bird_id = b.id;


CREATE OR REPLACE VIEW bird_stats AS
SELECT
    b.id,
    b.name,
    b.type,
    b.region,
    COUNT(p.id)                                 AS total_predictions,
    ROUND(AVG(p.confidence)::NUMERIC, 2)        AS avg_confidence,
    COUNT(CASE WHEN p.recognized THEN 1 END)    AS recognized_count
FROM birds b
LEFT JOIN predictions p ON b.id = p.bird_id
GROUP BY b.id, b.name, b.type, b.region;