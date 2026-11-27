document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. DOM ELEMENTLERİ
    // ==========================================
    const authSection = document.getElementById('auth-section');
    const appSection = document.getElementById('app-section');
    const loginForm = document.getElementById('login-form');
    const changePasswordForm = document.getElementById('change-password-form');
    const logoutBtn = document.getElementById('logout-btn');
    const deleteAccountBtn = document.getElementById('delete-account-btn');
    const exportJsonBtn = document.getElementById('export-json-btn');
    const exportCsvBtn = document.getElementById('export-csv-btn');
    const activeDateInput = document.getElementById('active-date');
    const mobileActiveDateInput = document.getElementById('mobile-active-date');
    const toastContainer = document.getElementById('toast-container');

    // Sekmeler
    const tabBtns = document.querySelectorAll('.tab-btn');
    const moduleContents = document.querySelectorAll('.module-content');

    // Spor Modülü Elementleri
    const workoutHeaderForm = document.getElementById('workout-header-form');
    const workoutTitleInput = document.getElementById('workout-title');
    const exerciseSelect = document.getElementById('exercise-select');
    const editExBtn = document.getElementById('edit-ex-btn');
    const deleteExBtn = document.getElementById('delete-ex-btn');
    const exerciseHistoryBox = document.getElementById('exercise-history-box');
    const setLogForm = document.getElementById('set-log-form');
    const workoutLogsList = document.getElementById('workout-logs-list');
    const activeRoutineBanner = document.getElementById('active-routine-banner');

    // Yeni & Düzenle Hareket Modal Elementleri
    const newExerciseModal = document.getElementById('new-exercise-modal');
    const openNewExBtn = document.getElementById('open-new-exercise-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const newExerciseForm = document.getElementById('new-exercise-form');

    const editExerciseModal = document.getElementById('edit-exercise-modal');
    const editExerciseForm = document.getElementById('edit-exercise-form');
    const closeEditExBtn = document.getElementById('close-edit-ex-btn');

    // Set Düzenleme Modal Elementleri
    const editSetModal = document.getElementById('edit-set-modal');
    const editSetForm = document.getElementById('edit-set-form');
    const closeEditSetBtn = document.getElementById('close-edit-set-btn');

    // Antrenman Rutinleri (Şablonlar) Elementleri
    const templatesModal = document.getElementById('templates-modal');
    const openTemplatesBtn = document.getElementById('open-templates-modal');
    const closeTemplatesBtn = document.getElementById('close-templates-btn');
    const templatesList = document.getElementById('templates-list');
    const createTemplateForm = document.getElementById('create-template-form');
    const tplExercisePicker = document.getElementById('tpl-exercise-picker');
    const tplTargetSetsInput = document.getElementById('tpl-target-sets');
    const tplAddItemBtn = document.getElementById('tpl-add-item-btn');
    const tplDraftItemsContainer = document.getElementById('tpl-draft-items');

    // Gelişim & 1RM Analiz Modülü Elementleri
    const progressExerciseSelect = document.getElementById('progress-exercise-select');
    const progressMetricSelect = document.getElementById('progress-metric-select');

    // Diyet, Su, Adım & Hedef Elementleri
    const waterAddBtns = document.querySelectorAll('.water-add-btn');
    const stepAddBtns = document.querySelectorAll('.step-add-btn');
    const stepsSetForm = document.getElementById('steps-set-form');
    const stepsManualInput = document.getElementById('steps-manual-input');
    const mealItemForm = document.getElementById('meal-item-form');
    const favoriteMealsSelect = document.getElementById('favorite-meals');
    const editFavBtn = document.getElementById('edit-fav-btn');
    const deleteFavBtn = document.getElementById('delete-fav-btn');
    const editFavModal = document.getElementById('edit-favorite-modal');
    const editFavForm = document.getElementById('edit-favorite-form');
    const closeEditFavBtn = document.getElementById('close-edit-fav-btn');
    const editFavUnknownCheckbox = document.getElementById('edit-fav-unknown');
    const editFavMacrosWrapper = document.getElementById('edit-fav-macros-wrapper');

    // Kayıtlı Öğün Düzenleme Modal Elementleri
    const editMealModal = document.getElementById('edit-meal-modal');
    const editMealForm = document.getElementById('edit-meal-form');
    const closeEditMealBtn = document.getElementById('close-edit-meal-btn');
    const editMealUnknownCheckbox = document.getElementById('edit-meal-unknown');
    const editMealMacrosWrapper = document.getElementById('edit-meal-macros-wrapper');

    const mealLogsList = document.getElementById('meal-logs-list');
    const toggleGoalsBtn = document.getElementById('toggle-goals-btn');
    const clearDailyGoalBtn = document.getElementById('clear-daily-goal-btn');
    const goalsForm = document.getElementById('goals-form');
    const onlyForDateCheckbox = document.getElementById('only-for-date-checkbox');
    const unknownMacrosCheckbox = document.getElementById('unknown-macros-checkbox');
    const macroInputsWrapper = document.getElementById('macro-inputs-wrapper');

    // Kilo & Günlük Not Elementleri
    const weightForm = document.getElementById('weight-form');
    const weightHistoryList = document.getElementById('weight-history-list');
    const dailyNoteForm = document.getElementById('daily-note-form');
    const dailyNoteInput = document.getElementById('daily-note-input');
    const notesHistoryList = document.getElementById('notes-history-list');

    // ==========================================
    // 2. TOAST & YARDIMCI FONKSİYONLAR
    // ==========================================
    function showToast(message, type = 'success') {
        if (!toastContainer) return;
        const toast = document.createElement('div');
        toast.className = `toast ${type === 'error' ? 'error' : ''}`;
        toast.textContent = message;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(6px)';
            toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
            setTimeout(() => toast.remove(), 220);
        }, 2600);
    }

    function formatLocalISO(dateObj) {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, '0');
        const d = String(dateObj.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function parseLocalISO(isoStr) {
        const [y, m, d] = isoStr.split('-').map(Number);
        return new Date(y, m - 1, d);
    }

    function esc(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function getInitials(identifier) {
        const clean = String(identifier || 'SP').trim();
        const prefix = clean.split('@')[0];
        const parts = prefix.split(/[\s._-]+/).filter(Boolean);
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return prefix.slice(0, 2).toUpperCase() || 'SP';
    }

    function getEffectiveGoals(date) {
        const base = appState.goals || { calories: 2200, protein: 150, carbs: 200, fat: 70, water: 3000, steps: 10000 };
        const override = appState.dailyGoals && appState.dailyGoals[date];
        return override ? { ...base, ...override } : base;
    }

    const MONTH_NAMES = [
        'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
        'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
    ];

    function emptyStateHTML(icon, title, desc) {
        return `
            <div class="empty-state-box">
                <span class="empty-icon">${icon}</span>
                <strong>${title}</strong>
                <p>${desc}</p>
            </div>
        `;
    }

    const todayStr = formatLocalISO(new Date());
    activeDateInput.value = todayStr;
    if (mobileActiveDateInput) mobileActiveDateInput.value = todayStr;

    let calendarViewYear = new Date().getFullYear();
    let calendarViewMonth = new Date().getMonth();

    const USER_KEY = 'setra_user';
    const TOKEN_KEY = 'setra_token';
    let currentUser = JSON.parse(
        localStorage.getItem(USER_KEY) ||
        localStorage.getItem('setiq_user') ||
        localStorage.getItem('formda_user') ||
        'null'
    );
    let authToken =
        localStorage.getItem(TOKEN_KEY) ||
        localStorage.getItem('setiq_token') ||
        localStorage.getItem('formda_token') ||
        null;

    let draftTemplateItems = [];
    let activeRoutine = null;

    let appState = {
        goals: { calories: 2200, protein: 150, carbs: 200, fat: 70, water: 3000, steps: 10000 },
        dailyGoals: {},
        exercises: [],
        workouts: {},
        meals: {},
        water: {},
        steps: {},
        notes: {},
        favorites: [],
        weights: [],
        templates: []
    };

    // ==========================================
    // 3. API YARDIMCISI (JWT TOKEN DESTEKLİ)
    // ==========================================
    async function apiRequest(url, method = 'GET', body = null) {
        const headers = { 'Content-Type': 'application/json' };
        if (authToken) {
            headers['Authorization'] = `Bearer ${authToken}`;
        }

        const options = { method, headers };
        if (body) options.body = JSON.stringify(body);

        const res = await fetch(url, options);
        const data = await res.json();

        if (res.status === 401 || res.status === 403) {
            if (authToken && !url.includes('/api/account/password') && !url.includes('/api/exercises/')) {
                logout();
            }
            throw new Error(data.error || 'Oturum geçersiz, lütfen tekrar giriş yap.');
        }

        if (!res.ok) {
            throw new Error(data.error || 'Sunucu hatası oluştu.');
        }
        return data;
    }

    async function syncStateFromServer() {
        if (!currentUser || !authToken) return;
        try {
            const data = await apiRequest('/api/state');
            appState = {
                dailyGoals: {},
                steps: {},
                ...data
            };
            renderAll();
        } catch (err) {
            console.error('Veriler senkronize edilemedi:', err);
        }
    }

    // ==========================================
    // 4. GİRİŞ / KAYIT / OTOMATİK KOD DOĞRULAMALI ŞİFRE SIFIRLAMA
    // ==========================================
    const authTabs = document.getElementById('auth-tabs');
    const tabShowLogin = document.getElementById('tab-show-login');
    const tabShowRegister = document.getElementById('tab-show-register');
    const registerForm = document.getElementById('register-form');
    const openForgotBtn = document.getElementById('open-forgot-btn');
    const backToLoginBtn = document.getElementById('back-to-login-btn');

    const forgotWrapper = document.getElementById('forgot-wrapper');
    const forgotStepEmail = document.getElementById('forgot-step-email');
    const forgotStepCode = document.getElementById('forgot-step-code');
    const forgotStepNewPass = document.getElementById('forgot-step-newpass');
    const otpCodeInput = document.getElementById('otp-code-input');
    const otpStatusMsg = document.getElementById('otp-status-msg');
    const resendCodeBtn = document.getElementById('resend-code-btn');

    let resetEmailCache = '';
    let verifiedResetToken = '';

    function switchAuthView(view) {
        loginForm.classList.add('hidden');
        registerForm.classList.add('hidden');
        forgotWrapper.classList.add('hidden');
        tabShowLogin.classList.remove('active');
        tabShowRegister.classList.remove('active');

        if (view === 'login') {
            authTabs.classList.remove('hidden');
            loginForm.classList.remove('hidden');
            tabShowLogin.classList.add('active');
        } else if (view === 'register') {
            authTabs.classList.remove('hidden');
            registerForm.classList.remove('hidden');
            tabShowRegister.classList.add('active');
        } else if (view === 'forgot') {
            authTabs.classList.add('hidden');
            forgotWrapper.classList.remove('hidden');
            forgotStepEmail.classList.remove('hidden');
            forgotStepCode.classList.add('hidden');
            forgotStepNewPass.classList.add('hidden');
            otpCodeInput.value = '';
            verifiedResetToken = '';
        }
    }

    tabShowLogin.addEventListener('click', () => switchAuthView('login'));
    tabShowRegister.addEventListener('click', () => switchAuthView('register'));
    openForgotBtn.addEventListener('click', () => switchAuthView('forgot'));
    backToLoginBtn.addEventListener('click', () => switchAuthView('login'));

    if (currentUser && currentUser.id && authToken) {
        showApp();
    } else {
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(TOKEN_KEY);
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        try {
            const res = await apiRequest('/api/login', 'POST', { email, password });
            currentUser = res.user;
            authToken = res.token;
            localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
            localStorage.setItem(TOKEN_KEY, authToken);
            loginForm.reset();
            await showApp();
            showToast('Hoş geldin!');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('reg-email').value.trim();
        const password = document.getElementById('reg-password').value;
        const confirmPass = document.getElementById('reg-password-confirm').value;

        if (password.length < 8) {
            showToast('Şifre en az 8 karakter olmalıdır!', 'error');
            return;
        }

        if (password !== confirmPass) {
            showToast('Girdiğin şifreler birbiriyle uyuşmuyor!', 'error');
            return;
        }

        try {
            const res = await apiRequest('/api/register', 'POST', { email, password });
            currentUser = res.user;
            authToken = res.token;
            localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
            localStorage.setItem(TOKEN_KEY, authToken);
            registerForm.reset();
            await showApp();
            showToast('Hesabın oluşturuldu, hoş geldin!');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    async function requestVerificationCode(email) {
        const sendBtn = document.getElementById('send-code-btn');
        sendBtn.disabled = true;
        sendBtn.textContent = 'Gönderiliyor...';
        try {
            await apiRequest('/api/forgot-password/send-code', 'POST', { email });
            resetEmailCache = email;
            document.getElementById('sent-email-display').textContent = email;
            forgotStepEmail.classList.add('hidden');
            forgotStepCode.classList.remove('hidden');
            otpCodeInput.value = '';
            otpStatusMsg.textContent = 'Kod tamamlandığında otomatik kontrol edilir';
            otpStatusMsg.style.color = 'var(--text-secondary)';
            otpCodeInput.focus();
            showToast('Doğrulama kodu e-postana gönderildi.');
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            sendBtn.disabled = false;
            sendBtn.textContent = 'Doğrulama Kodu Gönder';
        }
    }

    forgotStepEmail.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('forgot-email').value.trim();
        await requestVerificationCode(email);
    });

    resendCodeBtn.addEventListener('click', async () => {
        if (resetEmailCache) await requestVerificationCode(resetEmailCache);
    });

    otpCodeInput.addEventListener('input', async () => {
        otpCodeInput.value = otpCodeInput.value.replace(/\D/g, '');

        if (otpCodeInput.value.length === 6) {
            otpCodeInput.disabled = true;
            otpStatusMsg.textContent = '⏳ Kod kontrol ediliyor...';
            otpStatusMsg.style.color = '#38bdf8';

            try {
                const res = await apiRequest('/api/forgot-password/verify-code', 'POST', {
                    email: resetEmailCache,
                    code: otpCodeInput.value
                });

                verifiedResetToken = res.reset_token;
                forgotStepCode.classList.add('hidden');
                forgotStepNewPass.classList.remove('hidden');
                document.getElementById('forgot-new-password').focus();
                showToast('Kod doğrulandı! Yeni şifreni belirleyebilirsin.');
            } catch (err) {
                otpStatusMsg.textContent = '❌ ' + err.message;
                otpStatusMsg.style.color = 'var(--danger)';
                otpCodeInput.value = '';
                otpCodeInput.focus();
                showToast(err.message, 'error');
            } finally {
                otpCodeInput.disabled = false;
            }
        }
    });

    forgotStepNewPass.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newPassword = document.getElementById('forgot-new-password').value;
        const confirmPass = document.getElementById('forgot-new-password-confirm').value;

        if (newPassword.length < 8) {
            showToast('Yeni şifre en az 8 karakter olmalıdır!', 'error');
            return;
        }

        if (newPassword !== confirmPass) {
            showToast('Yeni şifreler birbiriyle uyuşmuyor!', 'error');
            return;
        }

        try {
            const res = await apiRequest('/api/forgot-password/reset', 'POST', {
                email: resetEmailCache,
                reset_token: verifiedResetToken,
                new_password: newPassword
            });
            showToast(res.message);
            forgotStepEmail.reset();
            forgotStepNewPass.reset();
            switchAuthView('login');
            document.getElementById('login-email').value = resetEmailCache;
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    function logout() {
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem('setiq_user');
        localStorage.removeItem('setiq_token');
        localStorage.removeItem('formda_user');
        localStorage.removeItem('formda_token');
        currentUser = null;
        authToken = null;
        activeRoutine = null;
        appSection.classList.add('hidden');
        authSection.classList.remove('hidden');
        switchAuthView('login');
    }

    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const currentPassword = document.getElementById('current-password').value;
            const newPassword = document.getElementById('new-account-password').value;
            const confirmPassword = document.getElementById('confirm-account-password').value;
            const submitBtn = document.getElementById('change-password-btn');

            if (newPassword.length < 8) {
                showToast('Yeni şifre en az 8 karakter olmalıdır!', 'error');
                return;
            }

            if (newPassword !== confirmPassword) {
                showToast('Yeni şifreler birbiriyle uyuşmuyor!', 'error');
                return;
            }

            if (currentPassword === newPassword) {
                showToast('Yeni şifre mevcut şifrenle aynı olamaz!', 'error');
                return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = 'Güncelleniyor...';

            try {
                const res = await apiRequest('/api/account/password', 'PUT', {
                    current_password: currentPassword,
                    new_password: newPassword
                });
                changePasswordForm.reset();
                showToast(res.message);
            } catch (err) {
                showToast(err.message, 'error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Şifreyi Güncelle';
            }
        });
    }

    // DIŞA AKTAR (JSON & CSV)
    function triggerDownload(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }

    if (exportJsonBtn) {
        exportJsonBtn.addEventListener('click', () => {
            const payload = {
                exported_at: new Date().toISOString(),
                user: currentUser,
                data: appState
            };
            triggerDownload(
                JSON.stringify(payload, null, 2),
                `setra-yedek-${formatLocalISO(new Date())}.json`,
                'application/json'
            );
            showToast('JSON yedeği indirildi.');
        });
    }

    if (exportCsvBtn) {
        exportCsvBtn.addEventListener('click', () => {
            const rows = [
                ['Tur', 'Tarih', 'Baslik_Ogun', 'Hareket_Besin_Not', 'Detay_1', 'Detay_2', 'Detay_3']
            ];

            Object.entries(appState.workouts).forEach(([date, w]) => {
                (w.logs || []).forEach(l => {
                    rows.push([
                        'Antrenman',
                        date,
                        w.title || 'Antrenman',
                        l.exercise_name,
                        `Set ${l.set_number}`,
                        `${l.weight_kg} kg`,
                        `${l.reps} tekrar`
                    ]);
                });
            });

            Object.entries(appState.meals).forEach(([date, mealsArr]) => {
                mealsArr.forEach(m => {
                    rows.push([
                        'Beslenme',
                        date,
                        m.meal_type,
                        m.food_name,
                        m.unknown_macros ? 'Makro girilmedi' : `${m.calories} kcal`,
                        m.unknown_macros ? '-' : `P:${m.protein}g / K:${m.carbs}g / Y:${m.fat}g`,
                        ''
                    ]);
                });
            });

            Object.entries(appState.water || {}).forEach(([date, amountMl]) => {
                rows.push(['Su', date, 'Günlük Su', `${amountMl} ml`, '', '', '']);
            });

            Object.entries(appState.steps || {}).forEach(([date, stepCount]) => {
                rows.push(['Adım', date, 'Günlük Adım', `${stepCount} adım`, '', '', '']);
            });

            appState.weights.forEach(w => {
                rows.push(['Kilo', w.date, 'Tartı', `${w.weight_kg} kg`, '', '', '']);
            });

            Object.entries(appState.notes || {}).forEach(([date, noteText]) => {
                rows.push(['Not', date, 'Günlük Not', noteText, '', '', '']);
            });

            const csvBody = '\uFEFF' + rows.map(r =>
                r.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(';')
            ).join('\n');

            triggerDownload(
                csvBody,
                `setra-rapor-${formatLocalISO(new Date())}.csv`,
                'text/csv;charset=utf-8;'
            );
            showToast('CSV tablosu indirildi.');
        });
    }

    if (logoutBtn) logoutBtn.addEventListener('click', logout);

    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener('click', async () => {
            const firstConfirm = confirm(
                'Hesabın, antrenmanların, öğünlerin, kilo kayıtların ve notların veritabanından kalıcı olarak silinecek. Emin misin?'
            );
            if (!firstConfirm) return;

            const secondConfirm = confirm(
                'Bu işlem geri alınamaz! Hesabını tamamen silmek istiyor musun?'
            );
            if (!secondConfirm) return;

            deleteAccountBtn.disabled = true;
            deleteAccountBtn.textContent = 'Siliniyor...';

            try {
                const res = await apiRequest('/api/account', 'DELETE');
                logout();
                showToast(res.message);
            } catch (err) {
                showToast(err.message, 'error');
            } finally {
                deleteAccountBtn.disabled = false;
                deleteAccountBtn.textContent = '🗑️ Hesabı Kalıcı Olarak Sil';
            }
        });
    }

    async function showApp() {
        authSection.classList.add('hidden');
        appSection.classList.remove('hidden');
        openModuleTab('sport-module');
        await syncStateFromServer();
    }

    // ==========================================
    // 5. SEKME & SOYUNMA ODASI & TARİH KONTROLLERİ
    // ==========================================
    function openModuleTab(targetId) {
        tabBtns.forEach(b => b.classList.toggle('active', b.dataset.target === targetId));
        moduleContents.forEach(m => m.classList.toggle('hidden', m.id !== targetId));

        const topDashboardRow = document.querySelector('.top-dashboard-row');
        if (topDashboardRow) {
            const showTopRow = targetId === 'sport-module' || targetId === 'overview-module';
            topDashboardRow.classList.toggle('hidden', !showTopRow);
        }

        if (targetId === 'progress-module') {
            renderProgressModule();
        }
    }

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            openModuleTab(btn.dataset.target);
        });
    });

    const headerAthletePill = document.getElementById('header-athlete-pill');
    const sidebarLockerBtn = document.getElementById('sidebar-locker-btn');
    const mobileLockerBtn = document.getElementById('mobile-locker-btn');

    if (headerAthletePill) headerAthletePill.addEventListener('click', () => openModuleTab('locker-module'));
    if (sidebarLockerBtn) sidebarLockerBtn.addEventListener('click', () => openModuleTab('locker-module'));
    if (mobileLockerBtn) mobileLockerBtn.addEventListener('click', () => openModuleTab('locker-module'));

    function changeActiveDate(isoStr) {
        activeDateInput.value = isoStr;
        if (mobileActiveDateInput) mobileActiveDateInput.value = isoStr;
        const d = parseLocalISO(isoStr);
        calendarViewYear = d.getFullYear();
        calendarViewMonth = d.getMonth();
        activeRoutine = null;
        goalsForm.classList.add('hidden');
        renderAll();
    }

    activeDateInput.addEventListener('change', () => {
        if (activeDateInput.value) changeActiveDate(activeDateInput.value);
    });

    if (mobileActiveDateInput) {
        mobileActiveDateInput.addEventListener('change', () => {
            if (mobileActiveDateInput.value) changeActiveDate(mobileActiveDateInput.value);
        });
    }

    document.querySelectorAll('.prev-day-trigger').forEach(btn => {
        btn.addEventListener('click', () => {
            const d = parseLocalISO(activeDateInput.value);
            d.setDate(d.getDate() - 1);
            changeActiveDate(formatLocalISO(d));
        });
    });

    document.querySelectorAll('.next-day-trigger').forEach(btn => {
        btn.addEventListener('click', () => {
            const d = parseLocalISO(activeDateInput.value);
            d.setDate(d.getDate() + 1);
            changeActiveDate(formatLocalISO(d));
        });
    });

    document.querySelectorAll('.today-trigger').forEach(btn => {
        btn.addEventListener('click', () => {
            changeActiveDate(formatLocalISO(new Date()));
        });
    });

    document.querySelectorAll('.cal-prev-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            calendarViewMonth--;
            if (calendarViewMonth < 0) {
                calendarViewMonth = 11;
                calendarViewYear--;
            }
            renderCalendar();
        });
    });

    document.querySelectorAll('.cal-next-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            calendarViewMonth++;
            if (calendarViewMonth > 11) {
                calendarViewMonth = 0;
                calendarViewYear++;
            }
            renderCalendar();
        });
    });

    // ==========================================
    // 6. SPOR MODÜLÜ, HAREKET/SET DÜZENLEME & RUTİNLER
    // ==========================================
    workoutHeaderForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const date = activeDateInput.value;
        const title = workoutTitleInput.value.trim();
        try {
            await apiRequest('/api/workouts/title', 'POST', { date, title });
            await syncStateFromServer();
            showToast('Antrenman başlığı kaydedildi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    function updateExerciseManageButtons() {
        const exId = Number(exerciseSelect.value);
        const exObj = appState.exercises.find(e => e.id === exId);
        const isCustom = exObj && exObj.user_id !== null;
        editExBtn.classList.toggle('hidden', !isCustom);
        deleteExBtn.classList.toggle('hidden', !isCustom);
    }

    function updateExerciseHistoryBanner() {
        const exId = Number(exerciseSelect.value);
        if (!exId) {
            exerciseHistoryBox.classList.add('hidden');
            return;
        }

        const activeDate = activeDateInput.value;
        const dates = Object.keys(appState.workouts).sort().reverse();
        let maxWeight = 0;
        let maxWeightDate = '';
        let lastSessionText = '';
        let hasPrevSession = false;

        for (const d of dates) {
            const found = appState.workouts[d].logs.filter(l => l.exercise_id === exId);
            if (found.length > 0) {
                if (!lastSessionText && d < activeDate) {
                    const setsStr = found.map(s => `${s.weight_kg}kg×${s.reps}`).join(', ');
                    lastSessionText = `<strong>Son Antrenman (${d}):</strong> ${setsStr}`;
                    hasPrevSession = true;
                }
                found.forEach(s => {
                    if (s.weight_kg > maxWeight) {
                        maxWeight = s.weight_kg;
                        maxWeightDate = d;
                    }
                });
            }
        }

        exerciseHistoryBox.classList.remove('hidden');
        if (maxWeight === 0) {
            exerciseHistoryBox.innerHTML = 'Bu hareket için henüz geçmiş kayıt yok. İlk rekorunu şimdi kır!';
        } else {
            const lastPart = lastSessionText || 'Daha önceki bir antrenman kaydı yok.';
            const copyBtnHtml = hasPrevSession
                ? `<br><button type="button" id="copy-last-sets-btn" class="copy-last-sets-btn">📋 Son Antrenmandaki Setleri Kopyala</button>`
                : '';
            exerciseHistoryBox.innerHTML = `${lastPart}<br>🏆 <strong>En Yüksek Ağırlık (PR):</strong> ${maxWeight} kg (${maxWeightDate})${copyBtnHtml}`;

            const copyBtn = document.getElementById('copy-last-sets-btn');
            if (copyBtn) {
                copyBtn.addEventListener('click', async () => {
                    copyBtn.disabled = true;
                    copyBtn.textContent = 'Kopyalanıyor...';
                    try {
                        const res = await apiRequest('/api/workouts/copy-last', 'POST', {
                            date: activeDateInput.value,
                            exercise_id: exId
                        });
                        await syncStateFromServer();
                        showToast(`${res.copiedCount} set bugüne kopyalandı!`);
                    } catch (err) {
                        showToast(err.message, 'error');
                        copyBtn.disabled = false;
                        copyBtn.textContent = '📋 Son Antrenmandaki Setleri Kopyala';
                    }
                });
            }
        }
    }

    exerciseSelect.addEventListener('change', () => {
        document.getElementById('weight-kg').value = '';
        document.getElementById('reps').value = '';
        updateExerciseManageButtons();
        updateExerciseHistoryBanner();
    });

    setLogForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const date = activeDateInput.value;
        const exId = Number(exerciseSelect.value);
        if (!exId) return;

        const dayLogs = (appState.workouts[date] || { logs: [] }).logs;
        const autoSetNum = dayLogs.filter(l => l.exercise_id === exId).length + 1;

        const weight = Number(document.getElementById('weight-kg').value);
        const reps = Number(document.getElementById('reps').value);

        if (weight < 0 || reps < 1) return;

        try {
            await apiRequest('/api/workouts/logs', 'POST', {
                date,
                exercise_id: exId,
                set_number: autoSetNum,
                weight_kg: weight,
                reps
            });
            await syncStateFromServer();
            showToast(`${autoSetNum}. set kaydedildi.`);
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    openNewExBtn.addEventListener('click', () => newExerciseModal.classList.remove('hidden'));
    closeModalBtn.addEventListener('click', () => newExerciseModal.classList.add('hidden'));

    newExerciseForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('new-ex-name').value.trim();
        const muscle = document.getElementById('new-ex-muscle').value;
        if (!name) return;

        const duplicate = appState.exercises.find(ex => ex.name.toLowerCase() === name.toLowerCase());
        if (duplicate) {
            showToast(`"${duplicate.name}" zaten listede var.`, 'error');
            return;
        }

        try {
            const newEx = await apiRequest('/api/exercises', 'POST', {
                name,
                muscle_group: muscle
            });
            newExerciseForm.reset();
            newExerciseModal.classList.add('hidden');
            await syncStateFromServer();
            exerciseSelect.value = newEx.id;
            exerciseSelect.dispatchEvent(new Event('change'));
            showToast(`"${name}" hareket listene eklendi.`);
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    editExBtn.addEventListener('click', () => {
        const exId = Number(exerciseSelect.value);
        const exObj = appState.exercises.find(e => e.id === exId);
        if (!exObj || exObj.user_id === null) return;

        document.getElementById('edit-ex-id').value = exObj.id;
        document.getElementById('edit-ex-name').value = exObj.name;
        document.getElementById('edit-ex-muscle').value = exObj.muscle_group;
        editExerciseModal.classList.remove('hidden');
    });

    closeEditExBtn.addEventListener('click', () => editExerciseModal.classList.add('hidden'));

    editExerciseForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const exId = Number(document.getElementById('edit-ex-id').value);
        const name = document.getElementById('edit-ex-name').value.trim();
        const muscle = document.getElementById('edit-ex-muscle').value;

        try {
            await apiRequest(`/api/exercises/${exId}`, 'PUT', { name, muscle_group: muscle });
            editExerciseModal.classList.add('hidden');
            await syncStateFromServer();
            exerciseSelect.value = exId;
            updateExerciseManageButtons();
            showToast('Hareket güncellendi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    deleteExBtn.addEventListener('click', async () => {
        const exId = Number(exerciseSelect.value);
        const exObj = appState.exercises.find(e => e.id === exId);
        if (!exObj || exObj.user_id === null) return;
        if (!confirm(`"${exObj.name}" hareketi kalıcı olarak silinsin mi?`)) return;

        try {
            await apiRequest(`/api/exercises/${exId}`, 'DELETE');
            exerciseSelect.value = '';
            await syncStateFromServer();
            showToast('Hareket silindi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    window.openEditSetModal = (logId) => {
        const date = activeDateInput.value;
        const logs = (appState.workouts[date] || { logs: [] }).logs;
        const log = logs.find(l => l.id === logId);
        if (!log) return;

        document.getElementById('edit-set-id').value = log.id;
        document.getElementById('edit-set-subtitle').textContent = `${log.exercise_name} • ${log.set_number}. Set`;
        document.getElementById('edit-set-weight').value = log.weight_kg;
        document.getElementById('edit-set-reps').value = log.reps;
        editSetModal.classList.remove('hidden');
    };

    closeEditSetBtn.addEventListener('click', () => editSetModal.classList.add('hidden'));

    editSetForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const logId = Number(document.getElementById('edit-set-id').value);
        const weight = Number(document.getElementById('edit-set-weight').value);
        const reps = Number(document.getElementById('edit-set-reps').value);

        try {
            await apiRequest(`/api/workouts/logs/${logId}`, 'PUT', {
                weight_kg: weight,
                reps
            });
            editSetModal.classList.add('hidden');
            await syncStateFromServer();
            showToast('Set güncellendi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    // ==========================================
    // ANTRENMAN ŞABLONLARI (RUTİNLER)
    // ==========================================
    function renderTemplatesModalContent() {
        tplExercisePicker.innerHTML = '<option value="">-- Hareket Seç --</option>' +
            appState.exercises.map(ex => `<option value="${ex.id}">${esc(ex.name)} (${esc(ex.muscle_group)})</option>`).join('');

        if (!appState.templates || appState.templates.length === 0) {
            templatesList.innerHTML = emptyStateHTML('📋', 'Henüz Kayıtlı Rutin Yok', 'Aşağıdan Push, Pull veya Bacak gibi kendi programını oluştur.');
        } else {
            templatesList.innerHTML = appState.templates.map(tpl => {
                const summary = tpl.items.map(i => `${esc(i.exercise_name)} (${i.target_sets}×)`).join(', ');
                return `
                    <div class="log-item">
                        <div class="log-item-info">
                            <strong>${esc(tpl.name)}</strong>
                            <span>${summary}</span>
                        </div>
                        <div class="log-item-actions">
                            <button type="button" class="btn btn-primary btn-sm" onclick="applyWorkoutTemplate(${tpl.id})">Bugüne Uygula</button>
                            <button type="button" class="btn btn-danger" onclick="deleteWorkoutTemplate(${tpl.id})">Sil</button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        if (draftTemplateItems.length === 0) {
            tplDraftItemsContainer.innerHTML = '<small style="color:var(--text-secondary);">Henüz rutine hareket eklenmedi.</small>';
        } else {
            tplDraftItemsContainer.innerHTML = draftTemplateItems.map((item, index) => `
                <div class="log-item" style="padding:8px 12px;">
                    <div class="log-item-info">
                        <strong>${index + 1}. ${esc(item.exercise_name)}</strong>
                        <span>Hedef: ${item.target_sets} Set</span>
                    </div>
                    <button type="button" class="btn btn-danger" onclick="removeDraftTemplateItem(${index})">Çıkar</button>
                </div>
            `).join('');
        }
    }

    openTemplatesBtn.addEventListener('click', () => {
        draftTemplateItems = [];
        createTemplateForm.reset();
        tplTargetSetsInput.value = 3;
        renderTemplatesModalContent();
        templatesModal.classList.remove('hidden');
    });

    closeTemplatesBtn.addEventListener('click', () => templatesModal.classList.add('hidden'));

    tplAddItemBtn.addEventListener('click', () => {
        const exId = Number(tplExercisePicker.value);
        const targetSets = Math.max(1, Math.min(15, Number(tplTargetSetsInput.value) || 3));
        if (!exId) {
            showToast('Lütfen listeden bir hareket seç.', 'error');
            return;
        }
        const exObj = appState.exercises.find(e => e.id === exId);
        if (!exObj) return;

        draftTemplateItems.push({
            exercise_id: exId,
            exercise_name: exObj.name,
            target_sets: targetSets
        });
        tplExercisePicker.value = '';
        renderTemplatesModalContent();
    });

    window.removeDraftTemplateItem = (idx) => {
        draftTemplateItems.splice(idx, 1);
        renderTemplatesModalContent();
    };

    createTemplateForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('tpl-name').value.trim();
        if (!name || draftTemplateItems.length === 0) {
            showToast('Rutin adı girip en az 1 hareket eklemelisin.', 'error');
            return;
        }

        try {
            await apiRequest('/api/templates', 'POST', {
                name,
                items: draftTemplateItems
            });
            draftTemplateItems = [];
            createTemplateForm.reset();
            await syncStateFromServer();
            renderTemplatesModalContent();
            showToast(`"${name}" rutini kaydedildi!`);
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    window.applyWorkoutTemplate = async (templateId) => {
        const tpl = appState.templates.find(t => t.id === templateId);
        if (!tpl) return;

        const date = activeDateInput.value;
        try {
            await apiRequest('/api/workouts/title', 'POST', {
                date,
                title: tpl.name.slice(0, 40)
            });
            activeRoutine = tpl;
            templatesModal.classList.add('hidden');
            await syncStateFromServer();

            if (tpl.items.length > 0) {
                exerciseSelect.value = tpl.items[0].exercise_id;
                exerciseSelect.dispatchEvent(new Event('change'));
            }
            showToast(`"${tpl.name}" bugüne uygulandı! Hareketlere tıklayarak set girebilirsin.`);
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    window.deleteWorkoutTemplate = async (templateId) => {
        if (!confirm('Bu antrenman rutini silinsin mi?')) return;
        try {
            await apiRequest(`/api/templates/${templateId}`, 'DELETE');
            if (activeRoutine && activeRoutine.id === templateId) activeRoutine = null;
            await syncStateFromServer();
            renderTemplatesModalContent();
            showToast('Rutin silindi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    window.selectRoutineExercise = (exId) => {
        exerciseSelect.value = exId;
        exerciseSelect.dispatchEvent(new Event('change'));
        document.getElementById('weight-kg').focus();
    };

    // ==========================================
    // 7. DİYET, SU, ADIM, FAVORİLER & HEDEFLER
    // ==========================================
    toggleGoalsBtn.addEventListener('click', () => {
        goalsForm.classList.toggle('hidden');
        if (!goalsForm.classList.contains('hidden')) {
            const date = activeDateInput.value;
            const effective = getEffectiveGoals(date);
            const hasOverride = !!(appState.dailyGoals && appState.dailyGoals[date]);

            document.getElementById('goal-cal').value = effective.calories;
            document.getElementById('goal-water').value = effective.water;
            document.getElementById('goal-steps').value = effective.steps ?? 10000;
            document.getElementById('goal-pro').value = effective.protein;
            document.getElementById('goal-carb').value = effective.carbs;
            document.getElementById('goal-fat').value = effective.fat;
            onlyForDateCheckbox.checked = hasOverride;
        }
    });

    goalsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const date = activeDateInput.value;
        const onlyForDate = onlyForDateCheckbox.checked;

        try {
            await apiRequest('/api/goals', 'PUT', {
                date,
                only_for_date: onlyForDate,
                calories: Number(document.getElementById('goal-cal').value),
                water: Number(document.getElementById('goal-water').value),
                steps: Number(document.getElementById('goal-steps').value),
                protein: Number(document.getElementById('goal-pro').value),
                carbs: Number(document.getElementById('goal-carb').value),
                fat: Number(document.getElementById('goal-fat').value)
            });
            goalsForm.classList.add('hidden');
            await syncStateFromServer();
            showToast(onlyForDate ? `${date} tarihine özel hedefler kaydedildi.` : 'Genel hedefler güncellendi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    clearDailyGoalBtn.addEventListener('click', async () => {
        const date = activeDateInput.value;
        if (!appState.dailyGoals || !appState.dailyGoals[date]) return;
        if (!confirm(`${date} tarihine özel hedefler kaldırılıp genel hedeflere dönülsün mü?`)) return;

        try {
            await apiRequest(`/api/goals/daily/${date}`, 'DELETE');
            goalsForm.classList.add('hidden');
            await syncStateFromServer();
            showToast('Güne özel hedef kaldırıldı.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    waterAddBtns.forEach(btn => {
        btn.addEventListener('click', async () => {
            const date = activeDateInput.value;
            const amount = Number(btn.dataset.amount);
            try {
                await apiRequest('/api/water', 'POST', { date, delta: amount });
                await syncStateFromServer();
            } catch (err) {
                showToast(err.message, 'error');
            }
        });
    });

    document.getElementById('water-reset-btn').addEventListener('click', async () => {
        const date = activeDateInput.value;
        if (!appState.water[date]) return;
        if (!confirm('Seçili günün su kaydı sıfırlansın mı?')) return;

        try {
            await apiRequest(`/api/water/${date}`, 'DELETE');
            await syncStateFromServer();
            showToast('Su kaydı sıfırlandı.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    stepAddBtns.forEach(btn => {
        btn.addEventListener('click', async () => {
            const date = activeDateInput.value;
            const amount = Number(btn.dataset.amount);
            try {
                await apiRequest('/api/steps', 'POST', { date, delta: amount });
                await syncStateFromServer();
            } catch (err) {
                showToast(err.message, 'error');
            }
        });
    });

    stepsSetForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const date = activeDateInput.value;
        const val = Number(stepsManualInput.value);
        if (Number.isNaN(val) || val < 0) {
            showToast('Geçerli bir adım sayısı gir.', 'error');
            return;
        }
        try {
            await apiRequest('/api/steps', 'POST', { date, set_total: val });
            stepsManualInput.value = '';
            await syncStateFromServer();
            showToast('Adım sayısı güncellendi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    document.getElementById('steps-reset-btn').addEventListener('click', async () => {
        const date = activeDateInput.value;
        if (!appState.steps || !appState.steps[date]) return;
        if (!confirm('Seçili günün adım kaydı sıfırlansın mı?')) return;

        try {
            await apiRequest(`/api/steps/${date}`, 'DELETE');
            await syncStateFromServer();
            showToast('Adım kaydı sıfırlandı.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    unknownMacrosCheckbox.addEventListener('change', () => {
        const isUnknown = unknownMacrosCheckbox.checked;
        const inputs = macroInputsWrapper.querySelectorAll('input');

        if (isUnknown) {
            macroInputsWrapper.classList.add('hidden');
            inputs.forEach(inp => {
                inp.required = false;
                inp.value = '';
            });
        } else {
            macroInputsWrapper.classList.remove('hidden');
            inputs.forEach(inp => inp.required = true);
        }
    });

    favoriteMealsSelect.addEventListener('change', () => {
        const idx = favoriteMealsSelect.value;
        if (idx === '') {
            editFavBtn.classList.add('hidden');
            deleteFavBtn.classList.add('hidden');
            return;
        }
        editFavBtn.classList.remove('hidden');
        deleteFavBtn.classList.remove('hidden');

        const fav = appState.favorites[idx];
        unknownMacrosCheckbox.checked = !!fav.unknown_macros;
        unknownMacrosCheckbox.dispatchEvent(new Event('change'));

        document.getElementById('food-name').value = fav.food_name;
        if (!fav.unknown_macros) {
            document.getElementById('calories').value = fav.calories;
            document.getElementById('protein').value = fav.protein;
            document.getElementById('carbs').value = fav.carbs;
            document.getElementById('fat').value = fav.fat;
        }
    });

    deleteFavBtn.addEventListener('click', async () => {
        const idx = favoriteMealsSelect.value;
        if (idx === '') return;
        const favToDelete = appState.favorites[Number(idx)];
        if (!confirm(`"${favToDelete.food_name}" favorilerden silinsin mi?`)) return;

        try {
            await apiRequest(`/api/favorites/${favToDelete.id}`, 'DELETE');
            favoriteMealsSelect.value = '';
            editFavBtn.classList.add('hidden');
            deleteFavBtn.classList.add('hidden');
            await syncStateFromServer();
            showToast('Favori öğün silindi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    editFavBtn.addEventListener('click', () => {
        const idx = favoriteMealsSelect.value;
        if (idx === '') return;
        const fav = appState.favorites[idx];

        document.getElementById('edit-fav-index').value = idx;
        document.getElementById('edit-fav-name').value = fav.food_name;
        editFavUnknownCheckbox.checked = !!fav.unknown_macros;
        editFavMacrosWrapper.classList.toggle('hidden', !!fav.unknown_macros);

        document.getElementById('edit-fav-cal').value = fav.calories || 0;
        document.getElementById('edit-fav-pro').value = fav.protein || 0;
        document.getElementById('edit-fav-carb').value = fav.carbs || 0;
        document.getElementById('edit-fav-fat').value = fav.fat || 0;

        editFavModal.classList.remove('hidden');
    });

    editFavUnknownCheckbox.addEventListener('change', () => {
        editFavMacrosWrapper.classList.toggle('hidden', editFavUnknownCheckbox.checked);
    });

    closeEditFavBtn.addEventListener('click', () => editFavModal.classList.add('hidden'));

    editFavForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const idx = Number(document.getElementById('edit-fav-index').value);
        const fav = appState.favorites[idx];
        const isUnknown = editFavUnknownCheckbox.checked;

        try {
            await apiRequest(`/api/favorites/${fav.id}`, 'PUT', {
                food_name: document.getElementById('edit-fav-name').value.trim(),
                unknown_macros: isUnknown,
                calories: isUnknown ? 0 : Number(document.getElementById('edit-fav-cal').value),
                protein: isUnknown ? 0 : Number(document.getElementById('edit-fav-pro').value),
                carbs: isUnknown ? 0 : Number(document.getElementById('edit-fav-carb').value),
                fat: isUnknown ? 0 : Number(document.getElementById('edit-fav-fat').value)
            });
            editFavModal.classList.add('hidden');
            await syncStateFromServer();
            favoriteMealsSelect.value = idx;
            favoriteMealsSelect.dispatchEvent(new Event('change'));
            showToast('Favori öğün güncellendi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    window.openEditMealModal = (mealId) => {
        const date = activeDateInput.value;
        const dayMeals = appState.meals[date] || [];
        const meal = dayMeals.find(m => m.id === mealId);
        if (!meal) return;

        document.getElementById('edit-meal-id').value = meal.id;
        document.getElementById('edit-meal-type').value = meal.meal_type;
        document.getElementById('edit-meal-name').value = meal.food_name;
        editMealUnknownCheckbox.checked = !!meal.unknown_macros;
        editMealMacrosWrapper.classList.toggle('hidden', !!meal.unknown_macros);

        document.getElementById('edit-meal-cal').value = meal.calories || 0;
        document.getElementById('edit-meal-pro').value = meal.protein || 0;
        document.getElementById('edit-meal-carb').value = meal.carbs || 0;
        document.getElementById('edit-meal-fat').value = meal.fat || 0;

        editMealModal.classList.remove('hidden');
    };

    editMealUnknownCheckbox.addEventListener('change', () => {
        editMealMacrosWrapper.classList.toggle('hidden', editMealUnknownCheckbox.checked);
    });

    closeEditMealBtn.addEventListener('click', () => editMealModal.classList.add('hidden'));

    editMealForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const mealId = Number(document.getElementById('edit-meal-id').value);
        const isUnknown = editMealUnknownCheckbox.checked;

        try {
            await apiRequest(`/api/meals/${mealId}`, 'PUT', {
                meal_type: document.getElementById('edit-meal-type').value,
                food_name: document.getElementById('edit-meal-name').value.trim(),
                unknown_macros: isUnknown,
                calories: isUnknown ? 0 : Number(document.getElementById('edit-meal-cal').value),
                protein: isUnknown ? 0 : Number(document.getElementById('edit-meal-pro').value),
                carbs: isUnknown ? 0 : Number(document.getElementById('edit-meal-carb').value),
                fat: isUnknown ? 0 : Number(document.getElementById('edit-meal-fat').value)
            });
            editMealModal.classList.add('hidden');
            await syncStateFromServer();
            showToast('Öğün güncellendi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    mealItemForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const date = activeDateInput.value;
        const isUnknown = unknownMacrosCheckbox.checked;
        const foodName = document.getElementById('food-name').value.trim();
        const saveFavCheckbox = document.getElementById('save-as-favorite').checked;

        const alreadyFav = appState.favorites.some(f => f.food_name.toLowerCase() === foodName.toLowerCase());

        try {
            await apiRequest('/api/meals', 'POST', {
                date,
                meal_type: document.getElementById('meal-type').value,
                food_name: foodName,
                unknown_macros: isUnknown,
                calories: isUnknown ? 0 : Number(document.getElementById('calories').value),
                protein: isUnknown ? 0 : Number(document.getElementById('protein').value),
                carbs: isUnknown ? 0 : Number(document.getElementById('carbs').value),
                fat: isUnknown ? 0 : Number(document.getElementById('fat').value),
                save_as_favorite: saveFavCheckbox && !alreadyFav
            });

            mealItemForm.reset();
            macroInputsWrapper.classList.remove('hidden');
            macroInputsWrapper.querySelectorAll('input').forEach(inp => inp.required = true);
            editFavBtn.classList.add('hidden');
            deleteFavBtn.classList.add('hidden');
            await syncStateFromServer();
            showToast('Öğün eklendi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    // ==========================================
    // 8. KİLO & GÜNLÜK NOT MODÜLÜ
    // ==========================================
    weightForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const date = activeDateInput.value;
        const weight = Number(document.getElementById('body-weight-input').value);
        if (!weight || weight < 20 || weight > 400) {
            showToast('Lütfen geçerli bir kilo değeri gir (20 - 400 kg).', 'error');
            return;
        }

        try {
            await apiRequest('/api/weights', 'POST', { date, weight_kg: weight });
            await syncStateFromServer();
            showToast('Kilo kaydı güncellendi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    dailyNoteForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const date = activeDateInput.value;
        const text = dailyNoteInput.value.trim();

        try {
            await apiRequest('/api/notes', 'POST', { date, note_text: text });
            await syncStateFromServer();
            showToast(text ? 'Günlük notun kaydedildi.' : 'Not temizlendi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    // ==========================================
    // 9. HAREKET BAZLI 1RM & GÜÇ GELİŞİM MODÜLÜ
    // ==========================================
    function renderProgressModule() {
        const currentVal = progressExerciseSelect.value;

        const loggedExIds = new Set();
        Object.values(appState.workouts).forEach(w => {
            (w.logs || []).forEach(l => loggedExIds.add(l.exercise_id));
        });

        const sortedExercises = [...appState.exercises].sort((a, b) => {
            const aHas = loggedExIds.has(a.id) ? 0 : 1;
            const bHas = loggedExIds.has(b.id) ? 0 : 1;
            if (aHas !== bHas) return aHas - bHas;
            return a.name.localeCompare(b.name);
        });

        progressExerciseSelect.innerHTML = '<option value="">-- Hareket Seçin --</option>' +
            sortedExercises.map(ex => {
                const tag = loggedExIds.has(ex.id) ? '★ ' : '';
                return `<option value="${ex.id}">${tag}${esc(ex.name)} (${esc(ex.muscle_group)})</option>`;
            }).join('');

        if (currentVal && appState.exercises.some(e => e.id === Number(currentVal))) {
            progressExerciseSelect.value = currentVal;
        } else if (loggedExIds.size > 0) {
            progressExerciseSelect.value = [...loggedExIds][0];
        }

        const exId = Number(progressExerciseSelect.value);
        const metric = progressMetricSelect.value;
        const chartContainer = document.getElementById('progress-chart-container');
        const sessionsList = document.getElementById('progress-sessions-list');

        if (!exId) {
            document.getElementById('prog-stat-start').textContent = '--';
            document.getElementById('prog-stat-latest').textContent = '--';
            document.getElementById('prog-stat-best').textContent = '--';
            document.getElementById('prog-stat-diff').textContent = '--';
            chartContainer.innerHTML = emptyStateHTML('📈', 'Hareket Seçilmedi', 'Gelişim eğrisini görmek için yukarıdan bir hareket seç.');
            sessionsList.innerHTML = '';
            return;
        }

        const dates = Object.keys(appState.workouts).sort();
        const sessions = [];

        dates.forEach(d => {
            const logs = (appState.workouts[d].logs || []).filter(l => l.exercise_id === exId);
            if (logs.length === 0) return;

            let maxWeight = 0;
            let bestE1RM = 0;
            let totalVolume = 0;

            logs.forEach(s => {
                const w = Number(s.weight_kg);
                const r = Number(s.reps);
                const e1rm = r === 1 ? w : w * (1 + r / 30);
                if (w > maxWeight) maxWeight = w;
                if (e1rm > bestE1RM) bestE1RM = e1rm;
                totalVolume += w * r;
            });

            sessions.push({
                date: d,
                sets: logs,
                max_weight: Number(maxWeight.toFixed(1)),
                e1rm: Number(bestE1RM.toFixed(1)),
                volume: Math.round(totalVolume)
            });
        });

        if (sessions.length === 0) {
            document.getElementById('prog-stat-start').textContent = '--';
            document.getElementById('prog-stat-latest').textContent = '--';
            document.getElementById('prog-stat-best').textContent = '--';
            document.getElementById('prog-stat-diff').textContent = '--';
            chartContainer.innerHTML = emptyStateHTML('🏋️', 'Kayıt Bulunamadı', 'Bu hareket için henüz antrenman seti girilmemiş.');
            sessionsList.innerHTML = '';
            return;
        }

        const values = sessions.map(s => s[metric]);
        const firstVal = values[0];
        const latestVal = values[values.length - 1];
        const bestVal = Math.max(...values);
        const diff = Number((latestVal - firstVal).toFixed(1));
        const unit = 'kg';

        document.getElementById('prog-stat-start').textContent = `${firstVal} ${unit}`;
        document.getElementById('prog-stat-latest').textContent = `${latestVal} ${unit}`;
        document.getElementById('prog-stat-best').textContent = `${bestVal} ${unit}`;
        document.getElementById('prog-stat-diff').textContent = `${diff > 0 ? '+' : ''}${diff} ${unit}`;

        const rawMin = Math.min(...values);
        const rawMax = Math.max(...values);
        const padVal = Math.max(1, (rawMax - rawMin) * 0.15);
        const minV = Math.max(0, rawMin - padVal);
        const maxV = rawMax + padVal;
        const range = maxV - minV || 1;

        const width = 560;
        const height = 200;
        const padX = 44;
        const padTop = 26;
        const padBottom = 26;

        const points = sessions.map((s, idx) => {
            const val = s[metric];
            const x = sessions.length === 1
                ? width / 2
                : padX + (idx / (sessions.length - 1)) * (width - padX * 2);
            const y = (height - padBottom) - ((val - minV) / range) * (height - padTop - padBottom);
            return { x, y, val, fullDate: s.date, shortDate: s.date.slice(5) };
        });

        const polylineStr = points.map(p => `${p.x},${p.y}`).join(' ');
        const areaStr = points.length > 1
            ? `${points[0].x},${height - padBottom} ${polylineStr} ${points[points.length - 1].x},${height - padBottom}`
            : '';

        const yMaxPos = (height - padBottom) - ((rawMax - minV) / range) * (height - padTop - padBottom);
        const yMinPos = (height - padBottom) - ((rawMin - minV) / range) * (height - padTop - padBottom);

        const circlesHtml = points.map(p => `
            <g style="cursor:pointer;" onclick="jumpToWorkoutDate('${p.fullDate}')">
                <title>${p.fullDate}: ${p.val} kg</title>
                <circle cx="${p.x}" cy="${p.y}" r="5.5" fill="#10b981" stroke="#0d1117" stroke-width="2" />
                <text x="${p.x}" y="${p.y - 10}" fill="#f0f6fc" font-size="10.5" text-anchor="middle" font-weight="700">${p.val}</text>
                <text x="${p.x}" y="${height - 5}" fill="#8b949e" font-size="9.5" text-anchor="middle">${p.shortDate}</text>
            </g>
        `).join('');

        chartContainer.innerHTML = `
            <svg viewBox="0 0 ${width} ${height}">
                <defs>
                    <linearGradient id="progAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#10b981" stop-opacity="0.34" />
                        <stop offset="100%" stop-color="#10b981" stop-opacity="0.0" />
                    </linearGradient>
                </defs>
                <line x1="${padX}" y1="${yMaxPos}" x2="${width - padX}" y2="${yMaxPos}" stroke="#30363d" stroke-dasharray="3,3" stroke-width="1" />
                <text x="${padX - 6}" y="${yMaxPos + 3}" fill="#8b949e" font-size="8.5" text-anchor="end">${rawMax}kg</text>

                ${rawMax !== rawMin ? `
                    <line x1="${padX}" y1="${yMinPos}" x2="${width - padX}" y2="${yMinPos}" stroke="#30363d" stroke-dasharray="3,3" stroke-width="1" />
                    <text x="${padX - 6}" y="${yMinPos + 3}" fill="#8b949e" font-size="8.5" text-anchor="end">${rawMin}kg</text>
                ` : ''}

                <line x1="${padX}" y1="${height - padBottom}" x2="${width - padX}" y2="${height - padBottom}" stroke="#30363d" stroke-width="1" />

                ${points.length > 1 ? `
                    <polygon fill="url(#progAreaGrad)" points="${areaStr}" />
                    <polyline fill="none" stroke="#10b981" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="${polylineStr}" />
                ` : ''}
                ${circlesHtml}
            </svg>
        `;

        sessionsList.innerHTML = [...sessions].reverse().map(s => {
            const setsText = s.sets.map(st => `${st.weight_kg}kg × ${st.reps}`).join('  •  ');
            return `
                <div class="log-item note-card-item" onclick="jumpToWorkoutDate('${s.date}')">
                    <div class="log-item-info">
                        <strong>📅 ${s.date} — Tahmini 1RM: ${s.e1rm} kg (Max: ${s.max_weight} kg)</strong>
                        <span>${setsText}</span>
                    </div>
                    <span class="badge-unknown">Hacim: ${s.volume} kg</span>
                </div>
            `;
        }).join('');
    }

    progressExerciseSelect.addEventListener('change', renderProgressModule);
    progressMetricSelect.addEventListener('change', renderProgressModule);

    window.jumpToWorkoutDate = (isoDate) => {
        changeActiveDate(isoDate);
        openModuleTab('sport-module');
    };

    // ==========================================
    // 10. HAFTALIK & KİLO GRAFİĞİ + TAKVİM
    // ==========================================
    function renderWeeklyActivityChart(selectedIso) {
        const container = document.getElementById('weekly-bar-chart');
        const dayNames = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
        const baseDate = parseLocalISO(selectedIso);
        const days = [];
        let maxSets = 0;
        let totalWeekSets = 0;

        for (let i = 6; i >= 0; i--) {
            const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() - i);
            const iso = formatLocalISO(d);
            const wObj = appState.workouts[iso];
            const setCount = (wObj && wObj.logs) ? wObj.logs.length : 0;
            const vol = (wObj && wObj.logs) ? wObj.logs.reduce((s, l) => s + l.weight_kg * l.reps, 0) : 0;

            if (setCount > maxSets) maxSets = setCount;
            totalWeekSets += setCount;
            days.push({
                iso,
                label: dayNames[d.getDay()],
                sets: setCount,
                volume: vol,
                title: (wObj && wObj.title) ? wObj.title : 'Dinlenme'
            });
        }

        const scaleMax = Math.max(maxSets, 12);

        document.getElementById('weekly-total-sets-badge').textContent = `${totalWeekSets} Set`;
        container.innerHTML = days.map(item => {
            const heightPct = item.sets === 0 ? 5 : Math.min(100, Math.max(15, Math.round((item.sets / scaleMax) * 100)));
            const isSelected = item.iso === selectedIso;
            return `
                <div class="w-bar-col ${isSelected ? 'active-day' : ''}" onclick="selectDate('${item.iso}')" title="${item.iso} (${item.title}): ${item.sets} Set • ${item.volume.toFixed(0)} kg">
                    <span class="w-bar-count">${item.sets > 0 ? item.sets : ''}</span>
                    <div class="w-bar-track">
                        <div class="w-bar-fill" style="height: ${heightPct}%; opacity: ${item.sets === 0 ? '0.15' : '1'};"></div>
                    </div>
                    <span class="w-bar-label">${item.label}</span>
                </div>
            `;
        }).join('');
    }

    function renderWeightLineChart() {
        const container = document.getElementById('weight-chart-container');
        if (appState.weights.length === 0) {
            container.innerHTML = emptyStateHTML('📉', 'Grafik İçin Veri Bekleniyor', 'En az 1 kilo kaydı girdiğinde değişim eğrin burada çizilecek.');
            return;
        }

        const sorted = [...appState.weights].sort((a, b) => a.date.localeCompare(b.date));
        const values = sorted.map(w => w.weight_kg);
        const rawMin = Math.min(...values);
        const rawMax = Math.max(...values);
        const minW = rawMin - 0.6;
        const maxW = rawMax + 0.6;
        const range = maxW - minW || 1;

        const width = 460;
        const height = 165;
        const padX = 36;
        const padTop = 24;
        const padBottom = 24;

        const points = sorted.map((w, idx) => {
            const x = sorted.length === 1
                ? width / 2
                : padX + (idx / (sorted.length - 1)) * (width - padX * 2);
            const y = (height - padBottom) - ((w.weight_kg - minW) / range) * (height - padTop - padBottom);
            return { x, y, weight: w.weight_kg, fullDate: w.date, shortDate: w.date.slice(5) };
        });

        const polylineStr = points.map(p => `${p.x},${p.y}`).join(' ');
        const areaStr = points.length > 1
            ? `${points[0].x},${height - padBottom} ${polylineStr} ${points[points.length - 1].x},${height - padBottom}`
            : '';

        const yMaxPos = (height - padBottom) - ((rawMax - minW) / range) * (height - padTop - padBottom);
        const yMinPos = (height - padBottom) - ((rawMin - minW) / range) * (height - padTop - padBottom);

        const circlesHtml = points.map(p => `
            <g style="cursor:pointer;" onclick="selectDate('${p.fullDate}')">
                <title>${p.fullDate}: ${p.weight} kg</title>
                <circle cx="${p.x}" cy="${p.y}" r="5" fill="#10b981" stroke="#0d1117" stroke-width="2" />
                <text x="${p.x}" y="${p.y - 10}" fill="#f0f6fc" font-size="10.5" text-anchor="middle" font-weight="700">${p.weight}</text>
                <text x="${p.x}" y="${height - 4}" fill="#8b949e" font-size="9.5" text-anchor="middle">${p.shortDate}</text>
            </g>
        `).join('');

        container.innerHTML = `
            <svg viewBox="0 0 ${width} ${height}">
                <defs>
                    <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#10b981" stop-opacity="0.32" />
                        <stop offset="100%" stop-color="#10b981" stop-opacity="0.0" />
                    </linearGradient>
                </defs>
                <line x1="${padX}" y1="${yMaxPos}" x2="${width - padX}" y2="${yMaxPos}" stroke="#30363d" stroke-dasharray="3,3" stroke-width="1" />
                <text x="${padX - 6}" y="${yMaxPos + 3}" fill="#8b949e" font-size="8.5" text-anchor="end">${rawMax}kg</text>

                ${rawMax !== rawMin ? `
                    <line x1="${padX}" y1="${yMinPos}" x2="${width - padX}" y2="${yMinPos}" stroke="#30363d" stroke-dasharray="3,3" stroke-width="1" />
                    <text x="${padX - 6}" y="${yMinPos + 3}" fill="#8b949e" font-size="8.5" text-anchor="end">${rawMin}kg</text>
                ` : ''}

                <line x1="${padX}" y1="${height - padBottom}" x2="${width - padX}" y2="${height - padBottom}" stroke="#30363d" stroke-width="1" />

                ${points.length > 1 ? `
                    <polygon fill="url(#weightAreaGrad)" points="${areaStr}" />
                    <polyline fill="none" stroke="#10b981" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="${polylineStr}" />
                ` : ''}
                ${circlesHtml}
            </svg>
        `;
    }

    function renderCalendar() {
        document.querySelectorAll('.calendar-month-title').forEach(el => {
            el.textContent = `${MONTH_NAMES[calendarViewMonth]} ${calendarViewYear}`;
        });

        const firstDay = new Date(calendarViewYear, calendarViewMonth, 1).getDay();
        const startOffset = firstDay === 0 ? 6 : firstDay - 1;
        const daysInMonth = new Date(calendarViewYear, calendarViewMonth + 1, 0).getDate();

        const selectedIso = activeDateInput.value;
        let monthlyCount = 0;
        let html = '';

        for (let i = 0; i < startOffset; i++) {
            html += '<div class="cal-day empty"></div>';
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const iso = `${calendarViewYear}-${String(calendarViewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const hasWorkout = appState.workouts[iso] && appState.workouts[iso].logs.length > 0;
            const isSelected = iso === selectedIso;

            if (hasWorkout) monthlyCount++;

            html += `<div class="cal-day ${hasWorkout ? 'done' : ''} ${isSelected ? 'selected' : ''}" onclick="selectDate('${iso}')">${day}</div>`;
        }

        document.querySelectorAll('.calendar-grid').forEach(grid => {
            grid.innerHTML = html;
        });
        document.getElementById('monthly-workout-count').textContent = monthlyCount;
        document.getElementById('monthly-label').textContent = `${MONTH_NAMES[calendarViewMonth]} Ayı`;
    }

    // ==========================================
    // 11. TÜM EKRANI GÜNCELLEME (RENDER)
    // ==========================================
    function renderAll() {
        const date = activeDateInput.value;
        const dObj = parseLocalISO(date);
        document.getElementById('header-date-title').textContent = `${dObj.getDate()} ${MONTH_NAMES[dObj.getMonth()]} ${dObj.getFullYear()}`;

        const userEmail = (currentUser && currentUser.email) ? currentUser.email : 'Sporcu';
        const initials = getInitials(userEmail);

        const headerAvatar = document.getElementById('header-athlete-avatar');
        const headerLabel = document.getElementById('header-athlete-label');
        const sidebarAvatar = document.getElementById('sidebar-athlete-avatar');
        const sidebarEmail = document.getElementById('sidebar-athlete-email');

        if (headerAvatar) headerAvatar.textContent = initials;
        if (headerLabel) headerLabel.textContent = userEmail;
        if (sidebarAvatar) sidebarAvatar.textContent = initials;
        if (sidebarEmail) sidebarEmail.textContent = userEmail;

        renderCalendar();
        renderWeeklyActivityChart(date);

        const currentSelectedEx = exerciseSelect.value;
        exerciseSelect.innerHTML = '<option value="">-- Hareket Seçin --</option>' +
            appState.exercises.map(ex => {
                const badge = ex.user_id !== null ? ' ★' : '';
                return `<option value="${ex.id}">${esc(ex.name)}${badge} (${esc(ex.muscle_group)})</option>`;
            }).join('');
        exerciseSelect.value = currentSelectedEx;
        updateExerciseManageButtons();
        updateExerciseHistoryBanner();

        const currentSelectedFav = favoriteMealsSelect.value;
        favoriteMealsSelect.innerHTML = '<option value="">-- Hızlı Seçim --</option>' +
            appState.favorites.map((fav, i) => {
                const info = fav.unknown_macros ? 'Makro girilmedi' : `${fav.calories} kcal`;
                return `<option value="${i}">${esc(fav.food_name)} (${info})</option>`;
            }).join('');
        if (currentSelectedFav !== '' && appState.favorites[currentSelectedFav]) {
            favoriteMealsSelect.value = currentSelectedFav;
        } else {
            editFavBtn.classList.add('hidden');
            deleteFavBtn.classList.add('hidden');
        }

        const dayWorkout = appState.workouts[date];
        const workoutTitle = (dayWorkout && dayWorkout.title) ? dayWorkout.title : 'Dinlenme';
        workoutTitleInput.value = dayWorkout ? dayWorkout.title : '';
        document.getElementById('summary-workout').textContent = workoutTitle;

        const logs = dayWorkout ? dayWorkout.logs : [];

        if (activeRoutine && activeRoutine.items && activeRoutine.items.length > 0) {
            activeRoutineBanner.classList.remove('hidden');
            activeRoutineBanner.innerHTML = `
                <div class="routine-guide-header">
                    <span>📋 Aktif Rutin: <strong>${esc(activeRoutine.name)}</strong></span>
                    <button type="button" class="link-btn" style="font-size:0.75rem;" onclick="clearActiveRoutine()">Kapat</button>
                </div>
                <div class="routine-chips">
                    ${activeRoutine.items.map(item => {
                        const doneCount = logs.filter(l => l.exercise_id === item.exercise_id).length;
                        const isDone = doneCount >= item.target_sets;
                        return `<button type="button" class="routine-chip ${isDone ? 'done' : ''}" onclick="selectRoutineExercise(${item.exercise_id})">
                            ${isDone ? '✅' : '▶'} ${esc(item.exercise_name)} (${doneCount}/${item.target_sets})
                        </button>`;
                    }).join('')}
                </div>
            `;
        } else {
            activeRoutineBanner.classList.add('hidden');
        }

        const totalVolume = logs.reduce((sum, l) => sum + (l.weight_kg * l.reps), 0);
        document.getElementById('stat-total-sets').textContent = `${logs.length} Set`;
        document.getElementById('stat-total-volume').textContent = `${totalVolume.toFixed(0)} kg`;

        if (logs.length === 0) {
            workoutLogsList.innerHTML = emptyStateHTML('🏋️', 'Henüz Set Girilmedi', 'Yukarıdaki formdan hareket seçip ilk setini kaydet.');
        } else {
            const groupedLogs = {};
            logs.forEach(log => {
                if (!groupedLogs[log.exercise_name]) {
                    const exObj = appState.exercises.find(e => e.id === log.exercise_id || e.name === log.exercise_name);
                    groupedLogs[log.exercise_name] = {
                        muscle: exObj ? exObj.muscle_group : 'Genel',
                        sets: [],
                        volume: 0,
                        maxWeight: 0
                    };
                }
                groupedLogs[log.exercise_name].sets.push(log);
                groupedLogs[log.exercise_name].volume += log.weight_kg * log.reps;
                if (log.weight_kg > groupedLogs[log.exercise_name].maxWeight) {
                    groupedLogs[log.exercise_name].maxWeight = log.weight_kg;
                }
            });

            workoutLogsList.innerHTML = Object.entries(groupedLogs).map(([exName, group]) => `
                <div class="exercise-group-card">
                    <div class="exercise-group-header">
                        <div class="ex-title-wrap">
                            <strong>${esc(exName)}</strong>
                            <span class="ex-muscle-tag">${esc(group.muscle)}</span>
                        </div>
                        <span class="ex-group-stats">${group.sets.length} Set • ${group.volume.toFixed(0)} kg toplam</span>
                    </div>
                    ${group.sets.map((s, idx) => {
                        const isTopSet = s.weight_kg === group.maxWeight && group.maxWeight > 0;
                        return `
                            <div class="set-sub-row ${isTopSet ? 'top-set' : ''}">
                                <div>
                                    <span class="set-badge-num">${idx + 1}. Set</span>
                                    <span><strong>${s.weight_kg} kg</strong> × ${s.reps} tekrar</span>
                                    ${isTopSet ? '<span class="top-set-pill">🔥 En Ağır</span>' : ''}
                                </div>
                                <div class="log-item-actions">
                                    <button type="button" class="btn btn-edit" onclick="openEditSetModal(${s.id})">Düzenle</button>
                                    <button type="button" class="btn btn-danger" onclick="deleteWorkoutLog(${s.id})">Sil</button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `).join('');
        }

        const goals = getEffectiveGoals(date);
        const hasDailyGoal = !!(appState.dailyGoals && appState.dailyGoals[date]);
        const goalScopeIndicator = document.getElementById('goal-scope-indicator');
        if (goalScopeIndicator) {
            goalScopeIndicator.textContent = hasDailyGoal
                ? `🎯 ${date} tarihine özel hedef aktif`
                : 'Genel varsayılan hedefler aktif';
        }
        clearDailyGoalBtn.classList.toggle('hidden', !hasDailyGoal);

        const dayMeals = appState.meals[date] || [];
        const totalCal = dayMeals.reduce((sum, m) => sum + m.calories, 0);
        const totalPro = dayMeals.reduce((sum, m) => sum + m.protein, 0);
        const totalCarb = dayMeals.reduce((sum, m) => sum + m.carbs, 0);
        const totalFat = dayMeals.reduce((sum, m) => sum + m.fat, 0);
        const totalWater = appState.water[date] || 0;
        const totalSteps = (appState.steps && appState.steps[date]) ? appState.steps[date] : 0;
        const stepGoal = goals.steps ?? 10000;

        document.getElementById('summary-calories').textContent = `${totalCal} / ${goals.calories} kcal`;
        document.getElementById('summary-protein').textContent = `${totalPro.toFixed(1)} / ${goals.protein} g`;
        document.getElementById('summary-water').textContent = `${totalWater} / ${goals.water} ml`;
        document.getElementById('water-progress-text').textContent = `${totalWater} / ${goals.water} ml`;
        document.getElementById('steps-progress-text').textContent = `${totalSteps} / ${stepGoal} adım`;

        const updateBar = (fillId, textId, current, goal, unit) => {
            const pct = goal > 0 ? Math.min(100, (current / goal) * 100) : 0;
            const formattedVal = unit === 'adım'
                ? Math.round(current)
                : current.toFixed(unit === 'kcal' ? 0 : 1);
            document.getElementById(fillId).style.width = `${pct}%`;
            document.getElementById(fillId).classList.toggle('over-goal', goal > 0 && current > goal && unit !== 'adım');
            document.getElementById(textId).textContent = `${formattedVal} / ${goal} ${unit}`;
        };

        updateBar('bar-cal-fill', 'bar-cal-text', totalCal, goals.calories, 'kcal');
        updateBar('bar-pro-fill', 'bar-pro-text', totalPro, goals.protein, 'g');
        updateBar('bar-carb-fill', 'bar-carb-text', totalCarb, goals.carbs, 'g');
        updateBar('bar-fat-fill', 'bar-fat-text', totalFat, goals.fat, 'g');
        updateBar('bar-steps-fill', 'bar-steps-text', totalSteps, stepGoal, 'adım');

        if (dayMeals.length === 0) {
            mealLogsList.innerHTML = emptyStateHTML('🥗', 'Henüz Öğün Girilmedi', 'Bugün yediklerini ekleyerek makro hedeflerini takip et.');
        } else {
            mealLogsList.innerHTML = dayMeals.map(m => `
                <div class="log-item">
                    <div class="log-item-info">
                        <strong>[${esc(m.meal_type)}] ${esc(m.food_name)}</strong>
                        ${m.unknown_macros 
                            ? '<span class="badge-unknown">Makro / Kalori girilmedi</span>' 
                            : `<span>${m.calories} kcal | P: ${m.protein}g • K: ${m.carbs}g • Y: ${m.fat}g</span>`
                        }
                    </div>
                    <div class="log-item-actions">
                        <button type="button" class="btn btn-edit" onclick="openEditMealModal(${m.id})">Düzenle</button>
                        <button type="button" class="btn btn-danger" onclick="deleteMealLog(${m.id})">Sil</button>
                    </div>
                </div>
            `).join('');
        }

        dailyNoteInput.value = appState.notes[date] || '';
        const noteDates = Object.keys(appState.notes).sort().reverse();

        if (noteDates.length === 0) {
            notesHistoryList.innerHTML = emptyStateHTML('📝', 'Gelişim Günlüğün Boş', 'Antrenman enerjin veya form değişimin hakkında notlar bırak.');
        } else {
            notesHistoryList.innerHTML = noteDates.map(nDate => `
                <div class="log-item note-card-item" onclick="selectDate('${nDate}')">
                    <div class="log-item-info">
                        <strong>📅 ${nDate}</strong>
                        <span class="note-text-preview">${esc(appState.notes[nDate])}</span>
                    </div>
                    <button class="btn btn-danger" onclick="event.stopPropagation(); deleteDailyNote('${nDate}')">Sil</button>
                </div>
            `).join('');
        }

        renderWeightLineChart();
        const todaysWeight = appState.weights.find(w => w.date === date);
        document.getElementById('body-weight-input').value = todaysWeight ? todaysWeight.weight_kg : '';
        if (appState.weights.length === 0) {
            weightHistoryList.innerHTML = emptyStateHTML('⚖️', 'Kilo Kaydı Bulunamadı', 'Tartı sonucunu girerek değişim grafiğini başlat.');
            document.getElementById('weight-start').textContent = '-- kg';
            document.getElementById('weight-current').textContent = '-- kg';
            document.getElementById('weight-diff').textContent = '0.0 kg';
        } else {
            const latest = appState.weights[0].weight_kg;
            const oldest = appState.weights[appState.weights.length - 1].weight_kg;
            const diff = latest - oldest;

            document.getElementById('weight-start').textContent = `${oldest} kg`;
            document.getElementById('weight-current').textContent = `${latest} kg`;
            document.getElementById('weight-diff').textContent = `${diff > 0 ? '+' : ''}${diff.toFixed(1)} kg`;

            weightHistoryList.innerHTML = appState.weights.map(w => `
                <div class="log-item">
                    <div class="log-item-info">
                        <strong>${w.weight_kg} kg</strong>
                        <span>Tarih: ${w.date}</span>
                    </div>
                    <button class="btn btn-danger" onclick="deleteWeight('${w.date}')">Sil</button>
                </div>
            `).join('');
        }

        if (!document.getElementById('progress-module').classList.contains('hidden')) {
            renderProgressModule();
        }

        updateBar('ov-cal-bar', 'ov-cal-val', totalCal, goals.calories, 'kcal');
        updateBar('ov-pro-bar', 'ov-pro-val', totalPro, goals.protein, 'g');
        updateBar('ov-carb-bar', 'ov-carb-val', totalCarb, goals.carbs, 'g');
        updateBar('ov-fat-bar', 'ov-fat-val', totalFat, goals.fat, 'g');
        updateBar('ov-water-bar', 'ov-water-val', totalWater, goals.water, 'ml');
        updateBar('ov-steps-bar', 'ov-steps-val', totalSteps, stepGoal, 'adım');

        document.getElementById('ov-workout-badge').textContent = `${workoutTitle} (${totalVolume.toFixed(0)} kg hacim)`;

        const ovWorkoutDetails = document.getElementById('ov-workout-details');
        if (logs.length === 0) {
            ovWorkoutDetails.innerHTML = emptyStateHTML('🛌', 'Dinlenme Günü', 'Bu tarihte antrenman kaydı girilmemiş.');
        } else {
            const grouped = {};
            logs.forEach(l => {
                if (!grouped[l.exercise_name]) grouped[l.exercise_name] = [];
                grouped[l.exercise_name].push(`${l.weight_kg} kg × ${l.reps} tekrar`);
            });

            ovWorkoutDetails.innerHTML = Object.entries(grouped).map(([exName, setsArr]) => `
                <div class="exercise-group-card">
                    <div class="exercise-group-header" style="margin-bottom:4px; padding-bottom:4px;">
                        <strong>${esc(exName)}</strong>
                        <span>${setsArr.length} Set</span>
                    </div>
                    <span style="font-size:0.85rem; color:var(--text-secondary);">${setsArr.join('  •  ')}</span>
                </div>
            `).join('');
        }

        const dayWeightObj = appState.weights.find(w => w.date === date);
        document.getElementById('ov-weight-text').textContent = dayWeightObj ? `${dayWeightObj.weight_kg} kg` : 'Tartı girilmedi';

        const ovNoteBox = document.getElementById('ov-note-box');
        if (appState.notes[date]) {
            ovNoteBox.textContent = appState.notes[date];
            ovNoteBox.style.color = 'var(--text-primary)';
        } else {
            ovNoteBox.textContent = 'Bu güne ait not yazılmamış.';
            ovNoteBox.style.color = 'var(--text-secondary)';
        }

        document.getElementById('ov-meal-count-badge').textContent = `${dayMeals.length} Öğün`;
        const ovMealsList = document.getElementById('ov-meals-list');
        if (dayMeals.length === 0) {
            ovMealsList.innerHTML = emptyStateHTML('🍽️', 'Öğün Kaydı Yok', 'Bu tarihte beslenme girişi yapılmamış.');
        } else {
            ovMealsList.innerHTML = dayMeals.map(m => `
                <div class="log-item">
                    <div class="log-item-info">
                        <strong>[${esc(m.meal_type)}] ${esc(m.food_name)}</strong>
                        ${m.unknown_macros 
                            ? '<span class="badge-unknown">Makro / Kalori girilmedi</span>' 
                            : `<span>${m.calories} kcal • P: ${m.protein}g • K: ${m.carbs}g • Y: ${m.fat}g</span>`
                        }
                    </div>
                </div>
            `).join('');
        }
    }

    window.clearActiveRoutine = () => {
        activeRoutine = null;
        renderAll();
    };

    window.selectDate = (isoDate) => {
        changeActiveDate(isoDate);
    };

    window.deleteWorkoutLog = async (id) => {
        try {
            await apiRequest(`/api/workouts/logs/${id}`, 'DELETE');
            await syncStateFromServer();
            showToast('Set silindi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    window.deleteMealLog = async (id) => {
        try {
            await apiRequest(`/api/meals/${id}`, 'DELETE');
            await syncStateFromServer();
            showToast('Öğün silindi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    window.deleteDailyNote = async (isoDate) => {
        if (!confirm('Bu not silinsin mi?')) return;
        try {
            await apiRequest(`/api/notes/${isoDate}`, 'DELETE');
            await syncStateFromServer();
            showToast('Not silindi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    window.deleteWeight = async (isoDate) => {
        if (!confirm(`${isoDate} tarihli kilo kaydı silinsin mi?`)) return;
        try {
            await apiRequest(`/api/weights/${isoDate}`, 'DELETE');
            await syncStateFromServer();
            showToast('Kilo kaydı silindi.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };
});