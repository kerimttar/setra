require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

const JWT_SECRET = process.env.JWT_SECRET || 'setra_gizli_anahtar_2026';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// JWT DOĞRULAMA MIDDLEWARE'İ
// ==========================================
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Erişim reddedildi. Lütfen tekrar giriş yap.' });
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({ error: 'Oturum süren dolmuş. Lütfen tekrar giriş yap.' });
        }
        req.userId = decoded.id;
        next();
    });
}

// ==========================================
// 1. GİRİŞ, KAYIT & 3 AŞAMALI ŞİFRE SIFIRLAMA (PUBLIC)
// ==========================================
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const userRes = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userRes.rows.length === 0) {
            return res.status(404).json({ error: 'Bu kullanıcı adına ait kayıt bulunamadı. Önce Kayıt Ol sekmesinden hesap oluştur.' });
        }

        const user = userRes.rows[0];
        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) {
            return res.status(401).json({ error: 'Hatalı şifre girdin!' });
        }

        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ user: { id: user.id, email: user.email }, token });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/register', async (req, res) => {
    const { email, password } = req.body;
    try {
        const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
        if (existing.rows.length > 0) {
            return res.status(400).json({ error: 'Bu e-posta veya kullanıcı adı zaten kullanımda.' });
        }

        const hash = await bcrypt.hash(password, 10);
        const newUser = await pool.query(
            'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
            [email, hash]
        );

        const user = newUser.rows[0];
        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({ user, token });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/forgot-password/send-code', async (req, res) => {
    const { email } = req.body;
    try {
        const userRes = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
        if (userRes.rows.length === 0) {
            return res.status(404).json({ error: 'Bu e-posta adresine kayıtlı bir hesap bulunamadı.' });
        }

        const code = String(Math.floor(100000 + Math.random() * 900000));
        const codeHash = await bcrypt.hash(code, 10);
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await pool.query('UPDATE password_resets SET used = TRUE WHERE email = $1 AND used = FALSE', [email]);
        await pool.query(
            'INSERT INTO password_resets (email, code_hash, expires_at) VALUES ($1, $2, $3)',
            [email, codeHash, expiresAt]
        );

        if (process.env.SMTP_USER && process.env.SMTP_PASS) {
            await transporter.sendMail({
                from: `"Setra" <${process.env.SMTP_USER}>`,
                to: email,
                subject: 'Setra - Şifre Sıfırlama Kodun',
                html: `
                    <div style="font-family:sans-serif; background:#0d1117; color:#f0f6fc; padding:24px; border-radius:12px; max-width:420px;">
                        <h2 style="color:#10b981; margin-top:0;">Setra Şifre Sıfırlama</h2>
                        <p>Hesabının şifresini yenilemek için doğrulama kodun:</p>
                        <div style="font-size:28px; font-weight:bold; letter-spacing:6px; background:#161b22; padding:14px; text-align:center; border-radius:8px; color:#10b981;">
                            ${code}
                        </div>
                        <p style="font-size:12px; color:#8b949e; margin-top:16px;">Bu kod 10 dakika boyunca geçerlidir.</p>
                    </div>
                `
            });
        } else {
            console.log(`\n[GELİŞTİRME MODU] ${email} için doğrulama kodu: ${code}\n`);
        }

        res.json({ success: true, message: 'Doğrulama kodu gönderildi.' });
    } catch (err) {
        res.status(500).json({ error: 'Mail gönderilemedi: ' + err.message });
    }
});

