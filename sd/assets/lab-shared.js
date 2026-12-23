/**
 * Lab Virtual 3D IPAS SD — Shared Enhancement Engine
 * Fitur:
 * 1. Tombol Beranda (navigasi kembali ke index.html)
 * 2. Deep-link ?modul=<key> dari Portal Utama
 * 3. Efek Suara Interaktif Kuis (Web Audio API, 100% offline) + tombol Mute
 * 4. Penyimpanan Progres & Skor Kuis (localStorage)
 * 5. Pintasan Keyboard untuk Presentasi Guru di Proyektor
 * 6. Penanganan WebGL Context Lost & Registrasi Service Worker (PWA Offline)
 */
(function () {
    'use strict';

    const STORAGE_KEY = 'ipas_sd_lab_progress_v1';
    const PREF_KEY = 'ipas_sd_lab_prefs_v1';

    // =========================================================================
    // 1. PENYIMPANAN PROGRES & PREFERENSI (localStorage)
    // =========================================================================
    function loadProgress() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        } catch (e) {
            return {};
        }
    }

    function saveProgress(data) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) { /* abaikan jika storage penuh/private mode */ }
    }

    function loadPrefs() {
        try {
            return Object.assign({ sfxEnabled: true, panelEnlarged: false }, JSON.parse(localStorage.getItem(PREF_KEY) || '{}'));
        } catch (e) {
            return { sfxEnabled: true, panelEnlarged: false };
        }
    }

    function savePrefs(prefs) {
        try {
            localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
        } catch (e) { /* abaikan */ }
    }

    let prefs = loadPrefs();
    let activeModuleKey = null;

    // =========================================================================
    // 1.5 DATA INTEGRASI NILAI-NILAI AL-QUR'AN (4 TEMA & 13 MODUL PRAKTIKUM)
    // =========================================================================
    const QURAN_INTEGRATION = {
        tubuh_manusia: {
            seriesTitle: 'Seri 1: Tubuh Manusia',
            themeValue: 'Kesempurnaan Penciptaan Manusia (Ahsani Taqwim) & Rasa Syukur',
            themeSurah: 'QS. At-Tin [95]: 4',
            themeArabic: 'لَقَدْ خَلَقْنَا الْإِنْسَانَ فِي أَحْسَنِ تَقْوِيمٍ',
            themeTranslation: 'Sungguh, Kami benar-benar telah menciptakan manusia dalam bentuk yang sebaik-baiknya.',
            defaultModule: 'rangka',
            modules: {
                rangka: {
                    moduleTitle: '1. Rangka & Sendi',
                    surah: "QS. Al-Mu'minun [23]: 14",
                    arabic: 'فَخَلَقْنَا الْمُضْغَةَ عِظَامًا فَكَسَوْنَا الْعِظَامَ لَحْمًا ۚ فَتَبَارَكَ اللَّهُ أَحْسَنُ الْخَالِقِينَ',
                    latin: "Fa khalaqnal-muḍghata 'iẓāman fa kasaunal-'iẓāma laḥmā, fa tabārakallāhu aḥsanul-khāliqīn.",
                    translation: '...lalu segumpal daging itu Kami jadikan tulang belulang, lalu tulang belulang itu Kami bungkus dengan daging. Maka Mahasuci Allah, Pencipta yang paling baik.',
                    tadabbur: 'Al-Qur\'an menyebutkan pembentukan tulang-belulang (\'iẓāman) sebelum dibungkus otot/daging. Allah menyusun 206 tulang dan 5 jenis sendi gerak secara presisi agar tubuh kita kokoh berdiri sekaligus lentur saat bergerak, belajar, hingga rukuk dan sujud.',
                    character: 'Menjaga postur duduk saat belajar, makan bergizi kaya kalsium, rajin berolahraga, serta menggunakan anggota gerak untuk ibadah dan menolong sesama.'
                },
                pernapasan: {
                    moduleTitle: '2. Sistem Pernapasan',
                    surah: 'QS. An-Nahl [16]: 18',
                    arabic: 'وَإِنْ تَعُدُّوا نِعْمَةَ اللَّهِ لَا تُحْصُوهَا ۗ إِنَّ اللَّهَ لَغَفُورٌ رَحِيمٌ',
                    latin: "Wa in ta'uddū ni'matallāhi lā tuḥṣūhā, innallāha laghafūrur raḥīm.",
                    translation: 'Dan jika kamu menghitung nikmat Allah, niscaya kamu tidak dapat menghitungnya. Sungguh, Allah benar-benar Maha Pengampun, Maha Penyayang.',
                    tadabbur: 'Setiap hari paru-paru, alveolus, dan otot diafragma kita bekerja otomatis sekitar 20.000 kali menghirup oksigen (O₂) gratis ciptaan Allah dan mengembuskan karbon dioksida (CO₂)—bahkan ketika kita sedang tertidur lelap.',
                    character: 'Selalu mengucap syukur Alhamdulillah, menjaga kebersihan udara di sekitar kita, menjauhi asap rokok dan polusi, serta gemar menanam pohon penghasil oksigen.'
                },
                darah: {
                    moduleTitle: '3. Peredaran Darah',
                    surah: 'QS. Adz-Dzariyat [51]: 21',
                    arabic: 'وَفِي أَنْفُسِكُمْ ۚ أَفَلَا تُبْصِرُونَ',
                    latin: 'Wa fī anfusikum, afalā tubṣirūn.',
                    translation: 'Dan (juga terdapat tanda-tanda kebesaran-Nya) pada dirimu sendiri. Maka apakah kamu tidak memperhatikan?',
                    tadabbur: 'Di dalam dada kita, jantung sebesar kepalan tangan berdetak sekitar 100.000 kali sehari tanpa pernah lupa atau lelah memompa darah melewati ribuan kilometer pembuluh arteri, vena, dan kapiler ke seluruh sel tubuh.',
                    character: 'Merawat kesehatan jantung dengan aktif bergerak, menjaga pola makan sehat dan tidak berlebihan, serta menjaga kebersihan hati dari sifat buruk.'
                }
            }
        },
        tumbuhan_siklus_hidup: {
            seriesTitle: 'Seri 2: Tumbuhan & Siklus Hidup',
            themeValue: 'Keajaiban Klorofil, Pertumbuhan Bertahap, & Keseimbangan Ekosistem',
            themeSurah: "QS. Al-An'am [6]: 99",
            themeArabic: 'فَأَخْرَجْنَا مِنْهُ خَضِرًا نُخْرِجُ مِنْهُ حَبًّا مُتَرَاكِبًا',
            themeTranslation: '...maka Kami keluarkan dari tumbuh-tumbuhan itu tanaman yang menghijau, yang darinya Kami keluarkan butir yang bertumpuk-tumpuk.',
            defaultModule: 'tumbuhan',
            modules: {
                tumbuhan: {
                    moduleTitle: '1. Tumbuhan & Fotosintesis',
                    surah: "QS. Al-An'am [6]: 99",
                    arabic: 'وَهُوَ الَّذِي أَنْزَلَ مِنَ السَّمَاءِ مَاءً فَأَخْرَجْنَا بِهِ نَبَاتَ كُلِّ شَيْءٍ فَأَخْرَجْنَا مِنْهُ خَضِرًا نُخْرِجُ مِنْهُ حَبًّا مُتَرَاكِبًا',
                    latin: "Wa huwalladzī anzala minas-samā'i mā'an fa akhrajnā bihī nabāta kulli syai'in fa akhrajnā minhu khaḍiran nukhriju minhu ḥabbam mutarākibā.",
                    translation: 'Dan Dialah yang menurunkan air dari langit, lalu Kami tumbuhkan dengan air itu segala macam tumbuh-tumbuhan, maka Kami keluarkan dari tumbuh-tumbuhan itu tanaman yang menghijau, yang darinya Kami keluarkan butir yang bertumpuk-tumpuk...',
                    tadabbur: 'Kata "khaḍiran" (zat yang menghijau) dalam Al-Qur\'an selaras dengan peran klorofil pada daun! Dengan air yang diserap akar (xilem) dan cahaya matahari, zat hijau daun memasak sari makanan (fotosintesis) untuk menghasilkan buah/biji serta oksigen.',
                    character: 'Rajin menyiram dan merawat tanaman di sekolah maupun rumah, tidak memetik daun/bunga secara sia-sia, serta menghabiskan makanan tanpa mubazir.'
                },
                metamorfosis: {
                    moduleTitle: '2. Metamorfosis Kupu-kupu',
                    surah: "QS. Al-A'la [87]: 2–3",
                    arabic: 'الَّذِي خَلَقَ فَسَوَّىٰ ۝ وَالَّذِي قَدَّرَ فَهَدَىٰ',
                    latin: 'Alladzī khalaqa fasawwā. Walladzī qaddara fahadā.',
                    translation: 'Yang menciptakan, lalu menyempurnakan (ciptaan-Nya), dan Yang menentukan kadar (masing-masing) dan memberi petunjuk.',
                    tadabbur: 'Siapa yang mengajari ulat kecil membuat kepompong (pupa) lalu berubah sempurna menjadi kupu-kupu bersayap simetris? Allah-lah yang menetapkan tahapan hidupnya (qaddara) dan menanamkan petunjuk naluri alami (fahadā) pada setiap makhluk.',
                    character: 'Sabar dan tekun berproses dalam menuntut ilmu seperti ulat di dalam kepompong, hingga tumbuh menjadi pribadi berakhlak indah dan bermanfaat seperti kupu-kupu penyerbuk bunga.'
                },
                piramida: {
                    moduleTitle: '3. Piramida Rantai Makanan',
                    surah: 'QS. Ar-Rahman [55]: 7–8',
                    arabic: 'وَالسَّمَاءَ رَفَعَهَا وَوَضَعَ الْمِيزَانَ ۝ أَلَّا تَطْغَوْا فِي الْمِيزَانِ',
                    latin: "Was-samā'a rafa'ahā wa waḍa'al-mīzān. Allā taṭghau fil-mīzān.",
                    translation: 'Dan langit telah ditinggikan-Nya dan Dia ciptakan keseimbangan, agar kamu jangan merusak keseimbangan itu.',
                    tadabbur: 'Susunan piramida makanan—mulai dari produsen yang melimpah di dasar, konsumen I–III, hingga pengurai—merupakan wujud keseimbangan (al-mīzān) ciptaan Allah. Jika satu tingkatan dirusak manusia, seluruh jaring-jaring kehidupan akan pincang.',
                    character: 'Menjalankan amanah sebagai khalifah penjaga bumi: menyayangi satwa, tidak merusak habitat alam, dan menjaga kebersihan tanah serta lingkungan.'
                }
            }
        },
        bumi_antariksa: {
            seriesTitle: 'Seri 3: Bumi & Antariksa',
            themeValue: 'Keteraturan Garis Edar Langit & Amanah Menjaga Bumi',
            themeSurah: "QS. Ali 'Imran [3]: 190",
            themeArabic: 'إِنَّ فِي خَلْقِ السَّمَاوَاتِ وَالْأَرْضِ وَاخْتِلَافِ اللَّيْلِ وَالنَّهَارِ لَآيَاتٍ لِأُولِي الْأَلْبَابِ',
            themeTranslation: 'Sesungguhnya dalam penciptaan langit dan bumi, dan silih bergantinya malam dan siang terdapat tanda-tanda bagi orang-orang yang berakal.',
            defaultModule: 'tatasurya',
            modules: {
                tatasurya: {
                    moduleTitle: '1. Tata Surya 3D',
                    surah: 'QS. Al-Anbiya [21]: 33',
                    arabic: 'وَهُوَ الَّذِي خَلَقَ اللَّيْلَ وَالنَّهَارَ وَالشَّمْسَ وَالْقَمَرَ ۖ كُلٌّ فِي فَلَكٍ يَسْبَحُونَ',
                    latin: 'Wa huwalladzī khalaqal-laila wan-nahāra wasy-syamsa wal-qamar, kullun fī falakiy yasbaḥūn.',
                    translation: 'Dan Dialah yang telah menciptakan malam dan siang, matahari dan bulan. Masing-masing beredar pada garis edarnya.',
                    tadabbur: 'Kata "falak" berarti garis edar (orbit). Delapan planet, satelit, dan sabuk asteroid bergerak mengelilingi Matahari pada jalurnya masing-masing dengan hukum gravitasi yang sangat teratur tanpa saling bertabrakan.',
                    character: 'Meneladani keteraturan tata surya dengan hidup disiplin, tertib, menghargai waktu ibadah dan belajar, serta gemar mentadabburi ciptaan Allah.'
                },
                gerhana: {
                    moduleTitle: '2. Gerhana Matahari & Bulan',
                    surah: 'QS. Fushshilat [41]: 37',
                    arabic: 'وَمِنْ آيَاتِهِ اللَّيْلُ وَالنَّهَارُ وَالشَّمْسُ وَالْقَمَرُ ۚ لَا تَسْجُدُوا لِلشَّمْسِ وَلَا لِلْقَمَرِ وَاسْجُدُوا لِلَّهِ الَّذِي خَلَقَهُنَّ',
                    latin: 'Wa min āyātihil-lailu wan-nahāru wasy-syamsu wal-qamar, lā tasjudū lisy-syamsi wa lā lil-qamari wasjudū lillāhilladzī khalaqahunna.',
                    translation: 'Dan sebagian dari tanda-tanda kebesaran-Nya ialah malam, siang, matahari, dan bulan. Janganlah bersujud kepada matahari dan jangan (pula) kepada bulan, tetapi bersujudlah kepada Allah yang menciptakannya...',
                    tadabbur: 'Gerhana terjadi secara ilmiah ketika Matahari, Bumi, dan Bulan berada pada satu garis lurus sehingga menghasilkan bayangan umbra dan penumbra—bukan karena mitos atau pertanda kesialan.',
                    character: 'Berpikir rasional-ilmiah dan bebas dari takhayul; saat terjadi gerhana, umat Islam dianjurkan melaksanakan salat gerhana, berzikir, dan mengagumi kebesaran Allah.'
                },
                siklusair: {
                    moduleTitle: '3. Siklus Air (Diorama)',
                    surah: "QS. Al-Mu'minun [23]: 18",
                    arabic: 'وَأَنْزَلْنَا مِنَ السَّمَاءِ مَاءً بِقَدَرٍ فَأَسْكَنَّاهُ فِي الْأَرْضِ ۖ وَإِنَّا عَلَىٰ ذَهَابٍ بِهِ لَقَادِرُونَ',
                    latin: "Wa anzalnā minas-samā'i mā'am biqadarin fa askannāhu fil-arḍ, wa innā 'alā dzahābim bihī laqādirūn.",
                    translation: 'Dan Kami turunkan air dari langit dengan suatu ukuran, lalu Kami jadikan air itu menetap di bumi, dan pasti Kami berkuasa melenyapkannya.',
                    tadabbur: 'Ayat ini menggambarkan presipitasi hujan dengan ukuran yang terukur ("biqadarin") serta proses infiltrasi tersimpannya cadangan air tanah di dalam lapisan bumi ("fa askannāhu fil-arḍ") melalui siklus air yang berkesinambungan.',
                    character: 'Menghemat air bersih dalam aktivitas sehari-hari maupun saat berwudu, menjaga sungai dari sampah plastik, dan merawat pepohonan daerah resapan air.'
                },
                lapisanbumi: {
                    moduleTitle: '4. Lapisan Bumi',
                    surah: "QS. An-Naba' [78]: 6–7",
                    arabic: 'أَلَمْ نَجْعَلِ الْأَرْضَ مِهَادًا ۝ وَالْجِبَالَ أَوْتَادًا',
                    latin: "Alam naj'alil-arḍa mihādā. Wal-jibāla autādā.",
                    translation: 'Bukankah Kami telah menjadikan bumi sebagai hamparan, dan gunung-gunung sebagai pasak?',
                    tadabbur: 'Walaupun mantel dan inti bumi di bawah kita bersuhu ribuan derajat Celsius, Allah menghamparkan kerak bumi yang kokoh dan sejuk untuk dihuni, diperkuat perakaran gunung pada lempeng bumi serta dilindungi atmosfer dan medan magnet inti bumi.',
                    character: 'Berjalan di muka bumi dengan rendah hati (tawaduk), menjaga kelestarian tanah dan hutan pegunungan, serta sigap saling menolong saat menghadapi bencana alam.'
                }
            }
        },
        fisika_dasar_energi: {
            seriesTitle: 'Seri 4: Fisika Dasar & Energi',
            themeValue: 'Ketetapan Ukuran Hukum Alam (Sunnatullah), Energi Cahaya, & Manfaat Besi',
            themeSurah: 'QS. Al-Qamar [54]: 49',
            themeArabic: 'إِنَّا كُلَّ شَيْءٍ خَلَقْنَاهُ بِقَدَرٍ',
            themeTranslation: 'Sungguh, Kami menciptakan segala sesuatu menurut ukuran.',
            defaultModule: 'wujudzat',
            modules: {
                wujudzat: {
                    moduleTitle: '1. Partikel Wujud Zat',
                    surah: 'QS. Al-Qamar [54]: 49',
                    arabic: 'إِنَّا كُلَّ شَيْءٍ خَلَقْنَاهُ بِقَدَرٍ',
                    latin: 'Innā kulla syai\'in khalaqnāhu biqadar.',
                    translation: 'Sungguh, Kami menciptakan segala sesuatu menurut ukuran.',
                    tadabbur: 'Air membeku menjadi es pada 0°C dan mendidih menjadi uap pada 100°C bukan secara kebetulan, melainkan karena Allah menetapkan ukuran (qadar) dan aturan gerak partikel yang pasti sehingga ilmu fisika dapat dipelajari dan dimanfaatkan.',
                    character: 'Bersikap jujur, teliti, dan objektif saat melakukan percobaan sains, serta memanfaatkan perubahan wujud benda untuk hal-hal yang bermanfaat.'
                },
                listrik: {
                    moduleTitle: '2. Rangkaian Listrik',
                    surah: 'QS. An-Nur [24]: 35',
                    arabic: 'اللَّهُ نُورُ السَّمَاوَاتِ وَالْأَرْضِ ۚ مَثَلُ نُورِهِ كَمِشْكَاةٍ فِيهَا مِصْبَاحٌ ۖ الْمِصْبَاحُ فِي زُجَاجَةٍ',
                    latin: 'Allāhu nūrus-samāwāti wal-arḍ, matsalu nūrihī kamisykātin fīhā miṣbāḥ, al-miṣbāḥu fī zujājah.',
                    translation: 'Allah (pemberi) cahaya (kepada) langit dan bumi. Perumpamaan cahaya-Nya adalah seperti sebuah lubang yang tidak tembus, yang di dalamnya ada pelita besar. Pelita itu di dalam tabung kaca...',
                    tadabbur: 'Sebagaimana lampu di dalam kaca menyala terang ketika tersambung utuh dengan sumber energi dalam rangkaian tertutup, ilmu pengetahuan dan energi listrik adalah karunia Allah yang menerangi peradaban manusia.',
                    character: 'Bijak menghemat energi listrik dengan mematikan lampu dan alat elektronik saat selesai digunakan agar tidak mubazir, serta berhati-hati menjaga keselamatan listrik.'
                },
                magnet: {
                    moduleTitle: '3. Sifat Magnet',
                    surah: 'QS. Al-Hadid [57]: 25',
                    arabic: 'وَأَنْزَلْنَا الْحَدِيدَ فِيهِ بَأْسٌ شَدِيدٌ وَمَنَافِعُ لِلنَّاسِ',
                    latin: "Wa anzalnal-ḥadīda fīhi ba'sun syadīduw wa manāfi'u lin-nās.",
                    translation: '...Dan Kami menciptakan (menurunkan) besi yang mempunyai kekuatan hebat dan banyak manfaat bagi manusia...',
                    tadabbur: 'Logam besi diabadikan sebagai nama Surah Al-Hadid! Salah satu manfaat besar besi adalah sifat feromagnetiknya yang ditarik kuat oleh magnet—menjadi dasar pembuatan kompas penunjuk arah (termasuk arah kiblat), dinamo, dan pembangkit listrik.',
                    character: 'Memanfaatkan ilmu dan teknologi untuk kemaslahatan umat, serta menjaga hati agar selalu terarah pada kebaikan layaknya jarum kompas yang menunjuk arah dengan tepat.'
                }
            }
        }
    };

    function getSeriesId() {
        const path = window.location.pathname.toLowerCase();
        if (path.includes('tubuh_manusia')) return 'tubuh_manusia';
        if (path.includes('tumbuhan_siklus_hidup')) return 'tumbuhan_siklus_hidup';
        if (path.includes('bumi_antariksa')) return 'bumi_antariksa';
        if (path.includes('fisika_dasar_energi')) return 'fisika_dasar_energi';
        return 'unknown';
    }

    function recordModuleVisit(moduleKey) {
        if (!moduleKey) return;
        const seriesId = getSeriesId();
        const prog = loadProgress();
        const key = `${seriesId}:${moduleKey}`;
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
        const seriesId = getSeriesId();
        const prog = loadProgress();
        const key = `${seriesId}:${moduleKey}`;
        const prev = prog[key] || { visited: true, bestScore: 0, maxScore: maxScore, stars: 0 };
        const ratio = score / maxScore;
        const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : score > 0 ? 1 : 0;

        prog[key] = {
            visited: true,
            bestScore: Math.max(prev.bestScore || 0, score),
            maxScore: maxScore,
            stars: Math.max(prev.stars || 0, stars),
            lastVisited: Date.now()
        };
        saveProgress(prog);
    }

    // =========================================================================
    // 2. EFEK SUARA TEMATIK & INTERAKTIF (WEB AUDIO API — 100% OFFLINE)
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
        if (endFreq) {
            osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
        }
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(volume || 0.12, now + 0.018);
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
        filter.Q.setValueAtTime(1.4, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(volume || 0.05, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(now);
        src.stop(now + duration + 0.02);
    }

    const SFX = {
        // Umum
        click() { playTone(560, 0.07, 'sine', 0.065, 0, 660); },
        pinOpen() {
            playTone(520, 0.09, 'sine', 0.085, 0, 740);
            playTone(784, 0.11, 'triangle', 0.07, 0.055);
        },
        pinClose() { playTone(540, 0.09, 'sine', 0.055, 0, 340); },
        xray() {
            playTone(360, 0.22, 'sine', 0.075, 0, 920);
            playTone(720, 0.16, 'triangle', 0.045, 0.08, 1180);
        },
        reset() { playTone(420, 0.14, 'sine', 0.06, 0, 620); },

        // Kuis
        correct() {
            playTone(523.25, 0.14, 'triangle', 0.14, 0);
            playTone(659.25, 0.14, 'triangle', 0.14, 0.09);
            playTone(783.99, 0.24, 'triangle', 0.16, 0.18);
        },
        wrong() {
            playTone(260, 0.14, 'sawtooth', 0.07, 0);
            playTone(210, 0.22, 'sawtooth', 0.07, 0.11);
        },
        fanfare() {
            playTone(523.25, 0.12, 'triangle', 0.14, 0);
            playTone(659.25, 0.12, 'triangle', 0.14, 0.1);
            playTone(783.99, 0.14, 'triangle', 0.15, 0.2);
            playTone(1046.5, 0.36, 'triangle', 0.18, 0.32);
        },

        // Tematik per Seri
        heartbeat() {
            // Lub-dub jantung lembut (Seri 1: Peredaran Darah)
            playTone(92, 0.11, 'sine', 0.11, 0, 52);
            playTone(76, 0.13, 'sine', 0.085, 0.16, 44);
        },
        natureChime(ratio) {
            // Nada kalimba alam (Seri 2: Tumbuhan & Siklus Hidup)
            const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
            const idx = Math.min(scale.length - 1, Math.max(0, Math.floor((ratio || 0.5) * scale.length)));
            playTone(scale[idx], 0.16, 'triangle', 0.075, 0);
        },
        spacePulse(ratio) {
            // Resonansi kosmik lembut (Seri 3: Bumi & Antariksa)
            const base = 240 + (ratio || 0.5) * 280;
            playTone(base, 0.24, 'sine', 0.065, 0, base * 1.18);
            playTone(base * 1.5, 0.22, 'triangle', 0.035, 0.04);
        },
        rainDrop() {
            // Tetesan hujan lembut (Seri 3: Siklus Air)
            playTone(980, 0.08, 'sine', 0.05, 0, 560);
        },
        rainShower() {
            // Gemericik hujan realistis + rintik air saat klik Presipitasi / Hujan
            playNoiseBurst(1.15, 2200, 0.075, 0);
            playNoiseBurst(0.95, 1100, 0.045, 0.12);
            const drops = [0.06, 0.2, 0.34, 0.52, 0.68, 0.84, 0.98];
            drops.forEach((d, idx) => {
                playTone(1100 - (idx % 3) * 180, 0.07, 'sine', 0.05, d, 580);
            });
        },
        waterBubble() {
            // Gelembung air / infiltrasi / fotosintesis O2
            playTone(380, 0.11, 'sine', 0.08, 0, 760);
            playTone(480, 0.11, 'sine', 0.075, 0.11, 920);
            playTone(620, 0.12, 'sine', 0.065, 0.22, 1120);
        },
        steamWind() {
            // Desis uap hangat / evaporasi / angin napas
            playNoiseBurst(0.72, 1450, 0.055, 0);
            playTone(420, 0.45, 'sine', 0.035, 0.05, 680);
        },
        breathSound() {
            // Hembusan tarikan napas lembut (Seri 1: Pernapasan)
            playNoiseBurst(0.65, 680, 0.06, 0);
            playNoiseBurst(0.55, 480, 0.045, 0.48);
        },
        boneClick() {
            // Klik tulang / engsel sendi renyah (Seri 1: Rangka & Sendi)
            playTone(320, 0.06, 'triangle', 0.09, 0, 180);
            playTone(640, 0.05, 'sine', 0.06, 0.045, 420);
        },
        magmaRumble() {
            // Gemuruh magma dalam bumi (Seri 3: Lapisan Bumi)
            playTone(78, 0.55, 'sawtooth', 0.055, 0, 52);
            playNoiseBurst(0.55, 220, 0.07, 0);
        },
        flutterWings() {
            // Kepakan sayap kupu-kupu lembut + kilau alam (Seri 2: Metamorfosis)
            playNoiseBurst(0.14, 1200, 0.04, 0);
            playNoiseBurst(0.14, 1350, 0.04, 0.16);
            playTone(784, 0.18, 'triangle', 0.06, 0.08, 1046);
            playTone(1046, 0.22, 'sine', 0.05, 0.22, 1318);
        },
        electricSwitch() {
            // Klik saklar mekanik & listrik (Seri 4: Rangkaian Listrik)
            playTone(900, 0.04, 'square', 0.05, 0, 320);
            playTone(440, 0.07, 'triangle', 0.06, 0.035, 620);
        },
        electricBuzz() {
            // Dengung halus arus listrik + klik saklar
            playTone(920, 0.04, 'square', 0.045, 0, 340);
            playTone(180, 0.24, 'sawtooth', 0.035, 0.05, 220);
            playTone(540, 0.16, 'sine', 0.05, 0.08, 720);
        },
        magnetSnap() {
            // Resonansi tarik/tolak magnet (Seri 4: Sifat Magnet)
            playTone(190, 0.16, 'triangle', 0.09, 0, 340);
            playTone(380, 0.14, 'sine', 0.06, 0.06, 260);
        },
        tempPreset(kind) {
            // Suara Es (kristal), Air (tetesan), Uap (desis lembut)
            if (kind === 'es') {
                playTone(1174.66, 0.16, 'sine', 0.08, 0);
                playTone(1567.98, 0.22, 'sine', 0.07, 0.07);
            } else if (kind === 'air') {
                playTone(460, 0.12, 'sine', 0.09, 0, 780);
                playTone(620, 0.1, 'sine', 0.07, 0.09, 920);
            } else {
                playNoiseBurst(0.38, 1600, 0.06, 0);
                playTone(520, 0.22, 'sine', 0.04, 0, 760);
            }
        },
        tadabburChime() {
            // Harmoni tenang saat membuka panel Tadabbur Al-Qur'an
            playTone(523.25, 0.20, 'sine', 0.075, 0);
            playTone(659.25, 0.22, 'sine', 0.065, 0.08);
            playTone(783.99, 0.30, 'triangle', 0.06, 0.16);
        }
    };

    function playPinConceptSfx(titleText) {
        const t = (titleText || '').toLowerCase();
        // Seri 3: Siklus Air, Lapisan Bumi, Antariksa
        if (t.includes('presipitasi') || t.includes('hujan')) return SFX.rainShower();
        if (t.includes('infiltrasi') || t.includes('air tanah')) return SFX.waterBubble();
        if (t.includes('evaporasi') || t.includes('transpirasi') || t.includes('kondensasi') || t.includes('uap') || t.includes('gas')) return SFX.steamWind();
        if (t.includes('mantel') || t.includes('inti') || t.includes('kerak') || t.includes('magma')) return SFX.magmaRumble();
        if (t.includes('matahari') || t.includes('planet') || t.includes('bumi') || t.includes('bulan') || t.includes('gerhana') || t.includes('umbra') || t.includes('penumbra') || t.includes('asteroid') || t.includes('saturnus') || t.includes('atmosfer')) return SFX.spacePulse(0.65);

        // Seri 1: Tubuh Manusia
        if (t.includes('jantung') || t.includes('arteri') || t.includes('vena') || t.includes('sirkulasi') || t.includes('kapiler') || t.includes('darah')) {
            SFX.heartbeat();
            setTimeout(() => SFX.heartbeat(), 520);
            return;
        }
        if (t.includes('paru') || t.includes('hidung') || t.includes('trakea') || t.includes('bronkus') || t.includes('diafragma') || t.includes('alveolus')) return SFX.breathSound();
        if (t.includes('laring') || t.includes('suara')) {
            playTone(392, 0.22, 'triangle', 0.08, 0, 440);
            playTone(523, 0.26, 'sine', 0.07, 0.14, 587);
            return;
        }
        if (t.includes('sendi') || t.includes('tulang') || t.includes('tengkorak') || t.includes('rusuk') || t.includes('panggul') || t.includes('lutut')) return SFX.boneClick();

        // Seri 2: Tumbuhan & Siklus Hidup
        if (t.includes('kupu') || t.includes('imago') || t.includes('metamorfosis')) return SFX.flutterWings();
        if (t.includes('fotosintesis') || t.includes('oksigen') || t.includes('akar') || t.includes('batang') || t.includes('daun') || t.includes('bunga')) {
            SFX.waterBubble();
            return;
        }
        if (t.includes('produsen') || t.includes('konsumen') || t.includes('pengurai') || t.includes('piramida')) return SFX.natureChime(0.75);

        // Seri 4: Fisika Dasar & Energi
        if (t.includes('padat') || t.includes('es')) return SFX.tempPreset('es');
        if (t.includes('cair') || t.includes('air')) return SFX.tempPreset('air');
        if (t.includes('listrik') || t.includes('baterai') || t.includes('saklar') || t.includes('lampu') || t.includes('kabel') || t.includes('arus')) return SFX.electricBuzz();
        if (t.includes('magnet') || t.includes('kutub')) return SFX.magnetSnap();

        SFX.pinOpen();
    }

    function setupThematicSoundHooks() {
        const series = getSeriesId();

        // 1. Klik Pin 3D & tombol interaktif umum
        document.addEventListener('click', (e) => {
            const target = e.target.closest('button, .pin-marker');
            if (!target) return;

            if (target.classList.contains('pin-marker')) {
                // Tunggu 30ms agar #info-title sudah terisi oleh handler pin, lalu putar efek suara sesuai konsep
                setTimeout(() => {
                    const titleEl = document.getElementById('info-title');
                    const infoCard = document.getElementById('info-card');
                    if (titleEl && infoCard && !infoCard.classList.contains('opacity-0')) {
                        playPinConceptSfx(titleEl.textContent);
                    } else {
                        SFX.pinOpen();
                    }
                }, 30);
                return;
            }
            const id = (target.id || '').toLowerCase();
            const txt = (target.textContent || '').toLowerCase();

            if (id.includes('xray') || txt.includes('x-ray') || txt.includes('bedah')) {
                SFX.xray();
            } else if (txt.includes('reset')) {
                SFX.reset();
            } else if (series === 'fisika_dasar_energi') {
                if (txt.includes('es (')) SFX.tempPreset('es');
                else if (txt.includes('air (')) SFX.tempPreset('air');
                else if (txt.includes('uap (')) SFX.tempPreset('uap');
                else if (txt.includes('saklar') || txt.includes('lampu') || txt.includes('seri') || txt.includes('paralel')) SFX.electricSwitch();
                else if (txt.includes('kutub') || txt.includes('paku') || txt.includes('pensil') || txt.includes('serbuk') || txt.includes('magnet')) SFX.magnetSnap();
                else SFX.click();
            } else if (series === 'bumi_antariksa') {
                if (txt.includes('gerhana')) SFX.spacePulse(0.75);
                else SFX.click();
            } else if (series === 'tumbuhan_siklus_hidup') {
                SFX.natureChime(0.6);
            } else {
                SFX.click();
            }
        }, true);

        // 2. Slider interaktif (dengan throttle agar halus dan tidak bising)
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

            if (series === 'tumbuhan_siklus_hidup') {
                SFX.natureChime(ratio);
            } else if (series === 'bumi_antariksa') {
                if ((el.id || '').toLowerCase().includes('rain') || (el.id || '').toLowerCase().includes('hujan')) {
                    SFX.rainDrop();
                } else {
                    SFX.spacePulse(ratio);
                }
            } else if (series === 'fisika_dasar_energi') {
                playTone(260 + ratio * 520, 0.07, 'sine', 0.045, 0);
            } else {
                playTone(340 + ratio * 300, 0.06, 'sine', 0.045, 0);
            }
        }, true);

        // 3. Detak Jantung lub-dub lembut otomatis saat di Seri 1 Modul Peredaran Darah
        if (series === 'tubuh_manusia') {
            let nextBeatAt = 0;
            setInterval(() => {
                if (!prefs.sfxEnabled) return;
                const curMod = activeModuleKey || window.currentModuleKey;
                if (curMod !== 'darah') return;
                if (typeof window.isPlaying !== 'undefined' && !window.isPlaying) return;
                if (!audioCtx || audioCtx.state !== 'running') return; // hanya bunyi setelah ada interaksi user

                const now = performance.now();
                const mult = (typeof window.heartSpeedMultiplier === 'number') ? window.heartSpeedMultiplier : 1.0;
                const intervalMs = Math.round(840 / mult);
                if (now >= nextBeatAt) {
                    SFX.heartbeat();
                    nextBeatAt = now + intervalMs;
                }
            }, 120);
        }
    }

    function launchConfetti() {
        const colors = ['#38bdf8', '#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#a855f7'];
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

    // =========================================================================
    // 3. INJEKSI UI TAMBAHAN (BERANDA, TADABBUR AL-QUR'AN, SFX, PINTASAN GURU)
    // =========================================================================
    function getCurrentQuranSeries() {
        return QURAN_INTEGRATION[getSeriesId()] || null;
    }

    function getActiveModuleKey() {
        if (activeModuleKey) return activeModuleKey;
        const activeTab = document.querySelector('.module-tab.text-white, .module-tab[class*="bg-gradient"], .module-tab[class*="bg-indigo"], .module-tab[class*="bg-emerald"], .module-tab[class*="bg-sky"], .module-tab[class*="bg-blue"]');
        if (activeTab && activeTab.id && activeTab.id.startsWith('tab-')) {
            return activeTab.id.replace('tab-', '');
        }
        const seriesData = getCurrentQuranSeries();
        return seriesData ? seriesData.defaultModule : null;
    }

    function renderQuranPanelContent(modKeyOverride) {
        const panel = document.getElementById('lab-quran-panel');
        const seriesData = getCurrentQuranSeries();
        if (!panel || !seriesData) return;

        const modKey = modKeyOverride && seriesData.modules[modKeyOverride]
            ? modKeyOverride
            : (getActiveModuleKey() || seriesData.defaultModule);
        const modData = seriesData.modules[modKey] || seriesData.modules[seriesData.defaultModule];
        if (!modData) return;

        const moduleChips = Object.keys(seriesData.modules).map((k) => {
            const m = seriesData.modules[k];
            const isActive = k === modKey;
            return `
                <button type="button" data-quran-mod="${k}"
                    class="quran-mod-chip shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-extrabold transition-all ${
                        isActive
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
                    }">
                    ${m.moduleTitle}
                </button>
            `;
        }).join('');

        const subEl = document.getElementById('quran-series-subtitle');
        const surahEl = document.getElementById('quran-surah-badge');
        const modTitleEl = document.getElementById('quran-module-title');
        const chipsWrap = document.getElementById('quran-module-chips');
        const arabicEl = document.getElementById('quran-arabic-text');
        const latinEl = document.getElementById('quran-latin-text');
        const transEl = document.getElementById('quran-translation-text');
        const tadabburEl = document.getElementById('quran-tadabbur-text');
        const charEl = document.getElementById('quran-character-text');

        if (subEl) subEl.textContent = seriesData.seriesTitle;
        if (surahEl) surahEl.textContent = modData.surah;
        if (modTitleEl) modTitleEl.textContent = modData.moduleTitle;
        if (chipsWrap) {
            chipsWrap.innerHTML = moduleChips;
            chipsWrap.querySelectorAll('.quran-mod-chip').forEach((chip) => {
                chip.addEventListener('click', () => {
                    const targetKey = chip.getAttribute('data-quran-mod');
                    if (typeof window.switchModule === 'function') {
                        window.switchModule(targetKey);
                    } else {
                        activeModuleKey = targetKey;
                        renderQuranPanelContent(targetKey);
                    }
                });
            });
        }
        if (arabicEl) arabicEl.textContent = modData.arabic;
        if (latinEl) latinEl.textContent = modData.latin;
        if (transEl) transEl.textContent = `"${modData.translation}"`;
        if (tadabburEl) tadabburEl.textContent = modData.tadabbur;
        if (charEl) charEl.textContent = modData.character;
    }

    function syncQuranButtonState(isOpen) {
        ['lab-quran-btn-desktop', 'lab-quran-btn-mobile'].forEach((id) => {
            const btn = document.getElementById(id);
            if (btn) btn.classList.toggle('active', !!isOpen);
        });
    }

    function toggleQuranPanel(forceState) {
        const panel = document.getElementById('lab-quran-panel');
        if (!panel) return;
        const currentlyHidden = panel.classList.contains('lab-quran-hidden');
        const shouldOpen = typeof forceState === 'boolean' ? forceState : currentlyHidden;

        if (shouldOpen) {
            // Jika Mode Kuis sedang aktif, matikan Mode Kuis terlebih dahulu agar tidak tersembunyi
            if (document.body.classList.contains('lab-quiz-active') && typeof window.toggleQuizMode === 'function') {
                window.toggleQuizMode();
            }
            // Di layar ponsel sempit, tutup Info Card agar tidak saling menumpuk
            if (window.innerWidth < 640 && typeof window.closeInfoCard === 'function') {
                window.closeInfoCard();
            }
            renderQuranPanelContent();
            syncFloatingOffsets();
            panel.classList.remove('lab-quran-hidden');
            syncQuranButtonState(true);
            SFX.tadabburChime();
        } else {
            panel.classList.add('lab-quran-hidden');
            syncQuranButtonState(false);
            SFX.pinClose();
        }
    }

    function injectSharedUI() {
        const header = document.querySelector('header');
        const hasQuranData = !!getCurrentQuranSeries();

        if (header) {
            // Cari wadah brand di sisi kiri header
            const brandCard = header.querySelector('.soft-card, .nature-card, .adaptive-card, .studio-card');
            if (brandCard && !document.getElementById('lab-home-btn')) {
                const homeLink = document.createElement('a');
                homeLink.id = 'lab-home-btn';
                homeLink.href = 'index.html';
                homeLink.title = 'Kembali ke Portal Utama Lab Virtual';
                homeLink.className = 'inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-900/10 hover:bg-indigo-500 hover:text-white transition-all shrink-0 mr-1';
                homeLink.innerHTML = `
                    <svg class="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                `;
                brandCard.insertBefore(homeLink, brandCard.firstChild);
            }

            // Tombol Tadabbur Al-Qur'an di sisi kanan mobile/tablet
            const mobileActions = header.querySelector('.lg\\:hidden, .xl\\:hidden');
            if (mobileActions && hasQuranData && !document.getElementById('lab-quran-btn-mobile')) {
                const quranMobBtn = document.createElement('button');
                quranMobBtn.id = 'lab-quran-btn-mobile';
                quranMobBtn.type = 'button';
                quranMobBtn.title = 'Integrasi Nilai Al-Qur\'an & Tadabbur Sains (Tombol Q)';
                quranMobBtn.className = 'lab-quran-btn active:scale-95 transition-all rounded-2xl px-3 py-2.5 text-xs font-extrabold flex items-center gap-1.5';
                quranMobBtn.innerHTML = '<span>📖</span><span>Ayat</span>';
                quranMobBtn.onclick = () => toggleQuranPanel();
                mobileActions.insertBefore(quranMobBtn, mobileActions.firstChild);
            }

            // Tambahkan tombol Tadabbur Al-Qur'an, SFX Mute & Panduan Pintasan di kanan desktop (mendukung lg:flex maupun xl:flex)
            const desktopActions = header.querySelector('.hidden.lg\\:flex, .hidden.xl\\:flex');
            if (desktopActions && !document.getElementById('lab-sfx-btn')) {
                const sfxBtn = document.createElement('button');
                sfxBtn.id = 'lab-sfx-btn';
                sfxBtn.type = 'button';
                sfxBtn.title = 'Aktifkan/Matikan Efek Suara (Tombol M)';
                sfxBtn.className = 'soft-pill nature-pill studio-pill adaptive-card hover:brightness-105 active:scale-95 transition-all rounded-2xl p-2.5 flex items-center justify-center';
                sfxBtn.onclick = toggleSfx;
                desktopActions.insertBefore(sfxBtn, desktopActions.firstChild);

                const helpBtn = document.createElement('button');
                helpBtn.id = 'lab-help-btn';
                helpBtn.type = 'button';
                helpBtn.title = 'Pintasan Keyboard Guru (Tombol ?)';
                helpBtn.className = 'soft-pill nature-pill studio-pill adaptive-card hover:brightness-105 active:scale-95 transition-all rounded-2xl px-3 py-2.5 text-xs font-extrabold flex items-center justify-center';
                helpBtn.textContent = '?';
                helpBtn.onclick = toggleHelpModal;
                desktopActions.insertBefore(helpBtn, sfxBtn);

                if (hasQuranData) {
                    const quranDeskBtn = document.createElement('button');
                    quranDeskBtn.id = 'lab-quran-btn-desktop';
                    quranDeskBtn.type = 'button';
                    quranDeskBtn.title = 'Integrasi Nilai Al-Qur\'an & Tadabbur Sains (Tombol Q)';
                    quranDeskBtn.className = 'lab-quran-btn hover:brightness-105 active:scale-95 transition-all rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-extrabold flex items-center gap-1.5';
                    quranDeskBtn.innerHTML = '<span>📖</span><span>Tadabbur Al-Qur\'an</span>';
                    quranDeskBtn.onclick = () => toggleQuranPanel();
                    desktopActions.insertBefore(quranDeskBtn, helpBtn);
                }

                renderSfxButton();
            }
        }

        // Panel Mengambang Integrasi Nilai-Nilai Al-Qur'an (Sisi Kiri Desktop, Responsif di Mobile)
        if (hasQuranData && !document.getElementById('lab-quran-panel')) {
            const qPanel = document.createElement('section');
            qPanel.id = 'lab-quran-panel';
            qPanel.setAttribute('aria-label', 'Integrasi Nilai-Nilai Al-Qur\'an');
            qPanel.className = 'lab-quran-hidden fixed left-3 right-3 sm:left-5 sm:right-auto sm:w-[25.5rem] md:w-[27rem] rounded-3xl p-4 sm:p-5 transition-all duration-300';
            qPanel.innerHTML = `
                <div class="flex items-start justify-between gap-2.5 mb-3">
                    <div class="flex items-center gap-2.5 min-w-0">
                        <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center text-lg shadow-md shadow-emerald-500/25 shrink-0">
                            📖
                        </div>
                        <div class="min-w-0">
                            <span id="quran-series-subtitle" class="block text-[10.5px] font-extrabold uppercase tracking-wider text-emerald-700 truncate">Integrasi Al-Qur'an</span>
                            <h2 class="text-sm sm:text-base font-extrabold text-slate-900 leading-tight">Tadabbur Sains &amp; Ayat Kauniyah</h2>
                        </div>
                    </div>
                    <button type="button" id="lab-quran-close" title="Tutup Panel Tadabbur (Esc)"
                        class="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 font-bold transition-colors shrink-0">
                        ✕
                    </button>
                </div>

                <!-- Pilihan Cepat Modul dalam Tema Ini -->
                <div id="quran-module-chips" class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-2.5 border-b border-emerald-100"></div>

                <!-- Kartu Ayat Al-Qur'an -->
                <div class="rounded-2xl bg-gradient-to-br from-emerald-50/95 via-teal-50/80 to-amber-50/60 border border-emerald-200/70 p-3.5 sm:p-4 mb-3">
                    <div class="flex items-center justify-between gap-2 mb-2">
                        <span id="quran-module-title" class="text-[11px] font-bold text-slate-600 truncate">Modul Aktif</span>
                        <span id="quran-surah-badge" class="shrink-0 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold shadow-sm">QS.</span>
                    </div>
                    <p id="quran-arabic-text" dir="rtl" lang="ar" class="font-quran-arabic text-right text-xl sm:text-2xl font-bold text-slate-900 py-1.5 select-text"></p>
                    <p id="quran-latin-text" class="text-[11.5px] italic font-medium text-emerald-800/90 leading-relaxed mt-1.5"></p>
                    <p id="quran-translation-text" class="text-xs sm:text-[13px] font-semibold text-slate-800 leading-relaxed mt-2 pt-2 border-t border-emerald-200/60"></p>
                </div>

                <!-- Kaitan Sains IPAS & Sikap Karakter Anak -->
                <div class="space-y-2.5 text-xs sm:text-sm">
                    <div class="rounded-2xl bg-sky-50/90 border border-sky-100 p-3">
                        <h3 class="text-[11px] font-extrabold uppercase tracking-wider text-sky-700 mb-1">🔬 Tadabbur Sains IPAS</h3>
                        <p id="quran-tadabbur-text" class="text-slate-700 text-xs sm:text-[13px] leading-relaxed font-medium"></p>
                    </div>
                    <div class="rounded-2xl bg-amber-50/90 border border-amber-100 p-3">
                        <h3 class="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 mb-1">🌱 Sikap Anak Berakhlak</h3>
                        <p id="quran-character-text" class="text-slate-700 text-xs sm:text-[13px] leading-relaxed font-medium"></p>
                    </div>
                </div>

                <!-- Baris Bawah: Pintasan & Perbesar Teks Proyektor -->
                <div class="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between gap-2">
                    <span class="text-[11px] font-semibold text-slate-400">Pintasan: tombol <kbd class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">Q</kbd></span>
                    <button id="lab-zoom-quran-btn" type="button" title="Perbesar / perkecil tampilan untuk proyektor kelas"
                        class="lab-zoom-toggle inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 text-xs font-bold transition-all active:scale-95">
                        <span>🔍</span>
                        <span class="lab-zoom-label">Perbesar Teks</span>
                    </button>
                </div>
            `;
            document.body.appendChild(qPanel);
            document.getElementById('lab-quran-close').addEventListener('click', () => toggleQuranPanel(false));
            document.getElementById('lab-zoom-quran-btn').addEventListener('click', togglePanelZoom);
            renderQuranPanelContent();
        }

        // Tombol Tadabbur & Perbesar / Normal untuk Info Card (ramah proyektor kelas)
        const infoCard = document.getElementById('info-card');
        if (infoCard && !document.getElementById('lab-zoom-info-btn')) {
            const bar = document.createElement('div');
            bar.className = 'mt-3 pt-2.5 border-t border-slate-200/40 flex flex-wrap items-center justify-between gap-2';
            bar.innerHTML = `
                ${hasQuranData ? `
                <button id="lab-open-quran-from-info" type="button" title="Lihat ayat Al-Qur'an & hikmah modul ini"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 text-xs font-extrabold transition-all active:scale-95">
                    <span>📖</span>
                    <span>Ayat Al-Qur'an</span>
                </button>
                ` : '<span></span>'}
                <button id="lab-zoom-info-btn" type="button" title="Perbesar / perkecil kotak penjelasan"
                    class="lab-zoom-toggle inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-600 text-xs font-bold transition-all active:scale-95">
                    <span>🔍</span>
                    <span class="lab-zoom-label">Perbesar Teks</span>
                </button>
            `;
            infoCard.appendChild(bar);
            document.getElementById('lab-zoom-info-btn').addEventListener('click', togglePanelZoom);
            const openQuranBtn = document.getElementById('lab-open-quran-from-info');
            if (openQuranBtn) {
                openQuranBtn.addEventListener('click', () => {
                    if (window.innerWidth < 640 && typeof window.closeInfoCard === 'function') {
                        window.closeInfoCard();
                    }
                    toggleQuranPanel(true);
                });
            }
        }

        const quizPanel = document.getElementById('quiz-panel');
        if (quizPanel && !document.getElementById('lab-zoom-quiz-btn')) {
            const qTop = quizPanel.firstElementChild;
            if (qTop) {
                const zoomQuizBtn = document.createElement('button');
                zoomQuizBtn.id = 'lab-zoom-quiz-btn';
                zoomQuizBtn.type = 'button';
                zoomQuizBtn.title = 'Perbesar / perkecil kotak kuis';
                zoomQuizBtn.className = 'lab-zoom-toggle inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-600 text-[11px] font-bold transition-all active:scale-95 shrink-0';
                zoomQuizBtn.innerHTML = '<span>🔍</span><span class="lab-zoom-label">Perbesar</span>';
                zoomQuizBtn.addEventListener('click', togglePanelZoom);
                qTop.appendChild(zoomQuizBtn);
            }
        }
        applyPanelZoom();

        // Modal Pintasan Keyboard Guru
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
                        <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="font-semibold text-slate-600">Pindah Modul</span><kbd class="px-2 py-0.5 rounded bg-slate-100 font-bold">1 – 4</kbd></div>
                        <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="font-semibold text-slate-600">Tadabbur Al-Qur'an</span><kbd class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Q</kbd></div>
                        <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="font-semibold text-slate-600">Layar Penuh (Proyektor)</span><kbd class="px-2 py-0.5 rounded bg-slate-100 font-bold">F</kbd></div>
                        <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="font-semibold text-slate-600">Reset Posisi Kamera</span><kbd class="px-2 py-0.5 rounded bg-slate-100 font-bold">R</kbd></div>
                        <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="font-semibold text-slate-600">Aktifkan / Tutup Kuis</span><kbd class="px-2 py-0.5 rounded bg-slate-100 font-bold">K</kbd></div>
                        <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="font-semibold text-slate-600">Aktifkan / Matikan SFX</span><kbd class="px-2 py-0.5 rounded bg-slate-100 font-bold">M</kbd></div>
                        <div class="flex justify-between py-1.5"><span class="font-semibold text-slate-600">Tutup Kartu / Modal</span><kbd class="px-2 py-0.5 rounded bg-slate-100 font-bold">Esc</kbd></div>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            modal.addEventListener('click', (e) => {
                if (e.target === modal) toggleHelpModal(false);
            });
            document.getElementById('lab-help-close').addEventListener('click', () => toggleHelpModal(false));
        }
    }

    function renderSfxButton() {
        const btn = document.getElementById('lab-sfx-btn');
        if (!btn) return;
        btn.innerHTML = prefs.sfxEnabled
            ? '<span class="text-sm" aria-label="Suara Aktif">🔔</span>'
            : '<span class="text-sm opacity-50" aria-label="Suara Mati">🔕</span>';
    }

    function toggleSfx() {
        prefs.sfxEnabled = !prefs.sfxEnabled;
        savePrefs(prefs);
        renderSfxButton();
        if (prefs.sfxEnabled) SFX.click();
        if (typeof window.showToast === 'function') {
            window.showToast(prefs.sfxEnabled ? 'Efek suara diaktifkan' : 'Efek suara dimatikan');
        }
    }

    function applyPanelZoom() {
        const big = !!prefs.panelEnlarged;
        const infoCard = document.getElementById('info-card');
        const quizPanel = document.getElementById('quiz-panel');
        const quranPanel = document.getElementById('lab-quran-panel');
        if (infoCard) infoCard.classList.toggle('lab-panel-enlarged', big);
        if (quizPanel) quizPanel.classList.toggle('lab-panel-enlarged', big);
        if (quranPanel) quranPanel.classList.toggle('lab-panel-enlarged', big);
        document.querySelectorAll('.lab-zoom-toggle').forEach(btn => {
            const label = btn.querySelector('.lab-zoom-label');
            if (label) {
                const fullTextBtn = btn.id === 'lab-zoom-info-btn' || btn.id === 'lab-zoom-quran-btn';
                label.textContent = big ? 'Ukuran Normal' : (fullTextBtn ? 'Perbesar Teks' : 'Perbesar');
            }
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

    // =========================================================================
    // 5. HOOK FUNGSI MODUL & KUIS UNTUK SFX, PROGRES, TADABBUR, & DEEP-LINK
    // =========================================================================
    function hookModuleLifecycle() {
        const seriesData = getCurrentQuranSeries();
        if (seriesData && !activeModuleKey) {
            activeModuleKey = seriesData.defaultModule;
        }

        // Wrap switchModule agar mencatat kunjungan, sinkronkan panel Al-Qur'an, & memutar efek klik lembut
        if (typeof window.switchModule === 'function') {
            const origSwitch = window.switchModule;
            window.switchModule = function (key) {
                SFX.click();
                activeModuleKey = key;
                const res = origSwitch.apply(this, arguments);
                recordModuleVisit(key);
                renderQuranPanelContent(key);
                // Perbarui URL query tanpa reload agar guru bisa copy link modul langsung
                try {
                    const url = new URL(window.location.href);
                    url.searchParams.set('modul', key);
                    window.history.replaceState({}, '', url.toString());
                } catch (e) { /* abaikan di file:// */ }
                return res;
            };
        }

        // Pantau perubahan umpan balik kuis untuk memutar SFX & simpan skor
        const quizFeedback = document.getElementById('quiz-feedback');
        if (quizFeedback && 'MutationObserver' in window) {
            const observer = new MutationObserver(() => {
                if (quizFeedback.classList.contains('hidden')) return;
                const txt = (quizFeedback.textContent || '').toLowerCase();
                const cls = quizFeedback.className || '';
                const progressTxt = document.getElementById('quiz-progress')?.textContent || '';

                if (progressTxt.toLowerCase().includes('selesai')) {
                    SFX.fanfare();
                    launchConfetti();
                    // Ekstrak skor akhir dari pertanyaan kuis
                    const qTxt = document.getElementById('quiz-question')?.textContent || '';
                    const m = qTxt.match(/(\d+)\s*dari\s*(\d+)/i);
                    const modKeyForScore = activeModuleKey || window.currentModuleKey;
                    if (m && modKeyForScore) {
                        recordQuizScore(modKeyForScore, parseInt(m[1], 10), parseInt(m[2], 10));
                    }
                } else if (cls.includes('emerald') || txt.includes('benar') || txt.includes('hebat') || txt.includes('tepat sekali')) {
                    SFX.correct();
                } else if (cls.includes('rose') || cls.includes('red') || txt.includes('hampir') || txt.includes('coba')) {
                    SFX.wrong();
                }
            });
            observer.observe(quizFeedback, { attributes: true, childList: true, subtree: true });
        }

        // Deep-link ?modul=<key> & ?quran=1 saat halaman selesai dimuat
        const params = new URLSearchParams(window.location.search);
        const targetMod = params.get('modul');
        const openQuranOnLoad = params.get('quran') === '1';

        if (targetMod && typeof window.switchModule === 'function') {
            setTimeout(() => {
                window.switchModule(targetMod);
                if (openQuranOnLoad) toggleQuranPanel(true);
            }, 120);
        } else {
            // Catat modul default
            setTimeout(() => {
                const activeTab = document.querySelector('.module-tab.text-white');
                if (activeTab && activeTab.id && activeTab.id.startsWith('tab-')) {
                    activeModuleKey = activeTab.id.replace('tab-', '');
                    recordModuleVisit(activeModuleKey);
                    renderQuranPanelContent(activeModuleKey);
                }
                if (openQuranOnLoad) toggleQuranPanel(true);
            }, 220);
        }
    }

    // =========================================================================
    // 5.5 PENJAGA TATA LETAK ANTI-TUMPUK (HEADER vs PANEL KUIS, QUR'AN, & BADGE)
    // =========================================================================
    function syncFloatingOffsets() {
        const header = document.querySelector('header');
        if (!header) return;
        const headerBottom = Math.ceil(header.getBoundingClientRect().bottom);
        const safeTop = headerBottom + 12;

        const quizPanel = document.getElementById('quiz-panel');
        if (quizPanel) {
            quizPanel.style.top = `${safeTop}px`;
        }

        const quranPanel = document.getElementById('lab-quran-panel');
        if (quranPanel) {
            quranPanel.style.top = `${safeTop}px`;
        }

        const eclipseBadge = document.getElementById('eclipse-status-badge');
        if (eclipseBadge) {
            eclipseBadge.style.top = `${safeTop}px`;
        }

        const liveBadge = document.getElementById('live-status-badge');
        if (liveBadge) {
            liveBadge.style.top = `${safeTop}px`;
            const phaseBadge = document.getElementById('phase-change-badge');
            if (phaseBadge) {
                const liveH = liveBadge.offsetHeight || 42;
                phaseBadge.style.top = `${safeTop + liveH + 8}px`;
            }
        }
    }

    function setupQuizLayoutGuard() {
        const quizPanel = document.getElementById('quiz-panel');
        const syncQuizClass = () => {
            if (!quizPanel) return;
            const isOpen = !quizPanel.classList.contains('opacity-0') && !quizPanel.classList.contains('pointer-events-none');
            document.body.classList.toggle('lab-quiz-active', isOpen);
            syncFloatingOffsets();
        };

        if (quizPanel && 'MutationObserver' in window) {
            const obs = new MutationObserver(syncQuizClass);
            obs.observe(quizPanel, { attributes: true, attributeFilter: ['class'] });
        }

        window.addEventListener('resize', syncFloatingOffsets);
        syncQuizClass();
        setTimeout(syncFloatingOffsets, 250);
    }

    // =========================================================================
    // 6. PINTASAN KEYBOARD PRESENTASI GURU
    // =========================================================================
    function setupKeyboardShortcuts() {
        window.addEventListener('keydown', (e) => {
            const tag = (e.target && e.target.tagName) || '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

            if (e.key === 'Escape') {
                toggleHelpModal(false);
                const qPanel = document.getElementById('lab-quran-panel');
                if (qPanel && !qPanel.classList.contains('lab-quran-hidden')) {
                    toggleQuranPanel(false);
                }
                if (typeof window.closeInfoCard === 'function') window.closeInfoCard();
                return;
            }
            if (e.code === 'Space') {
                e.preventDefault();
                if (typeof window.toggleAnimation === 'function') window.toggleAnimation();
                return;
            }
            const lower = e.key.toLowerCase();
            if (lower === 'f' && typeof window.toggleFullscreen === 'function') {
                e.preventDefault();
                window.toggleFullscreen();
            } else if (lower === 'r' && typeof window.resetCameraView === 'function') {
                e.preventDefault();
                window.resetCameraView();
            } else if (lower === 'k' && typeof window.toggleQuizMode === 'function') {
                e.preventDefault();
                window.toggleQuizMode();
            } else if (lower === 'q') {
                e.preventDefault();
                toggleQuranPanel();
            } else if (lower === 'm') {
                e.preventDefault();
                toggleSfx();
            } else if (e.key === '?') {
                e.preventDefault();
                toggleHelpModal();
            } else if (['1', '2', '3', '4'].includes(e.key)) {
                const tabs = Array.from(document.querySelectorAll('.module-tab'));
                const idx = parseInt(e.key, 10) - 1;
                if (tabs[idx]) tabs[idx].click();
            }
        });
    }

    // =========================================================================
    // 7. PENANGANAN WEBGL CONTEXT LOST & PEMBERSIHAN MEMORI SAAT UNLOAD
    // =========================================================================
    function setupWebGLSafety() {
        const attachCanvasGuard = () => {
            const canvas = document.querySelector('#canvas-container canvas');
            if (!canvas || canvas.dataset.guardAttached) return;
            canvas.dataset.guardAttached = 'true';

            canvas.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                if (document.getElementById('webgl-lost-banner')) return;
                const banner = document.createElement('div');
                banner.id = 'webgl-lost-banner';
                banner.className = 'fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-6 text-center text-white';
                banner.innerHTML = `
                    <div class="max-w-sm bg-slate-800 rounded-3xl p-6 shadow-2xl">
                        <div class="text-4xl mb-3">🖥️</div>
                        <h3 class="text-lg font-extrabold mb-2">Tampilan 3D Terhenti Sementara</h3>
                        <p class="text-xs text-slate-300 mb-4 leading-relaxed">Memori grafis perangkat penuh atau tab terlalu lama tidak aktif. Klik tombol di bawah untuk memuat ulang tampilan 3D.</p>
                        <button onclick="window.location.reload()" class="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-sm shadow-lg">Muat Ulang Lab 3D</button>
                    </div>
                `;
                document.body.appendChild(banner);
            }, false);
        };

        attachCanvasGuard();
        setTimeout(attachCanvasGuard, 600);

        window.addEventListener('beforeunload', () => {
            if (window.renderer && typeof window.renderer.dispose === 'function') {
                try { window.renderer.dispose(); } catch (e) { /* abaikan */ }
            }
        });
    }

    // =========================================================================
    // 8. REGISTRASI SERVICE WORKER (PWA OFFLINE)
    // =========================================================================
    function registerServiceWorker() {
        if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
            navigator.serviceWorker.register('./sw.js').catch(() => {});
        }
    }

    // Inisialisasi setelah DOM & script halaman siap
    function boot() {
        injectSharedUI();
        hookModuleLifecycle();
        setupQuizLayoutGuard();
        setupThematicSoundHooks();
        setupKeyboardShortcuts();
        setupWebGLSafety();
        registerServiceWorker();
    }

    if (document.readyState === 'complete') {
        boot();
    } else {
        window.addEventListener('load', boot);
    }

    // Ekspor utilitas untuk halaman Portal Utama jika dibutuhkan
    window.LabVirtualShared = {
        loadProgress,
        SFX,
        QURAN_INTEGRATION,
        toggleQuranPanel
    };
})();
