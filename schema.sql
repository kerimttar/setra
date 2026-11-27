-- ============================================================================
-- SETRA VERİTABANI ŞEMASI (PostgreSQL)
-- Antrenman, beslenme, su, adım, güne özel hedefler, kilo, gelişim notları,
-- şablonlar ve şifre sıfırlama
-- ============================================================================


-- ----------------------------------------------------------------------------
-- [OPSİYONEL] TÜM TABLOLARI SIFIRDAN KURMAK İÇİN DROP BLOKU
-- ----------------------------------------------------------------------------
/*
DROP TABLE IF EXISTS workout_template_items CASCADE;
DROP TABLE IF EXISTS workout_templates CASCADE;
DROP TABLE IF EXISTS password_resets CASCADE;
DROP TABLE IF EXISTS daily_notes CASCADE;
DROP TABLE IF EXISTS weight_logs CASCADE;
DROP TABLE IF EXISTS step_logs CASCADE;
DROP TABLE IF EXISTS water_logs CASCADE;
DROP TABLE IF EXISTS daily_goals CASCADE;
DROP TABLE IF EXISTS favorite_meals CASCADE;
DROP TABLE IF EXISTS meal_logs CASCADE;
DROP TABLE IF EXISTS workout_logs CASCADE;
DROP TABLE IF EXISTS workouts CASCADE;
DROP TABLE IF EXISTS exercises CASCADE;
DROP TABLE IF EXISTS users CASCADE;
*/


-- ============================================================================
-- 1. KULLANICILAR & GÜNLÜK MAKRO/SU/ADIM HEDEFLERİ
-- ============================================================================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    goal_calories INT NOT NULL DEFAULT 2200,
    goal_protein INT NOT NULL DEFAULT 150,
    goal_carbs INT NOT NULL DEFAULT 200,
    goal_fat INT NOT NULL DEFAULT 70,
    goal_water INT NOT NULL DEFAULT 3000,
    goal_steps INT NOT NULL DEFAULT 10000,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE users
ADD COLUMN IF NOT EXISTS goal_steps INT NOT NULL DEFAULT 10000;


-- ============================================================================
-- 2. HAREKET TANIMLARI
-- ============================================================================
CREATE TABLE IF NOT EXISTS exercises (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    muscle_group VARCHAR(50) NOT NULL
);


-- ============================================================================
-- 3. ANTRENMAN BAŞLIKLARI (GÜNLÜK OTURUMLAR)
-- ============================================================================
CREATE TABLE IF NOT EXISTS workouts (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    workout_date DATE NOT NULL,
    title VARCHAR(40) NOT NULL DEFAULT 'Antrenman',
    UNIQUE(user_id, workout_date)
);


