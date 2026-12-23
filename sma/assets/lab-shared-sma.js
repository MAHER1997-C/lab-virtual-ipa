/**
 * Lab Virtual 3D IPA SMA/MA — Shared Enhancement Engine
 * Fitur standar MaheerStudio:
 * 1. Tombol Beranda (navigasi ke index.html) & Deep-link ?modul=<key>
 * 2. Efek Suara Tematik SMA/MA (Web Audio API — 100% Offline) + Konfeti Kuis + Mute
 * 3. Progres & Bintang Kuis tersimpan di localStorage (ipa_sma_lab_progress_v1)
 * 4. Anti-Tumpuk Mode Kuis + Tombol Perbesar Teks Proyektor (#info-card & #quiz-panel)
 * 5. Pintasan Keyboard Guru, Pengaman WebGL, & Registrasi PWA Service Worker
 */
(function () {
    'use strict';

    const STORAGE_KEY = 'ipa_sma_lab_progress_v1';
    const PREF_KEY = 'ipa_sma_lab_prefs_v1';

    function loadProgress() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }
        catch (e) { return {}; }
    }

    function saveProgress(data) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
    }

    function loadPrefs() {
        try { return Object.assign({ sfxEnabled: true, panelEnlarged: false }, JSON.parse(localStorage.getItem(PREF_KEY) || '{}')); }
        catch (e) { return { sfxEnabled: true, panelEnlarged: false }; }
    }

    function savePrefs(p) {
        try { localStorage.setItem(PREF_KEY, JSON.stringify(p)); } catch (e) {}
    }

    let prefs = loadPrefs();

    function getSeriesId() {
        const path = window.location.pathname.toLowerCase();
        if (path.includes('biologi_molekuler')) return 'biologi_molekuler';
        if (path.includes('kimia_kuantum')) return 'kimia_kuantum';
        if (path.includes('fisika_mekanika')) return 'fisika_mekanika';
        if (path.includes('fisika_medan')) return 'fisika_medan';
        return 'unknown';
    }

    function recordModuleVisit(moduleKey) {
        if (!moduleKey) return;
        const prog = loadProgress();
        const key = `${getSeriesId()}:${moduleKey}`;
        if (!prog[key]) {
            prog[key] = { visited: true, bestScore: 0, maxScore: 100, stars: 0, lastVisited: Date.now() };
        } else {
            prog[key].visited = true;
            prog[key].lastVisited = Date.now();
        }
        saveProgress(prog);
    }

    function recordQuizScore(moduleKey, score, maxScore) {
        if (!moduleKey || !maxScore) return;
        const prog = loadProgress();
        const key = `${getSeriesId()}:${moduleKey}`;
        const prev = prog[key] || { visited: true, bestScore: 0, maxScore, stars: 0 };
        const ratio = score / maxScore;
        const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : score > 0 ? 1 : 0;
        prog[key] = {
            visited: true,
            bestScore: Math.max(prev.bestScore || 0, score),
            maxScore,
            stars: Math.max(prev.stars || 0, stars),
            lastVisited: Date.now()
        };
        saveProgress(prog);
    }

    // =========================================================================
    // EFEK SUARA TEMATIK IPA SMA/MA (100% OFFLINE WEB AUDIO API)
    // =========================================================================
    let audioCtx = null;
    let lastSliderSfxAt = 0;

    function getAudioCtx() {
        if (!audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) audioCtx = new Ctx();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        return audioCtx;
    }

    function playTone(freq, duration, type, volume, delay, endFreq) {
        if (!prefs.sfxEnabled) return;
        const ctx = getAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime + (delay || 0);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(volume || 0.11, now + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.025);
    }

    function playNoiseBurst(duration, filterFreq, volume, delay) {
        if (!prefs.sfxEnabled) return;
        const ctx = getAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime + (delay || 0);
        const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(filterFreq || 900, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(volume || 0.05, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(now);
        src.stop(now + duration + 0.02);
    }

    const SFX = {
        click() { playTone(560, 0.07, 'sine', 0.06, 0, 660); },
        pinOpen() { playTone(520, 0.09, 'sine', 0.08, 0, 740); playTone(784, 0.11, 'triangle', 0.065, 0.055); },
        xray() { playTone(360, 0.22, 'sine', 0.075, 0, 920); playTone(720, 0.16, 'triangle', 0.045, 0.08, 1180); },
        reset() { playTone(420, 0.14, 'sine', 0.06, 0, 620); },
        bioPop() { playTone(440, 0.11, 'sine', 0.08, 0, 820); playTone(660, 0.12, 'triangle', 0.065, 0.09, 1020); },
        quantumChime() { playTone(740, 0.16, 'sine', 0.07, 0, 1180); playTone(1480, 0.22, 'triangle', 0.05, 0.08); },
        voltaZap() { playTone(860, 0.05, 'square', 0.045, 0, 380); playTone(480, 0.14, 'sine', 0.065, 0.05, 720); },
        launchWhoosh() { playNoiseBurst(0.28, 1200, 0.06, 0); playTone(260, 0.26, 'sine', 0.075, 0, 680); },
        fluidFlow() { playNoiseBurst(0.42, 950, 0.055, 0); playTone(480, 0.14, 'sine', 0.06, 0.05, 780); },
        pistonHiss() { playNoiseBurst(0.35, 1650, 0.06, 0); playTone(180, 0.22, 'triangle', 0.07, 0, 110); },
        photonPing() { playTone(1180, 0.12, 'sine', 0.075, 0, 1760); playTone(1560, 0.16, 'triangle', 0.055, 0.05, 2100); },
        nuclearPulse() { playTone(110, 0.35, 'sawtooth', 0.06, 0, 62); playNoiseBurst(0.35, 420, 0.07, 0.03); },
        correct() { playTone(523.25, 0.14, 'triangle', 0.13, 0); playTone(659.25, 0.14, 'triangle', 0.13, 0.09); playTone(783.99, 0.24, 'triangle', 0.15, 0.18); },
        wrong() { playTone(260, 0.14, 'sawtooth', 0.065, 0); playTone(210, 0.22, 'sawtooth', 0.065, 0.11); },
        fanfare() { playTone(523.25, 0.12, 'triangle', 0.13, 0); playTone(659.25, 0.12, 'triangle', 0.13, 0.1); playTone(783.99, 0.14, 'triangle', 0.14, 0.2); playTone(1046.5, 0.36, 'triangle', 0.17, 0.32); }
    };

    function launchConfetti() {
        const colors = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];
        for (let i = 0; i < 36; i++) {
            const el = document.createElement('div');
            el.className = 'lab-confetti';
            el.style.left = `${Math.random() * 100}vw`;
            el.style.backgroundColor = colors[i % colors.length];
            el.style.animationDelay = `${Math.random() * 0.45}s`;
            el.style.width = `${7 + Math.random() * 6}px`;
            el.style.height = `${7 + Math.random() * 8}px`;
            document.body.appendChild(el);
            setTimeout(() => el.remove(), 2500);
        }
    }

    function playConceptSfx(titleText) {
        const t = (titleText || '').toLowerCase();
        const s = getSeriesId();
        if (t.includes('fisi') || t.includes('uranium') || t.includes('neutron') || t.includes('nuklir') || t.includes('radioaktif')) return SFX.nuclearPulse();
        if (t.includes('foton') || t.includes('fotolistrik') || t.includes('elektron') || t.includes('katoda')) return SFX.photonPing();
        if (t.includes('lorentz') || t.includes('volta') || t.includes('anoda') || t.includes('katoda') || t.includes('jembatan') || t.includes('voltmeter')) return SFX.voltaZap();
        if (t.includes('orbital') || t.includes('vsepr') || t.includes('hibridisasi') || t.includes('kuantum')) return SFX.quantumChime();
        if (t.includes('parabola') || t.includes('vektor') || t.includes('elevasi') || t.includes('proyektil')) return SFX.launchWhoosh();
        if (t.includes('venturi') || t.includes('bernoulli') || t.includes('fluida') || t.includes('tekanan')) return SFX.fluidFlow();
        if (t.includes('piston') || t.includes('carnot') || t.includes('isobarik') || t.includes('isotermal') || t.includes('adiabatik') || t.includes('gas')) return SFX.pistonHiss();
        if (s === 'biologi_molekuler') return SFX.bioPop();
        SFX.pinOpen();
    }

    function injectSharedUI() {
        const header = document.querySelector('header');
        if (header) {
            const brandCard = header.querySelector('.glass-card, .soft-card, .studio-card, .adaptive-card, .lab-card') || header.firstElementChild?.firstElementChild;
            if (brandCard && !document.getElementById('lab-home-btn')) {
                const homeLink = document.createElement('a');
                homeLink.id = 'lab-home-btn';
                homeLink.href = 'index.html';
                homeLink.title = 'Kembali ke Portal Utama Lab Virtual IPA SMA/MA';
                homeLink.className = 'inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-900/10 hover:bg-indigo-600 hover:text-white transition-all shrink-0 mr-1';
                homeLink.innerHTML = `<svg class="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4"><path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>`;
                brandCard.insertBefore(homeLink, brandCard.firstChild);
            }

            const desktopActions = header.querySelector('.hidden.xl\\:flex, .hidden.lg\\:flex');
            if (desktopActions && !document.getElementById('lab-sfx-btn')) {
                const sfxBtn = document.createElement('button');
                sfxBtn.id = 'lab-sfx-btn';
                sfxBtn.type = 'button';
                sfxBtn.title = 'Aktifkan/Matikan Efek Suara (Tombol M)';
                sfxBtn.className = 'bg-white/85 backdrop-blur-md shadow-sm hover:brightness-105 active:scale-95 transition-all rounded-2xl p-2.5 flex items-center justify-center text-slate-700';
                sfxBtn.onclick = toggleSfx;
                desktopActions.insertBefore(sfxBtn, desktopActions.firstChild);

                const helpBtn = document.createElement('button');
                helpBtn.id = 'lab-help-btn';
                helpBtn.type = 'button';
                helpBtn.title = 'Pintasan Keyboard Guru (Tombol ?)';
                helpBtn.className = 'bg-white/85 backdrop-blur-md shadow-sm hover:brightness-105 active:scale-95 transition-all rounded-2xl px-3 py-2.5 text-xs font-extrabold flex items-center justify-center text-slate-700';
                helpBtn.textContent = '?';
                helpBtn.onclick = toggleHelpModal;
                desktopActions.insertBefore(helpBtn, sfxBtn);

                renderSfxButton();
            }
        }

        const infoCard = document.getElementById('info-card');
        if (infoCard && !document.getElementById('lab-zoom-info-btn')) {
            const bar = document.createElement('div');
            bar.className = 'mt-3 pt-2.5 border-t border-slate-200/40 flex items-center justify-end';
            bar.innerHTML = `<button id="lab-zoom-info-btn" type="button" class="lab-zoom-toggle inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-600 text-xs font-bold transition-all active:scale-95"><span>🔍</span><span class="lab-zoom-label">Perbesar Teks</span></button>`;
            infoCard.appendChild(bar);
            document.getElementById('lab-zoom-info-btn').addEventListener('click', togglePanelZoom);
        }

        const quizPanel = document.getElementById('quiz-panel');
        if (quizPanel && !document.getElementById('lab-zoom-quiz-btn')) {
            const qTop = quizPanel.firstElementChild;
            if (qTop) {
                const zoomQuizBtn = document.createElement('button');
                zoomQuizBtn.id = 'lab-zoom-quiz-btn';
                zoomQuizBtn.type = 'button';
                zoomQuizBtn.className = 'lab-zoom-toggle inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-600 text-[11px] font-bold transition-all active:scale-95 shrink-0';
                zoomQuizBtn.innerHTML = '<span>🔍</span><span class="lab-zoom-label">Perbesar</span>';
                zoomQuizBtn.addEventListener('click', togglePanelZoom);
                qTop.appendChild(zoomQuizBtn);
            }
        }
        applyPanelZoom();

        if (!document.getElementById('lab-help-modal')) {
            const modal = document.createElement('div');
            modal.id = 'lab-help-modal';
            modal.className = 'fixed inset-0 z-50 hidden items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4';
            modal.innerHTML = `
                <div class="bg-white text-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-base font-extrabold text-slate-900">⌨️ Pintasan Keyboard Guru</h3>
                        <button type="button" id="lab-help-close" class="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-slate-600">✕</button>
                    </div>
                    <div class="space-y-2 text-xs sm:text-sm">
                        <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="font-semibold text-slate-600">Jeda / Lanjut Animasi</span><kbd class="px-2 py-0.5 rounded bg-slate-100 font-bold">Spasi</kbd></div>
                        <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="font-semibold text-slate-600">Pindah Modul</span><kbd class="px-2 py-0.5 rounded bg-slate-100 font-bold">1 – 3</kbd></div>
                        <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="font-semibold text-slate-600">Layar Penuh (Proyektor)</span><kbd class="px-2 py-0.5 rounded bg-slate-100 font-bold">F</kbd></div>
                        <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="font-semibold text-slate-600">Reset Posisi Kamera</span><kbd class="px-2 py-0.5 rounded bg-slate-100 font-bold">R</kbd></div>
                        <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="font-semibold text-slate-600">Buka / Tutup Kuis</span><kbd class="px-2 py-0.5 rounded bg-slate-100 font-bold">K</kbd></div>
                        <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="font-semibold text-slate-600">Aktifkan / Matikan SFX</span><kbd class="px-2 py-0.5 rounded bg-slate-100 font-bold">M</kbd></div>
                        <div class="flex justify-between py-1.5"><span class="font-semibold text-slate-600">Tutup Kartu / Modal</span><kbd class="px-2 py-0.5 rounded bg-slate-100 font-bold">Esc</kbd></div>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            modal.addEventListener('click', (e) => { if (e.target === modal) toggleHelpModal(false); });
            document.getElementById('lab-help-close').addEventListener('click', () => toggleHelpModal(false));
        }
    }

    function renderSfxButton() {
        const btn = document.getElementById('lab-sfx-btn');
        if (!btn) return;
        btn.innerHTML = prefs.sfxEnabled ? '<span class="text-sm">🔔</span>' : '<span class="text-sm opacity-50">🔕</span>';
    }

    function toggleSfx() {
        prefs.sfxEnabled = !prefs.sfxEnabled;
        savePrefs(prefs);
        renderSfxButton();
        if (prefs.sfxEnabled) SFX.click();
        if (typeof window.showToast === 'function') window.showToast(prefs.sfxEnabled ? 'Efek suara diaktifkan' : 'Efek suara dimatikan');
    }

    function applyPanelZoom() {
        const big = !!prefs.panelEnlarged;
        const infoCard = document.getElementById('info-card');
        const quizPanel = document.getElementById('quiz-panel');
        if (infoCard) infoCard.classList.toggle('lab-panel-enlarged', big);
        if (quizPanel) quizPanel.classList.toggle('lab-panel-enlarged', big);
        document.querySelectorAll('.lab-zoom-toggle').forEach(btn => {
            const label = btn.querySelector('.lab-zoom-label');
            if (label) label.textContent = big ? 'Ukuran Normal' : (btn.id === 'lab-zoom-info-btn' ? 'Perbesar Teks' : 'Perbesar');
        });
    }

    function togglePanelZoom() {
        prefs.panelEnlarged = !prefs.panelEnlarged;
        savePrefs(prefs);
        applyPanelZoom();
        SFX.click();
    }

    function toggleHelpModal(forceState) {
        const modal = document.getElementById('lab-help-modal');
        if (!modal) return;
        const shouldShow = typeof forceState === 'boolean' ? forceState : modal.classList.contains('hidden');
        modal.classList.toggle('hidden', !shouldShow);
        modal.classList.toggle('flex', shouldShow);
    }

    function hookLifecycle() {
        if (typeof window.switchModule === 'function') {
            const orig = window.switchModule;
            window.switchModule = function (key) {
                SFX.click();
                const res = orig.apply(this, arguments);
                recordModuleVisit(key);
                try {
                    const url = new URL(window.location.href);
                    url.searchParams.set('modul', key);
                    window.history.replaceState({}, '', url.toString());
                } catch (e) {}
                return res;
            };
        }

        const quizFeedback = document.getElementById('quiz-feedback');
        if (quizFeedback && 'MutationObserver' in window) {
            new MutationObserver(() => {
                if (quizFeedback.classList.contains('hidden')) return;
                const txt = (quizFeedback.textContent || '').toLowerCase();
                const cls = quizFeedback.className || '';
                const progressTxt = document.getElementById('quiz-progress')?.textContent || '';
                if (progressTxt.toLowerCase().includes('selesai')) {
                    SFX.fanfare();
                    launchConfetti();
                    const qTxt = document.getElementById('quiz-question')?.textContent || '';
                    const m = qTxt.match(/(\d+)\s*dari\s*(\d+)/i);
                    const modKey = new URLSearchParams(window.location.search).get('modul') || (typeof window.currentModuleKey !== 'undefined' ? window.currentModuleKey : '');
                    if (m && modKey) recordQuizScore(modKey, parseInt(m[1], 10), parseInt(m[2], 10));
                } else if (cls.includes('emerald') || txt.includes('benar') || txt.includes('tepat') || txt.includes('hebat')) {
                    SFX.correct();
                } else if (cls.includes('rose') || cls.includes('red') || txt.includes('kurang') || txt.includes('coba') || txt.includes('hampir')) {
                    SFX.wrong();
                }
            }).observe(quizFeedback, { attributes: true, childList: true, subtree: true });
        }

        const targetMod = new URLSearchParams(window.location.search).get('modul');
        if (targetMod && typeof window.switchModule === 'function') {
            setTimeout(() => window.switchModule(targetMod), 140);
        } else {
            setTimeout(() => {
                const activeTab = document.querySelector('.module-tab.text-white');
                if (activeTab && activeTab.id && activeTab.id.startsWith('tab-')) recordModuleVisit(activeTab.id.replace('tab-', ''));
            }, 300);
        }
    }

    function setupThematicSoundHooks() {
        document.addEventListener('click', (e) => {
            const target = e.target.closest('button, .pin-marker');
            if (!target) return;
            if (target.classList.contains('pin-marker')) {
                setTimeout(() => {
                    const titleEl = document.getElementById('info-title');
                    const infoCard = document.getElementById('info-card');
                    if (titleEl && infoCard && !infoCard.classList.contains('opacity-0')) playConceptSfx(titleEl.textContent);
                    else SFX.pinOpen();
                }, 30);
                return;
            }
            const txt = (target.textContent || '').toLowerCase();
            if (txt.includes('x-ray') || txt.includes('bedah')) SFX.xray();
            else if (txt.includes('reset')) SFX.reset();
            else if (txt.includes('luncur') || txt.includes('tembak')) SFX.launchWhoosh();
            else SFX.click();
        }, true);

        document.addEventListener('input', (e) => {
            const el = e.target;
            if (!el || el.type !== 'range') return;
            const now = Date.now();
            if (now - lastSliderSfxAt < 110) return;
            lastSliderSfxAt = now;
            const min = parseFloat(el.min || '0');
            const max = parseFloat(el.max || '100');
            const val = parseFloat(el.value || '0');
            const ratio = max > min ? (val - min) / (max - min) : 0.5;
            playTone(300 + ratio * 480, 0.065, 'sine', 0.045, 0);
        }, true);
    }

    function syncFloatingOffsets() {
        const header = document.querySelector('header');
        if (!header) return;
        const safeTop = Math.ceil(header.getBoundingClientRect().bottom) + 12;
        const quizPanel = document.getElementById('quiz-panel');
        if (quizPanel) quizPanel.style.top = `${safeTop}px`;
        const liveBadge = document.getElementById('live-status-badge');
        if (liveBadge) liveBadge.style.top = `${safeTop}px`;
    }

    function setupQuizLayoutGuard() {
        const quizPanel = document.getElementById('quiz-panel');
        const syncQuiz = () => {
            if (!quizPanel) return;
            const isOpen = !quizPanel.classList.contains('opacity-0') && !quizPanel.classList.contains('pointer-events-none');
            document.body.classList.toggle('lab-quiz-active', isOpen);
            syncFloatingOffsets();
        };
        if (quizPanel && 'MutationObserver' in window) {
            new MutationObserver(syncQuiz).observe(quizPanel, { attributes: true, attributeFilter: ['class'] });
        }
        window.addEventListener('resize', syncFloatingOffsets);
        syncQuiz();
        setTimeout(syncFloatingOffsets, 250);
    }

    function setupKeyboardShortcuts() {
        window.addEventListener('keydown', (e) => {
            const tag = (e.target && e.target.tagName) || '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
            if (e.key === 'Escape') {
                toggleHelpModal(false);
                if (typeof window.closeInfoCard === 'function') window.closeInfoCard();
                return;
            }
            if (e.code === 'Space') {
                e.preventDefault();
                if (typeof window.toggleAnimation === 'function') window.toggleAnimation();
                return;
            }
            const lower = e.key.toLowerCase();
            if (lower === 'f' && typeof window.toggleFullscreen === 'function') { e.preventDefault(); window.toggleFullscreen(); }
            else if (lower === 'r' && typeof window.resetCameraView === 'function') { e.preventDefault(); window.resetCameraView(); }
            else if (lower === 'k' && typeof window.toggleQuizMode === 'function') { e.preventDefault(); window.toggleQuizMode(); }
            else if (lower === 'm') { e.preventDefault(); toggleSfx(); }
            else if (e.key === '?') { e.preventDefault(); toggleHelpModal(); }
            else if (['1', '2', '3'].includes(e.key)) {
                const tabs = Array.from(document.querySelectorAll('.module-tab'));
                const idx = parseInt(e.key, 10) - 1;
                if (tabs[idx]) tabs[idx].click();
            }
        });
    }

    function setupWebGLSafety() {
        const attach = () => {
            const canvas = document.querySelector('#canvas-container canvas');
            if (!canvas || canvas.dataset.guardAttached) return;
            canvas.dataset.guardAttached = 'true';
            canvas.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                if (document.getElementById('webgl-lost-banner')) return;
                const banner = document.createElement('div');
                banner.id = 'webgl-lost-banner';
                banner.className = 'fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-6 text-center text-white';
                banner.innerHTML = `<div class="max-w-sm bg-slate-800 rounded-3xl p-6 shadow-2xl"><div class="text-4xl mb-3">🖥️</div><h3 class="text-lg font-extrabold mb-2">Tampilan 3D Terhenti Sementara</h3><p class="text-xs text-slate-300 mb-4 leading-relaxed">Memori grafis penuh. Klik tombol di bawah untuk memuat ulang.</p><button onclick="window.location.reload()" class="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-sm shadow-lg">Muat Ulang Lab 3D</button></div>`;
                document.body.appendChild(banner);
            }, false);
        };
        attach();
        setTimeout(attach, 600);
    }

    function registerServiceWorker() {
        if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
            navigator.serviceWorker.register('./sw.js').catch(() => {});
        }
    }

    function boot() {
        injectSharedUI();
        hookLifecycle();
        setupQuizLayoutGuard();
        setupThematicSoundHooks();
        setupKeyboardShortcuts();
        setupWebGLSafety();
        registerServiceWorker();
    }

    if (document.readyState === 'complete') boot();
    else window.addEventListener('load', boot);
})();