app.post('/api/forgot-password/verify-code', async (req, res) => {
    const { email, code } = req.body;
    try {
        const resetRes = await pool.query(
            'SELECT * FROM password_resets WHERE email = $1 AND used = FALSE ORDER BY id DESC LIMIT 1',
            [email]
        );

        if (resetRes.rows.length === 0) {
            return res.status(400).json({ error: 'Aktif bir doğrulama kodu bulunamadı.' });
        }

        const record = resetRes.rows[0];
        if (new Date() > new Date(record.expires_at)) {
            return res.status(400).json({ error: 'Kodun süresi dolmuş. Lütfen yeni kod iste.' });
        }

        const isValid = await bcrypt.compare(String(code), record.code_hash);
        if (!isValid) {
            return res.status(401).json({ error: 'Girdiğin kod hatalı!' });
        }

        const resetToken = crypto.randomBytes(32).toString('hex');
        await pool.query('UPDATE password_resets SET reset_token = $1 WHERE id = $2', [resetToken, record.id]);

        res.json({ success: true, reset_token: resetToken });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/forgot-password/reset', async (req, res) => {
    const { email, reset_token, new_password } = req.body;
    try {
        const resetRes = await pool.query(
            'SELECT * FROM password_resets WHERE email = $1 AND reset_token = $2 AND used = FALSE',
            [email, reset_token]
        );

        if (resetRes.rows.length === 0) {
            return res.status(403).json({ error: 'Geçersiz veya süresi dolmuş işlem.' });
        }

        const record = resetRes.rows[0];
        if (new Date() > new Date(record.expires_at)) {
            return res.status(400).json({ error: 'İşlem süresi dolmuş, baştan kod iste.' });
        }

        const passHash = await bcrypt.hash(new_password, 10);
        await pool.query('UPDATE users SET password_hash = $1 WHERE email = $2', [passHash, email]);
        await pool.query('UPDATE password_resets SET used = TRUE WHERE id = $1', [record.id]);

        res.json({ success: true, message: 'Şifren başarıyla güncellendi! Yeni şifrenle giriş yapabilirsin.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// 2. KULLANICININ TÜM VERİLERİNİ ÇEKME (JWT KORUMALI)
// ==========================================
app.get('/api/state', authenticateToken, async (req, res) => {
    const userId = req.userId;
    try {
        const [
            userRes,
            dailyGoalsRes,
            exRes,
            workoutsRes,
            logsRes,
            mealsRes,
            favRes,
            waterRes,
            stepsRes,
            weightRes,
            notesRes,
            templatesRes,
            templateItemsRes
        ] = await Promise.all([
            pool.query('SELECT goal_calories, goal_protein, goal_carbs, goal_fat, goal_water, goal_steps FROM users WHERE id = $1', [userId]),
            pool.query('SELECT TO_CHAR(goal_date, \'YYYY-MM-DD\') AS date, calories, protein, carbs, fat, water, steps FROM daily_goals WHERE user_id = $1', [userId]),
            pool.query('SELECT id, user_id, name, muscle_group FROM exercises WHERE user_id IS NULL OR user_id = $1 ORDER BY name ASC, id ASC', [userId]),
            pool.query('SELECT id, TO_CHAR(workout_date, \'YYYY-MM-DD\') AS date, title FROM workouts WHERE user_id = $1', [userId]),
            pool.query(`
                SELECT wl.id, TO_CHAR(w.workout_date, 'YYYY-MM-DD') AS date, wl.exercise_id, e.name AS exercise_name, wl.set_number, wl.weight_kg::float, wl.reps
                FROM workout_logs wl
                JOIN workouts w ON wl.workout_id = w.id
                JOIN exercises e ON wl.exercise_id = e.id
                WHERE w.user_id = $1
                ORDER BY wl.id ASC
            `, [userId]),
            pool.query('SELECT id, TO_CHAR(meal_date, \'YYYY-MM-DD\') AS date, meal_type, food_name, unknown_macros, calories, protein::float, carbs::float, fat::float FROM meal_logs WHERE user_id = $1 ORDER BY id ASC', [userId]),
            pool.query('SELECT id, food_name, unknown_macros, calories, protein::float, carbs::float, fat::float FROM favorite_meals WHERE user_id = $1 ORDER BY id ASC', [userId]),
            pool.query('SELECT TO_CHAR(log_date, \'YYYY-MM-DD\') AS date, amount_ml FROM water_logs WHERE user_id = $1', [userId]),
            pool.query('SELECT TO_CHAR(log_date, \'YYYY-MM-DD\') AS date, steps FROM step_logs WHERE user_id = $1', [userId]),
            pool.query('SELECT TO_CHAR(log_date, \'YYYY-MM-DD\') AS date, weight_kg::float FROM weight_logs WHERE user_id = $1 ORDER BY log_date DESC', [userId]),
            pool.query('SELECT TO_CHAR(note_date, \'YYYY-MM-DD\') AS date, note_text FROM daily_notes WHERE user_id = $1', [userId]),
            pool.query('SELECT id, name FROM workout_templates WHERE user_id = $1 ORDER BY id ASC', [userId]),
            pool.query(`
                SELECT wti.id, wti.template_id, wti.exercise_id, e.name AS exercise_name, e.muscle_group, wti.target_sets, wti.sort_order
                FROM workout_template_items wti
                JOIN workout_templates wt ON wti.template_id = wt.id
                JOIN exercises e ON wti.exercise_id = e.id
                WHERE wt.user_id = $1
                ORDER BY wti.sort_order ASC, wti.id ASC
            `, [userId])
        ]);

        if (userRes.rows.length === 0) return res.status(404).json({ error: 'Kullanıcı bulunamadı' });

        const u = userRes.rows[0];
        const dailyGoals = {};
        dailyGoalsRes.rows.forEach(dg => {
            dailyGoals[dg.date] = {
                calories: dg.calories,
                protein: dg.protein,
                carbs: dg.carbs,
                fat: dg.fat,
                water: dg.water,
                steps: dg.steps
            };
        });

        const workouts = {};
        workoutsRes.rows.forEach(w => {
            workouts[w.date] = { title: w.title, logs: [] };
        });
        logsRes.rows.forEach(l => {
            if (!workouts[l.date]) workouts[l.date] = { title: 'Antrenman', logs: [] };
            workouts[l.date].logs.push(l);
        });

        const meals = {};
        mealsRes.rows.forEach(m => {
            if (!meals[m.date]) meals[m.date] = [];
            meals[m.date].push(m);
        });

        const water = {};
        waterRes.rows.forEach(w => { water[w.date] = w.amount_ml; });

        const steps = {};
        stepsRes.rows.forEach(s => { steps[s.date] = s.steps; });

        const notes = {};
        notesRes.rows.forEach(n => { notes[n.date] = n.note_text; });

        const templates = templatesRes.rows.map(t => ({
            id: t.id,
            name: t.name,
            items: templateItemsRes.rows.filter(item => item.template_id === t.id)
        }));

        res.json({
            goals: {
                calories: u.goal_calories,
                protein: u.goal_protein,
                carbs: u.goal_carbs,
                fat: u.goal_fat,
                water: u.goal_water,
                steps: u.goal_steps ?? 10000
            },
            dailyGoals,
            exercises: exRes.rows,
            workouts,
            meals,
            water,
            steps,
            notes,
            favorites: favRes.rows,
            weights: weightRes.rows,
            templates
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// 3. SPOR MODÜLÜ, HAREKET & ŞABLON ENDPOINTLERİ (JWT KORUMALI)
// ==========================================
app.post('/api/exercises', authenticateToken, async (req, res) => {
    const { name, muscle_group } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO exercises (user_id, name, muscle_group) VALUES ($1, $2, $3) RETURNING *',
            [req.userId, name, muscle_group]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/exercises/:id', authenticateToken, async (req, res) => {
    const { name, muscle_group } = req.body;
    try {
        if (!name || !muscle_group) {
            return res.status(400).json({ error: 'Hareket adı ve kas bölgesi zorunludur.' });
        }
        const result = await pool.query(
            'UPDATE exercises SET name = $1, muscle_group = $2 WHERE id = $3 AND user_id = $4 RETURNING *',
            [name.trim(), muscle_group, req.params.id, req.userId]
        );
        if (result.rows.length === 0) {
            return res.status(403).json({ error: 'Sadece kendi eklediğin özel hareketleri düzenleyebilirsin.' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/exercises/:id', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'DELETE FROM exercises WHERE id = $1 AND user_id = $2 RETURNING id',
            [req.params.id, req.userId]
        );
        if (result.rows.length === 0) {
            return res.status(403).json({ error: 'Sadece kendi eklediğin özel hareketleri silebilirsin.' });
        }
        res.json({ success: true });
    } catch (err) {
        if (err.code === '23503') {
            return res.status(400).json({ error: 'Bu hareket geçmiş antrenman setlerinde kullanıldığı için silinemez. Adını düzenleyebilirsin.' });
        }
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/workouts/title', authenticateToken, async (req, res) => {
    const { date, title } = req.body;
    try {
        const result = await pool.query(`
            INSERT INTO workouts (user_id, workout_date, title)
            VALUES ($1, $2, $3)
            ON CONFLICT (user_id, workout_date)
            DO UPDATE SET title = EXCLUDED.title
            RETURNING *
        `, [req.userId, date, title]);
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/workouts/logs', authenticateToken, async (req, res) => {
    const { date, exercise_id, set_number, weight_kg, reps } = req.body;
    try {
        const workoutRes = await pool.query(`
            INSERT INTO workouts (user_id, workout_date, title)
            VALUES ($1, $2, 'Antrenman')
            ON CONFLICT (user_id, workout_date) DO UPDATE SET title = workouts.title
            RETURNING id
        `, [req.userId, date]);

        const workoutId = workoutRes.rows[0].id;
        const logRes = await pool.query(`
            INSERT INTO workout_logs (workout_id, exercise_id, set_number, weight_kg, reps)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `, [workoutId, exercise_id, set_number, weight_kg, reps]);

        res.json(logRes.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/workouts/logs/:id', authenticateToken, async (req, res) => {
    const { weight_kg, reps } = req.body;
    try {
        if (Number(weight_kg) < 0 || Number(reps) < 1) {
            return res.status(400).json({ error: 'Ağırlık 0 veya üzeri, tekrar en az 1 olmalıdır.' });
        }
        const result = await pool.query(`
            UPDATE workout_logs
            SET weight_kg = $1, reps = $2
            WHERE id = $3 AND workout_id IN (SELECT id FROM workouts WHERE user_id = $4)
            RETURNING *
        `, [weight_kg, reps, req.params.id, req.userId]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Güncellenecek set kaydı bulunamadı.' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/workouts/copy-last', authenticateToken, async (req, res) => {
    const { date, exercise_id } = req.body;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const lastDateRes = await client.query(`
            SELECT w.id, w.workout_date
            FROM workouts w
            JOIN workout_logs wl ON wl.workout_id = w.id
            WHERE w.user_id = $1 AND wl.exercise_id = $2 AND w.workout_date < $3
            ORDER BY w.workout_date DESC
            LIMIT 1
        `, [req.userId, exercise_id, date]);

        if (lastDateRes.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ error: 'Bu hareket için kopyalanacak önceki antrenman bulunamadı.' });
        }

        const prevWorkoutId = lastDateRes.rows[0].id;
        const prevSetsRes = await client.query(`
            SELECT weight_kg, reps
            FROM workout_logs
            WHERE workout_id = $1 AND exercise_id = $2
            ORDER BY id ASC
        `, [prevWorkoutId, exercise_id]);

        const targetWorkoutRes = await client.query(`
            INSERT INTO workouts (user_id, workout_date, title)
            VALUES ($1, $2, 'Antrenman')
            ON CONFLICT (user_id, workout_date) DO UPDATE SET title = workouts.title
            RETURNING id
        `, [req.userId, date]);

        const targetWorkoutId = targetWorkoutRes.rows[0].id;

        const existingCountRes = await client.query(
            'SELECT COUNT(*)::int AS cnt FROM workout_logs WHERE workout_id = $1 AND exercise_id = $2',
            [targetWorkoutId, exercise_id]
        );
        let nextSetNum = existingCountRes.rows[0].cnt + 1;

        for (const s of prevSetsRes.rows) {
            await client.query(`
                INSERT INTO workout_logs (workout_id, exercise_id, set_number, weight_kg, reps)
                VALUES ($1, $2, $3, $4, $5)
            `, [targetWorkoutId, exercise_id, nextSetNum++, s.weight_kg, s.reps]);
        }

        await client.query('COMMIT');
        res.json({ success: true, copiedCount: prevSetsRes.rows.length });
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
});

app.delete('/api/workouts/logs/:id', authenticateToken, async (req, res) => {
    try {
        await pool.query(`
            DELETE FROM workout_logs
            WHERE id = $1 AND workout_id IN (SELECT id FROM workouts WHERE user_id = $2)
        `, [req.params.id, req.userId]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ANTRENMAN ŞABLONLARI (RUTİNLER)
app.post('/api/templates', authenticateToken, async (req, res) => {
    const { name, items } = req.body;
    const client = await pool.connect();
    try {
        if (!name || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'Şablon adı ve en az 1 hareket seçmelisin.' });
        }

        await client.query('BEGIN');
        const tplRes = await client.query(
            'INSERT INTO workout_templates (user_id, name) VALUES ($1, $2) RETURNING id, name',
            [req.userId, name.trim().slice(0, 50)]
        );
        const templateId = tplRes.rows[0].id;

        for (let i = 0; i < items.length; i++) {
            const it = items[i];
            await client.query(
                'INSERT INTO workout_template_items (template_id, exercise_id, target_sets, sort_order) VALUES ($1, $2, $3, $4)',
                [templateId, Number(it.exercise_id), Math.max(1, Math.min(15, Number(it.target_sets) || 3)), i + 1]
            );
        }

        await client.query('COMMIT');
        res.status(201).json(tplRes.rows[0]);
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
});

app.delete('/api/templates/:id', authenticateToken, async (req, res) => {
    try {
        await pool.query(
            'DELETE FROM workout_templates WHERE id = $1 AND user_id = $2',
            [req.params.id, req.userId]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// 4. DİYET, SU, ADIM, FAVORİLER & HEDEFLER (JWT KORUMALI)
// ==========================================
app.put('/api/goals', authenticateToken, async (req, res) => {
    const { calories, protein, carbs, fat, water, steps, date, only_for_date } = req.body;
    const stepGoal = Number(steps ?? 10000);

    try {
        if (only_for_date && date) {
            await pool.query(`
                INSERT INTO daily_goals (user_id, goal_date, calories, protein, carbs, fat, water, steps)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                ON CONFLICT (user_id, goal_date)
                DO UPDATE SET
                    calories = EXCLUDED.calories,
                    protein = EXCLUDED.protein,
                    carbs = EXCLUDED.carbs,
                    fat = EXCLUDED.fat,
                    water = EXCLUDED.water,
                    steps = EXCLUDED.steps
            `, [req.userId, date, calories, protein, carbs, fat, water, stepGoal]);
            return res.json({ success: true, scoped: 'date' });
        }

        await pool.query(`
            UPDATE users 
            SET goal_calories = $1, goal_protein = $2, goal_carbs = $3, goal_fat = $4, goal_water = $5, goal_steps = $6
            WHERE id = $7
        `, [calories, protein, carbs, fat, water, stepGoal, req.userId]);

        if (date) {
            await pool.query(`
                UPDATE daily_goals
                SET calories = $1, protein = $2, carbs = $3, fat = $4, water = $5, steps = $6
                WHERE user_id = $7 AND goal_date = $8
            `, [calories, protein, carbs, fat, water, stepGoal, req.userId, date]);
        }

        res.json({ success: true, scoped: 'global' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/goals/daily/:date', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM daily_goals WHERE user_id = $1 AND goal_date = $2', [req.userId, req.params.date]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/water', authenticateToken, async (req, res) => {
    const { date, delta } = req.body;
    try {
        const result = await pool.query(`
            INSERT INTO water_logs (user_id, log_date, amount_ml)
            VALUES ($1, $2, GREATEST(0, $3))
            ON CONFLICT (user_id, log_date)
            DO UPDATE SET amount_ml = GREATEST(0, water_logs.amount_ml + $3)
            RETURNING amount_ml
        `, [req.userId, date, delta]);
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/water/:date', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM water_logs WHERE user_id = $1 AND log_date = $2', [req.userId, req.params.date]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/steps', authenticateToken, async (req, res) => {
    const { date, delta, set_total } = req.body;
    try {
        if (typeof set_total === 'number' && !Number.isNaN(set_total)) {
            const cleanTotal = Math.max(0, Math.round(set_total));
            const result = await pool.query(`
                INSERT INTO step_logs (user_id, log_date, steps)
                VALUES ($1, $2, $3)
                ON CONFLICT (user_id, log_date)
                DO UPDATE SET steps = EXCLUDED.steps
                RETURNING steps
            `, [req.userId, date, cleanTotal]);
            return res.json(result.rows[0]);
        }

        const stepDelta = Math.round(Number(delta) || 0);
        const result = await pool.query(`
            INSERT INTO step_logs (user_id, log_date, steps)
            VALUES ($1, $2, GREATEST(0, $3))
            ON CONFLICT (user_id, log_date)
            DO UPDATE SET steps = GREATEST(0, step_logs.steps + $3)
            RETURNING steps
        `, [req.userId, date, stepDelta]);
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/steps/:date', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM step_logs WHERE user_id = $1 AND log_date = $2', [req.userId, req.params.date]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/meals', authenticateToken, async (req, res) => {
    const { date, meal_type, food_name, unknown_macros, calories, protein, carbs, fat, save_as_favorite } = req.body;
    try {
        const mealRes = await pool.query(`
            INSERT INTO meal_logs (user_id, meal_date, meal_type, food_name, unknown_macros, calories, protein, carbs, fat)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *
        `, [req.userId, date, meal_type, food_name, unknown_macros, calories, protein, carbs, fat]);

        if (save_as_favorite) {
            await pool.query(`
                INSERT INTO favorite_meals (user_id, food_name, unknown_macros, calories, protein, carbs, fat)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
            `, [req.userId, food_name, unknown_macros, calories, protein, carbs, fat]);
        }

        res.json(mealRes.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/meals/:id', authenticateToken, async (req, res) => {
    const { meal_type, food_name, unknown_macros, calories, protein, carbs, fat } = req.body;
    try {
        await pool.query(`
            UPDATE meal_logs
            SET meal_type = $1, food_name = $2, unknown_macros = $3, calories = $4, protein = $5, carbs = $6, fat = $7
            WHERE id = $8 AND user_id = $9
        `, [meal_type, food_name, unknown_macros, calories, protein, carbs, fat, req.params.id, req.userId]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/meals/:id', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM meal_logs WHERE id = $1 AND user_id = $2', [req.params.id, req.userId]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/favorites/:id', authenticateToken, async (req, res) => {
    const { food_name, unknown_macros, calories, protein, carbs, fat } = req.body;
    try {
        await pool.query(`
            UPDATE favorite_meals 
            SET food_name = $1, unknown_macros = $2, calories = $3, protein = $4, carbs = $5, fat = $6
            WHERE id = $7 AND user_id = $8
        `, [food_name, unknown_macros, calories, protein, carbs, fat, req.params.id, req.userId]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/favorites/:id', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM favorite_meals WHERE id = $1 AND user_id = $2', [req.params.id, req.userId]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// 5. KİLO & GÜNLÜK NOTLAR (JWT KORUMALI)
// ==========================================
app.post('/api/weights', authenticateToken, async (req, res) => {
    const { date, weight_kg } = req.body;
    try {
        const result = await pool.query(`
            INSERT INTO weight_logs (user_id, log_date, weight_kg)
            VALUES ($1, $2, $3)
            ON CONFLICT (user_id, log_date)
            DO UPDATE SET weight_kg = EXCLUDED.weight_kg
            RETURNING *
        `, [req.userId, date, weight_kg]);
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/weights/:date', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM weight_logs WHERE user_id = $1 AND log_date = $2', [req.userId, req.params.date]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/notes', authenticateToken, async (req, res) => {
    const { date, note_text } = req.body;
    try {
        if (!note_text) {
            await pool.query('DELETE FROM daily_notes WHERE user_id = $1 AND note_date = $2', [req.userId, date]);
            return res.json({ deleted: true });
        }
        const result = await pool.query(`
            INSERT INTO daily_notes (user_id, note_date, note_text)
            VALUES ($1, $2, $3)
            ON CONFLICT (user_id, note_date)
            DO UPDATE SET note_text = EXCLUDED.note_text
            RETURNING *
        `, [req.userId, date, note_text]);
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/notes/:date', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM daily_notes WHERE user_id = $1 AND note_date = $2', [req.userId, req.params.date]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// 6. ŞİFRE DEĞİŞTİRME & HESAP SİLME (JWT KORUMALI)
// ==========================================
app.put('/api/account/password', authenticateToken, async (req, res) => {
    const { current_password, new_password } = req.body;
    try {
        if (!current_password || !new_password) {
            return res.status(400).json({ error: 'Mevcut şifre ve yeni şifre zorunludur.' });
        }

        if (String(new_password).length < 8) {
            return res.status(400).json({ error: 'Yeni şifre en az 8 karakter olmalıdır.' });
        }

        if (current_password === new_password) {
            return res.status(400).json({ error: 'Yeni şifre mevcut şifrenle aynı olamaz.' });
        }

        const userRes = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.userId]);
        if (userRes.rows.length === 0) {
            return res.status(404).json({ error: 'Kullanıcı kaydı bulunamadı.' });
        }

        const isMatch = await bcrypt.compare(current_password, userRes.rows[0].password_hash);
        if (!isMatch) {
            return res.status(401).json({ error: 'Mevcut şifren hatalı.' });
        }

        const newHash = await bcrypt.hash(new_password, 10);
        await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, req.userId]);

        res.json({ success: true, message: 'Şifren başarıyla güncellendi!' });
    } catch (err) {
        res.status(500).json({ error: 'Şifre güncellenirken hata oluştu: ' + err.message });
    }
});

app.delete('/api/account', authenticateToken, async (req, res) => {
    const userId = req.userId;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const userRes = await client.query('SELECT email FROM users WHERE id = $1', [userId]);
        if (userRes.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ error: 'Kullanıcı kaydı bulunamadı.' });
        }

        const userEmail = userRes.rows[0].email;

        await client.query('DELETE FROM password_resets WHERE email = $1', [userEmail]);
        await client.query('DELETE FROM users WHERE id = $1', [userId]);

        await client.query('COMMIT');
        res.json({ success: true, message: 'Hesabın ve tüm verilerin kalıcı olarak silindi.' });
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: 'Hesap silinirken hata oluştu: ' + err.message });
    } finally {
        client.release();
    }
});

app.listen(PORT, () => {
    console.log(`Setra sunucusu http://localhost:${PORT} adresinde çalışıyor.`);
});