-- ============================================================================
-- 4. ANTRENMAN SET KAYITLARI
-- ============================================================================
CREATE TABLE IF NOT EXISTS workout_logs (
    id SERIAL PRIMARY KEY,
    workout_id INT NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    exercise_id INT NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT,
    set_number INT NOT NULL CHECK (set_number >= 1),
    weight_kg NUMERIC(5,2) NOT NULL CHECK (weight_kg >= 0),
    reps INT NOT NULL CHECK (reps >= 1),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================================
-- 5. GÜNLÜK ÖĞÜN KAYITLARI
-- ============================================================================
CREATE TABLE IF NOT EXISTS meal_logs (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    meal_date DATE NOT NULL,
    meal_type VARCHAR(30) NOT NULL,
    food_name VARCHAR(150) NOT NULL,
    unknown_macros BOOLEAN NOT NULL DEFAULT FALSE,
    calories INT NOT NULL DEFAULT 0,
    protein NUMERIC(5,1) NOT NULL DEFAULT 0,
    carbs NUMERIC(5,1) NOT NULL DEFAULT 0,
    fat NUMERIC(5,1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================================
-- 6. FAVORİ ÖĞÜNLER
-- ============================================================================
CREATE TABLE IF NOT EXISTS favorite_meals (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    food_name VARCHAR(150) NOT NULL,
    unknown_macros BOOLEAN NOT NULL DEFAULT FALSE,
    calories INT NOT NULL DEFAULT 0,
    protein NUMERIC(5,1) NOT NULL DEFAULT 0,
    carbs NUMERIC(5,1) NOT NULL DEFAULT 0,
    fat NUMERIC(5,1) NOT NULL DEFAULT 0
);


-- ============================================================================
-- 7. GÜNE ÖZEL HEDEFLER (REFEED / DİNLENME GÜNÜ VB.)
-- ============================================================================
CREATE TABLE IF NOT EXISTS daily_goals (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    goal_date DATE NOT NULL,
    calories INT NOT NULL,
    protein INT NOT NULL,
    carbs INT NOT NULL,
    fat INT NOT NULL,
    water INT NOT NULL,
    steps INT NOT NULL,
    UNIQUE(user_id, goal_date)
);


-- ============================================================================
-- 8. GÜNLÜK SU TAKİBİ
-- ============================================================================
CREATE TABLE IF NOT EXISTS water_logs (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    log_date DATE NOT NULL,
    amount_ml INT NOT NULL DEFAULT 0 CHECK (amount_ml >= 0),
    UNIQUE(user_id, log_date)
);


-- ============================================================================
-- 9. GÜNLÜK ADIM TAKİBİ
-- ============================================================================
CREATE TABLE IF NOT EXISTS step_logs (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    log_date DATE NOT NULL,
    steps INT NOT NULL DEFAULT 0 CHECK (steps >= 0),
    UNIQUE(user_id, log_date)
);


-- ============================================================================
-- 10. KİLO GEÇMİŞİ
-- ============================================================================
CREATE TABLE IF NOT EXISTS weight_logs (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    log_date DATE NOT NULL,
    weight_kg NUMERIC(5,2) NOT NULL CHECK (weight_kg BETWEEN 20 AND 400),
    UNIQUE(user_id, log_date)
);


-- ============================================================================
-- 11. GELİŞİM GÜNLÜĞÜ (GÜNLÜK NOTLAR)
-- ============================================================================
CREATE TABLE IF NOT EXISTS daily_notes (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    note_date DATE NOT NULL,
    note_text TEXT NOT NULL,
    UNIQUE(user_id, note_date)
);


-- ============================================================================
-- 12. ŞİFRE SIFIRLAMA DOĞRULAMA KODLARI
-- ============================================================================
CREATE TABLE IF NOT EXISTS password_resets (
    id SERIAL PRIMARY KEY,
    email VARCHAR(150) NOT NULL,
    code_hash TEXT NOT NULL,
    reset_token TEXT,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================================
-- 13. ANTRENMAN ŞABLONLARI (RUTİN BAŞLIKLARI)
-- Kullanıcının "Push", "Pull", "Bacak" gibi kayıtlı program şablonları.
-- ============================================================================
CREATE TABLE IF NOT EXISTS workout_templates (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================================
-- 14. ANTRENMAN ŞABLON HAREKETLERİ
-- Bir şablonun içindeki hareket sırası ve hedeflenen set sayısı.
-- ============================================================================
CREATE TABLE IF NOT EXISTS workout_template_items (
    id SERIAL PRIMARY KEY,
    template_id INT NOT NULL REFERENCES workout_templates(id) ON DELETE CASCADE,
    exercise_id INT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    target_sets INT NOT NULL DEFAULT 3 CHECK (target_sets >= 1 AND target_sets <= 15),
    sort_order INT NOT NULL DEFAULT 1
);


-- ============================================================================
-- PERFORMANS İNDEKSLERİ
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_workouts_user_date ON workouts(user_id, workout_date);
CREATE INDEX IF NOT EXISTS idx_meals_user_date ON meal_logs(user_id, meal_date);
CREATE INDEX IF NOT EXISTS idx_weights_user_date ON weight_logs(user_id, log_date);
CREATE INDEX IF NOT EXISTS idx_steps_user_date ON step_logs(user_id, log_date);
CREATE INDEX IF NOT EXISTS idx_daily_goals_user_date ON daily_goals(user_id, goal_date);
CREATE INDEX IF NOT EXISTS idx_templates_user ON workout_templates(user_id);