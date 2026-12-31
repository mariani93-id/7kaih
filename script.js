/* =========================================================
   Jurnal 7 Kebiasaan Anak Indonesia Hebat — APLIKASI OFFLINE
   Vanilla JavaScript (ES6+) · Tanpa backend · localStorage
   ========================================================= */
(function () {
  'use strict';

  const D = window.J7K_DATA;
  const IMG = window.J7K_IMAGES || {};
  const DB_KEY = 'J7K_DB_V1';
  const SESSION_KEY = 'J7K_SESSION_V1';
  const DRAFT_PREFIX = 'J7K_DRAFT_V1_';
  const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const CHOICES = [
    { val: 'done', emoji: '🟢', label: 'Dilakukan', cls: 'sel-done' },
    { val: 'not', emoji: '❤', label: 'Tidak dilakukan', cls: 'sel-not' },
    { val: 'unsure', emoji: '💛', label: 'Ragu-ragu', cls: 'sel-unsure' }
  ];
  const TONE = { heart: '❤', yellow: '💛', green: '💚', trophy: '🏆' };

  let db = null;
  let session = null;
  let draft = null;
  let currentPage = 'dashboard';
  let narrateKey = null;
  let toastTimer = null;

  /* ==================== UTILITIES ==================== */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function hashPass(s) {
    let x = 2166136261;
    const t = 'J7K#2027:' + String(s);
    for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; }
    return x.toString(16).padStart(8, '0');
  }
  function uid() { return 'E' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function todayISO() { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function nowISO() { return new Date().toISOString().slice(0, 19).replace('T', ' '); }
  function monthKey(iso) { return String(iso || '').slice(0, 7); }
  function currentMonthKey() { return todayISO().slice(0, 7); }
  function dayName(iso) {
    if (!iso) return '';
    const p = iso.split('-').map(Number);
    const d = new Date(p[0], p[1] - 1, p[2]);
    return DAYS[d.getDay()] + ', ' + p[2] + ' ' + MONTHS[p[1] - 1] + ' ' + p[0];
  }
  function prettyMonth(mk) {
    const p = String(mk || '').split('-');
    if (p.length !== 2) return mk || '';
    return MONTHS[Number(p[1]) - 1] + ' ' + p[0];
  }
  function formatTimestamp(ts) { return String(ts || '').replace('T', ' ').slice(0, 19); }
  function stripEmoji(s) {
    return String(s || '')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{20E3}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}]/gu, ' ')
      .replace(/[*_`#>\[\]⃞]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function toast(msg, isError) {
    const el = document.getElementById('appToast');
    el.textContent = msg;
    el.classList.remove('d-none');
    el.classList.toggle('error', !!isError);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('d-none'), 4200);
  }
  function confirmDialog(msg) { return window.confirm(msg); }
  function getHabitItems(habit, religion) {
    if (habit.itemsByReligion) return habit.itemsByReligion[religion] || habit.itemsByReligion.Islam;
    return habit.items || [];
  }
  function getStudent(id) { return db.students.find(s => s.id === id) || null; }
  function settings() { return db.settings; }

  /* ==================== STORAGE ==================== */
  function defaultDB() {
    return {
      version: 1,
      students: JSON.parse(JSON.stringify(D.STUDENTS_SEED)),
      entries: [],
      settings: JSON.parse(JSON.stringify(D.DEFAULT_SETTINGS))
    };
  }
  function loadDB() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.students) && Array.isArray(parsed.entries) && parsed.settings) {
          // Pastikan pengaturan baru tetap tersedia
          parsed.settings = Object.assign({}, D.DEFAULT_SETTINGS, parsed.settings);
          return parsed;
        }
      }
    } catch (e) { console.warn('Gagal membaca localStorage:', e); }
    const fresh = defaultDB();
    try { localStorage.setItem(DB_KEY, JSON.stringify(fresh)); } catch (e) {}
    return fresh;
  }
  function saveDB() {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
    catch (e) { toast('Penyimpanan perangkat penuh atau tidak tersedia.', true); }
  }
  function loadSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function saveSession() {
    try {
      if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }
  function draftKey(studentId) { return DRAFT_PREFIX + studentId; }
  function loadDraft(studentId) {
    try {
      const raw = localStorage.getItem(draftKey(studentId));
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function saveDraft() {
    if (!session || session.role !== 'parent') return;
    try {
      draft.updatedAt = nowISO();
      localStorage.setItem(draftKey(session.studentId), JSON.stringify(draft));
    } catch (e) { toast('Gagal auto-save draft.', true); }
  }
  function clearDraft(studentId) {
    try { localStorage.removeItem(draftKey(studentId)); } catch (e) {}
  }

  /* ==================== ENTRY BUILDER ==================== */
  function blankHabitState() {
    const o = {};
    D.HABITS.forEach(h => { o[h.key] = { items: {}, note: '', suggestion: '' }; });
    return o;
  }
  function createBlankDraft() {
    const today = todayISO();
    const st = session ? getStudent(session.studentId) : null;
    return {
      date: today,
      month: today.slice(0, 7),
      wakeTime: '',
      religion: (st && st.religion && D.RELIGIONS.includes(st.religion)) ? st.religion : 'Islam',
      habits: blankHabitState(),
      reflections: { parent: {}, commitment: '', student: '' },
      createdAt: nowISO(),
      updatedAt: nowISO()
    };
  }
  function hasAnyAnswer(d) {
    if (!d) return false;
    if (d.wakeTime || d.reflections.commitment || d.reflections.student) return true;
    if (Object.keys(d.reflections.parent || {}).some(k => (d.reflections.parent[k] || []).length)) return true;
    return Object.values(d.habits || {}).some(h =>
      Object.keys(h.items || {}).length > 0 || (h.note || '').trim() || (h.suggestion || '').trim()
    );
  }
  function buildEntryFromDraft(d) {
    const st = session ? getStudent(session.studentId) : null;
    const entry = {
      id: 'DRAFT-' + (session ? session.studentId : 'X'),
      studentId: session ? session.studentId : '',
      studentName: st ? st.name : '',
      student: st ? JSON.parse(JSON.stringify(st)) : null,
      parentName: session ? session.parentName : '',
      className: st ? st.className : '2',
      date: d.date,
      month: monthKey(d.date) || d.month,
      dayName: dayName(d.date),
      timestamp: d.createdAt || nowISO(),
      wakeTime: d.wakeTime || '',
      religion: d.religion || 'Islam',
      habits: JSON.parse(JSON.stringify(d.habits)),
      reflections: JSON.parse(JSON.stringify(d.reflections)),
      draft: true
    };
    entry.result = computeResult(entry);
    return entry;
  }
  function effectiveEntriesForStudent(studentId) {
    const list = db.entries.filter(e => e.studentId === studentId).map(e => Object.assign({}, e, { draft: false }));
    if (session && session.role === 'parent' && session.studentId === studentId) {
      const d = draft || loadDraft(studentId);
      if (hasAnyAnswer(d)) {
        const de = buildEntryFromDraft(d);
        const idx = list.findIndex(e => e.date === de.date);
        if (idx >= 0) list[idx] = de; else list.push(de);
      }
    }
    return list.sort((a, b) => (a.date + a.timestamp).localeCompare(b.date + b.timestamp));
  }

  /* ==================== ANALISIS OTOMATIS ==================== */
  function computeResult(entry) {
    let total = 0, done = 0, not = 0, unsure = 0;
    const habitStats = {};
    const missingByHabit = {};
    D.HABITS.forEach(h => {
      const items = getHabitItems(h, entry.religion);
      const hv = (entry.habits && entry.habits[h.key]) || { items: {} };
      let hd = 0, hn = 0, hu = 0;
      const missing = [];
      items.forEach((txt, i) => {
        const v = (hv.items || {})[i];
        total++;
        if (v === 'done') { done++; hd++; }
        else if (v === 'unsure') { unsure++; hu++; missing.push({ text: txt, status: 'unsure' }); }
        else { not++; hn++; missing.push({ text: txt, status: v === 'not' ? 'not' : 'blank' }); }
      });
      const pct = items.length ? Math.round(hd / items.length * 100) : 0;
      habitStats[h.key] = { name: h.name, emoji: h.emoji, total: items.length, done: hd, not: hn, unsure: hu, pct: pct };
      missingByHabit[h.key] = missing;
    });
    const percent = total ? Math.round(done / total * 100) : 0;
    let criteria = 'Perlu Bimbingan', cColor = '#c0392b';
    if (percent >= 85) { criteria = 'Sangat Baik'; cColor = '#0d8a4e'; }
    else if (percent >= 70) { criteria = 'Baik'; cColor = '#15805a'; }
    else if (percent >= 50) { criteria = 'Cukup Baik'; cColor = '#c07a09'; }

    const name = entry.studentName || 'Anak';
    const positives = [];
    positives.push('Bapak/Ibu Hebat sudah meluangkan waktu membimbing ' + name + ' pada ' + (entry.dayName || dayName(entry.date)) + '. Pendampingan yang hadir setiap hari adalah kunci utama menanamkan karakter hebat.');
    if (percent >= 85) {
      positives.push('Luar biasa! ' + name + ' menjalankan ' + done + ' dari ' + total + ' kegiatan hebat (' + percent + '%). Pertahankan semangat dan beri pujian yang spesifik agar kebiasaan ini semakin mantap.');
    } else if (percent >= 70) {
      positives.push('Bagus sekali! ' + done + ' kegiatan sudah berjalan lancar (' + percent + '%). Anak menunjukkan progres yang sangat positif hari ini.');
    } else if (percent >= 50) {
      positives.push('Terima kasih atas bimbingannya. ' + done + ' kegiatan sudah dilakukan (' + percent + '%). Setiap langkah kecil hari ini adalah bekal menuju kebiasaan rutin.');
    } else {
      positives.push('Bapak/Ibu tetap hebat karena tetap mendampingi dengan sabar. ' + done + ' kegiatan berhasil dilakukan hari ini. Mulailah dari 1–2 kebiasaan paling mudah besok, lalu tambahkan secara bertahap.');
    }
    const ranked = Object.values(habitStats).sort((a, b) => b.pct - a.pct);
    const top = ranked.filter(x => x.pct > 0).slice(0, 2);
    if (top.length) {
      positives.push('Kekuatan hari ini ada pada ' + top.map(x => x.name + ' (' + x.pct + '%)').join(' dan ') + '. Apresiasi pencapaian ini dengan senyum, pelukan, atau kata-kata penyemangat.');
    }
    const refCount = Object.values(entry.reflections.parent || {}).reduce((a, b) => a + (b || []).length, 0);
    if (refCount > 0) {
      positives.push('Bapak/Ibu mengisi ' + refCount + ' refleksi pendampingan. Kesadaran merefleksikan cara membimbing membuat bimbingan semakin lembut, konsisten, dan bermakna.');
    }
    if ((entry.reflections.commitment || '').trim()) {
      positives.push('Catatan & komitmen pendampingan sudah ditulis dengan jelas — ini menjadi pegangan keluarga untuk bimbingan esok hari.');
    }
    if ((entry.reflections.student || '').trim()) {
      positives.push('Refleksi siswa sudah dicatat. Mengajak anak bercerita tentang perasaannya melatih kemandirian serta komunikasi yang hangat dalam keluarga.');
    }
    if (entry.wakeTime) {
      positives.push('Waktu bangun pagi tercatat pukul ' + entry.wakeTime + '. Konsistensi jam bangun membantu ritme tubuh, fokus belajar, dan keteraturan ibadah.');
    }
    if (unsure > 0) {
      positives.push('Tidak mengapa bila ada ' + unsure + ' kegiatan yang masih ragu-ragu. Besok Bapak/Ibu dapat mengamati bersama anak dengan lebih santai.');
    }
    positives.push('Kebiasaan tumbuh karena diulang dengan kasih sayang, bukan karena dipaksa. Ayo lanjutkan besok, Generasi Emas dibangun satu hari demi satu hari.');

    const solutions = [];
    const generalTips = {
      bangunPagi: 'Pasang alarm bersama anak, siapkan seragam dan tas malam sebelumnya, lalu bangunkan dengan kata-kata lembut.',
      beribadah: 'Ajak anak beribadah bersama keluarga, jadikan teladan, dan gunakan kalimat pengingat yang ramah tanpa memarahi.',
      berolahraga: 'Mulai dari kegiatan ringan 10–15 menit seperti peregangan, jalan santai, atau permainan tradisional bersama.',
      makanSehat: 'Sediakan menu sederhana bergizi, makan bersama tanpa gawai, dan libatkan anak memilih sayur atau buah.',
      gemarBelajar: 'Buat jadwal membaca 15 menit yang nyaman, dampingi bertanya, dan puji usaha anak bukan hanya nilainya.',
      bermasyarakat: 'Latih tiga kata ajaib (Tolong, Maaf, Terima Kasih) dalam percakapan sehari-hari dan beri contoh langsung.',
      tidurCepat: 'Mulai bebas layar 1 jam sebelum tidur, redupkan lampu, dan temani anak dengan dongeng atau doa.'
    };
    const keywordTips = [
      [/gawai|hp|tablet|tv|televisi|layar/i, 'Mulai dengan mengurangi 15 menit lebih awal setiap malam hingga terbiasa bebas layar 1 jam sebelum tidur.'],
      [/alarm|weker|bangun/i, 'Ajak anak sendiri yang memasang alarm dan merapikan tempat tidur, beri tenggang waktu 1–2 minggu.'],
      [/salat|doa|ibadah|mengaji|qur|kitab|tri sandhya|puja|bapalas/i, 'Lakukan bersama keluarga dengan jadwal tetap, singkat dan penuh kasih agar anak merasa didampingi.'],
      [/sarapan|sayur|buah|makan|minum/i, 'Siapkan pilihan menu sederhana yang disukai anak, makan bersama, dan kurangi camilan manis secara bertahap.'],
      [/membaca|buku|PR|pekerjaan rumah|belajar/i, 'Tentukan waktu belajar 15–20 menit, dampingi tanpa mengerjakankan, lalu beri pujian atas usahanya.'],
      [/sampah|tetangga|teman|tiga kata|sopan/i, 'Berikan contoh langsung di rumah dan ajak anak praktik satu perilaku ramah per hari.']
    ];
    D.HABITS.forEach(h => {
      const miss = missingByHabit[h.key] || [];
      if (!miss.length) return;
      const prioritize = miss.slice().sort((a, b) => {
        const rank = { not: 0, blank: 1, unsure: 2 };
        return rank[a.status] - rank[b.status];
      });
      prioritize.slice(0, 2).forEach(m => {
        let tip = generalTips[h.key];
        for (const [re, t] of keywordTips) { if (re.test(m.text)) { tip = t; break; } }
        solutions.push(h.name + ': "' + m.text + '" — ' + tip);
      });
    });
    if (!solutions.length) {
      solutions.push('Semua kegiatan tercatat sudah dilakukan dengan baik! Langkah berikutnya: ajak anak menceritakan kembali kebiasaan tersebut dengan bahasanya sendiri agar semakin mandiri.');
    }
    solutions.push('Bila anak menolak atau mengalami kesulitan, beri ruang diskusi, tenggang waktu, atau solusi kebiasaan sejenis yang lebih mudah (lihat Panduan Orang Tua). Jangan menyerah, bimbing dengan sabar.');
    solutions.push('Catatan: sistem ini memberikan masukan otomatis, bukan pengganti analisis dan penilaian guru secara manusiawi.');

    return { total, done, not, unsure, percent, criteria, cColor, habitStats, missingByHabit, positives, solutions };
  }

  /* ==================== AI NARRATOR INDONESIA ==================== */
  function pickIndonesianVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const idVoices = voices.filter(v => /^id([-_]|$)/i.test(v.lang || ''));
    if (!idVoices.length) return null;
    const femaleHint = /female|damayanti|siti|putri|indah|rina|google bahasa indonesia|google indonesian|siri/i;
    return idVoices.find(v => femaleHint.test(v.name || '')) || idVoices[0];
  }
  function stopNarration() {
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    narrateKey = null;
    document.querySelectorAll('.btn-narrate.playing').forEach(b => b.classList.remove('playing'));
  }
  function speakText(raw, btn) {
    if (!('speechSynthesis' in window)) { toast('Browser ini tidak mendukung AI Narrator. Gunakan Chrome/Edge terbaru.', true); return; }
    stopNarration();
    const clean = stripEmoji(raw);
    if (!clean) return;
    const chunks = [];
    let sentence = '';
    clean.split(/(?<=[.!?])\s+/).forEach(part => {
      if ((sentence + ' ' + part).trim().length > 220) {
        if (sentence.trim()) chunks.push(sentence.trim());
        sentence = part.length > 220 ? part.slice(0, 220) : part;
      } else sentence = (sentence + ' ' + part).trim();
    });
    if (sentence.trim()) chunks.push(sentence.trim());
    const voice = pickIndonesianVoice();
    narrateKey = btn ? btn.getAttribute('data-narrate') : 'custom';
    if (btn) btn.classList.add('playing');
    chunks.forEach((chunk, idx) => {
      const u = new SpeechSynthesisUtterance(chunk);
      u.lang = 'id-ID';
      if (voice) u.voice = voice;
      u.rate = 0.96; u.pitch = 1.04;
      if (idx === chunks.length - 1) {
        u.onend = () => { narrateKey = null; if (btn) btn.classList.remove('playing'); };
        u.onerror = () => { narrateKey = null; if (btn) btn.classList.remove('playing'); };
      }
      window.speechSynthesis.speak(u);
    });
    if (!voice) toast('Suara bahasa Indonesia tidak ditemukan di perangkat; menggunakan suara bawaan browser.');
  }
  function narrate(key, btn) {
    if (narrateKey === key) { stopNarration(); return; }
    const map = {
      greeting: D.GREETING,
      reflection: 'Kebiasaan adalah perilaku berulang ulang untuk dibiasakan menjadi Budaya Hebat yang dilakukan anak secara mandiri. Silakan centang dan isi refleksi hari ini.',
      result: 'Bapak Ibu Hebat sudah membimbing Anak Hebat hari ini. Ayo kita diskusikan hasilnya, berikut ini kebiasaan yang sudah dilakukan anak. Bapak Ibu Hebat dapat mengirim hasil jurnal membimbing Anak Hebat hari ini ke guru dan mengunduh laporannya, sebagai bahan evaluasi atau diskusi dengan guru, agar kebiasaan yang sudah dilakukan anak lebih meningkat esok hari.',
      guideParent: 'Prosedur Bimbingan Orang Tua Terhadap Anak. ' + D.GUIDE_PARENT.join(' '),
      guideApp: 'Prosedur Menggunakan Aplikasi Jurnal Bimbingan. ' + D.GUIDE_APP.join(' '),
      guideJournal: 'Di halaman Jurnal Bimbingan. ' + D.GUIDE_JOURNAL.join(' ')
    };
    if (map[key]) speakText(map[key], btn);
  }
  function initNarrator() {
    if (!('speechSynthesis' in window)) return;
    try { window.speechSynthesis.getVoices(); } catch (e) {}
    window.speechSynthesis.onvoiceschanged = () => { try { window.speechSynthesis.getVoices(); } catch (e) {} };
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-narrate]');
      if (btn) narrate(btn.getAttribute('data-narrate'), btn);
    });
  }

  /* ==================== NAVIGATION ==================== */
  const NAV_ITEMS = [
    { page: 'dashboard', ico: '🏠', label: 'Dashboard' },
    { page: 'journal', ico: '📖', label: 'Jurnal Bimbingan', role: 'parent' },
    { page: 'result', ico: '✨', label: 'Hasil & Pembahasan', role: 'parent' },
    { page: 'report', ico: '📄', label: 'Laporan & Kop Surat', role: 'parent' },
    { page: 'guide', ico: '📗', label: 'Panduan Orang Tua' },
    { page: 'faq', ico: '❓', label: 'FAQ' },
    { page: 'admin', ico: '👩‍🏫', label: 'Guru / Admin', role: 'admin' }
  ];
  function renderNav() {
    const role = session ? session.role : 'guest';
    const visible = NAV_ITEMS.filter(n => !n.role || n.role === role);
    const html = visible.map(n =>
      '<button type="button" class="nav-item-btn' + (currentPage === n.page ? ' active' : '') + '" data-page="' + n.page + '">' +
      '<span class="nav-ico">' + n.ico + '</span><span>' + n.label + '</span></button>'
    ).join('');
    ['desktopNav', 'mobileMenuNav'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = html;
    });
  }
  function updateSidebarUser() {
    let name = 'Mode Tamu', role = 'Silakan masuk';
    if (session && session.role === 'parent') {
      const st = getStudent(session.studentId);
      name = session.parentName || (st && st.father) || 'Orang Tua Siswa';
      role = 'Orang Tua · ' + (st ? st.name : '');
    } else if (session && session.role === 'admin') {
      name = settings().teacherName;
      role = 'Guru / Admin · ' + settings().teacherRole;
    }
    ['sideUserName', 'sideUserNameMobile'].forEach(id => { document.getElementById(id).textContent = name; });
    ['sideUserRole', 'sideUserRoleMobile'].forEach(id => { document.getElementById(id).textContent = role; });
  }
  function showPage(page) {
    stopNarration();
    closeHabitDrawer();
    const allowed = NAV_ITEMS.find(n => n.page === page);
    if (!allowed) return;
    if (allowed.role && (!session || session.role !== allowed.role)) {
      toast('Silakan masuk terlebih dahulu untuk membuka halaman ini.', true);
      page = 'dashboard';
    }
    currentPage = page;
    document.querySelectorAll('.app-page').forEach(p => p.classList.add('d-none'));
    const el = document.getElementById('page-' + page);
    if (el) el.classList.remove('d-none');
    renderNav();
    const oc = document.getElementById('mobileNav');
    if (oc && oc.classList.contains('show')) {
      try { bootstrap.Offcanvas.getOrCreateInstance(oc).hide(); } catch (e) {}
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (page === 'dashboard') renderDashboard();
    if (page === 'journal') { syncJournalHeader(); renderHabits(); renderReflections(); updateDrawer(); }
    if (page === 'result') renderResult();
    if (page === 'report') renderReportPreview();
    if (page === 'admin') renderAdmin();
    if (page === 'guide') renderGuide();
    if (page === 'faq') renderFAQ();
  }
  function requireParent() {
    if (!session || session.role !== 'parent') { toast('Silakan masuk sebagai Orang Tua Siswa terlebih dahulu.', true); showPage('dashboard'); return false; }
    return true;
  }
  function requireAdmin() {
    if (!session || session.role !== 'admin') { toast('Silakan masuk sebagai Guru/Admin terlebih dahulu.', true); showPage('dashboard'); return false; }
    return true;
  }

  /* ==================== LOGIN ==================== */
  let loginRole = 'parent';
  function populateStudentSelect() {
    const sel = document.getElementById('loginStudent');
    sel.innerHTML = '<option value="">-- Pilih Nama Siswa Anak Bapak/Ibu --</option>' +
      db.students.map(s => '<option value="' + esc(s.id) + '">' + esc(s.no + '. ' + s.name + ' (NIPD ' + s.nipd + ')') + '</option>').join('');
  }
  function setupLogin() {
    document.getElementById('tabRoleParent').addEventListener('click', () => {
      loginRole = 'parent';
      document.getElementById('tabRoleParent').classList.add('active');
      document.getElementById('tabRoleAdmin').classList.remove('active');
      document.getElementById('parentLoginFields').classList.remove('d-none');
      document.getElementById('loginPassword').placeholder = 'Masukkan password dari Grup WhatsApp';
      hideLoginAlert();
    });
    document.getElementById('tabRoleAdmin').addEventListener('click', () => {
      loginRole = 'admin';
      document.getElementById('tabRoleAdmin').classList.add('active');
      document.getElementById('tabRoleParent').classList.remove('active');
      document.getElementById('parentLoginFields').classList.add('d-none');
      document.getElementById('loginPassword').placeholder = 'Masukkan password Guru/Admin';
      hideLoginAlert();
    });
    document.getElementById('btnTogglePass').addEventListener('click', () => {
      const p = document.getElementById('loginPassword');
      p.type = p.type === 'password' ? 'text' : 'password';
    });
    document.getElementById('loginStudent').addEventListener('change', e => {
      const st = getStudent(e.target.value);
      const pn = document.getElementById('loginParentName');
      if (st && st.father && !pn.value.trim()) pn.value = st.father;
    });
    document.getElementById('loginForm').addEventListener('submit', e => {
      e.preventDefault();
      const pass = document.getElementById('loginPassword').value;
      if (!pass.trim()) { showLoginAlert('Password belum diisi, silakan isi, kemudian klik SIMPAN', true); return; }
      if (loginRole === 'parent') {
        const sid = document.getElementById('loginStudent').value;
        if (!sid) { showLoginAlert('Silakan pilih nama siswa anak Bapak/Ibu terlebih dahulu.', true); return; }
        if (hashPass(pass) !== settings().parentPassHash) { showLoginAlert('Password salah. Silakan coba lagi atau hubungi Guru Kelas 2.', true); return; }
        const st = getStudent(sid);
        session = {
          role: 'parent', studentId: sid, studentName: st.name,
          parentName: document.getElementById('loginParentName').value.trim() || st.father || ''
        };
        saveSession();
        draft = loadDraft(sid) || createBlankDraft();
        hideLoginAlert();
        document.getElementById('loginPassword').value = '';
        toast('Selamat datang, ' + (session.parentName || 'Bapak/Ibu') + '! Mulai bimbing ' + st.name + '.');
        showPage('dashboard');
      } else {
        if (hashPass(pass) !== settings().adminPassHash) { showLoginAlert('Password Guru/Admin salah. Silakan coba lagi.', true); return; }
        session = { role: 'admin', studentId: '', parentName: settings().teacherName };
        saveSession();
        hideLoginAlert();
        document.getElementById('loginPassword').value = '';
        toast('Selamat datang, ' + settings().teacherName + '.');
        showPage('admin');
      }
    });
  }
  function showLoginAlert(msg, isError) {
    const a = document.getElementById('loginAlert');
    a.textContent = msg;
    a.className = 'alert ' + (isError ? 'alert-danger' : 'alert-success');
  }
  function hideLoginAlert() { document.getElementById('loginAlert').className = 'alert d-none'; }
  function logout() {
    if (session && session.role === 'parent' && hasAnyAnswer(draft)) saveDraft();
    stopNarration();
    session = null; draft = null;
    saveSession();
    currentPage = 'dashboard';
    showPage('dashboard');
    toast('Anda telah keluar. Progres jurnal tetap tersimpan di perangkat ini.');
  }
  function saveAndExit() {
    if (session && session.role === 'parent' && draft) saveDraft();
    logout();
  }

  /* ==================== DASHBOARD ==================== */
  function monthEntriesFor(studentId, mk) {
    return effectiveEntriesForStudent(studentId).filter(e => monthKey(e.date) === mk);
  }
  function renderDashboard() {
    const loginPanel = document.getElementById('loginPanel');
    loginPanel.classList.toggle('d-none', !!session);
    populateStudentSelect();
    updateSidebarUser();
    const mk = currentMonthKey();
    document.getElementById('progressMonthLabel').textContent = prettyMonth(mk);
    let targetIds = [];
    let scopeLabel = '';
    if (session && session.role === 'parent') {
      targetIds = [session.studentId];
      const st = getStudent(session.studentId);
      scopeLabel = 'Progres ' + (st ? st.name : '') + ' · ' + (session.parentName || 'Orang Tua/Wali');
    } else if (session && session.role === 'admin') {
      targetIds = db.students.map(s => s.id);
      scopeLabel = 'Rata-rata seluruh siswa kelas 2 (' + db.students.length + ' siswa)';
    } else {
      targetIds = db.students.map(s => s.id);
      scopeLabel = 'Pratinjau rata-rata kelas 2 (masuk untuk melihat progres per siswa)';
    }
    document.getElementById('progressSubLabel').textContent = '1 bulan yang sedang berjalan · ' + scopeLabel;
    const allMonth = [];
    targetIds.forEach(id => monthEntriesFor(id, mk).forEach(e => allMonth.push(e)));
    const uniqueDays = new Set(allMonth.map(e => e.studentId + '|' + e.date)).size;

    const agg = {};
    let grandDone = 0, grandTotal = 0;
    D.HABITS.forEach(h => {
      let done = 0, total = 0;
      allMonth.forEach(e => {
        const items = getHabitItems(h, e.religion);
        const hv = (e.habits && e.habits[h.key]) || { items: {} };
        done += items.filter((_, i) => (hv.items || {})[i] === 'done').length;
        total += items.length;
      });
      const pct = total ? Math.round(done / total * 100) : 0;
      agg[h.key] = { done, total, pct };
      grandDone += done; grandTotal += total;
    });
    const overall = grandTotal ? Math.round(grandDone / grandTotal * 100) : 0;
    document.getElementById('progressOverallBadge').textContent = 'Rata-rata ' + overall + '%';
    document.getElementById('progressDaysBadge').textContent = uniqueDays + ' hari tercatat';

    document.getElementById('progressGrid').innerHTML = D.HABITS.map(h => {
      const a = agg[h.key];
      const barColor = a.pct >= 85 ? '#16a34a' : a.pct >= 70 ? '#1ea36f' : a.pct >= 50 ? '#d4a84b' : '#d97706';
      return '<div class="col-sm-6 col-xl-3"><div class="progress-item-card">' +
        '<div class="d-flex align-items-center justify-content-between gap-1 mb-2">' +
        '<span class="p-title">' + h.emoji + ' ' + h.no + '. ' + h.name + '</span>' +
        '<span class="p-pct">' + a.pct + '%</span></div>' +
        '<div class="progress mb-2" style="height:9px;"><div class="progress-bar" style="width:' + a.pct + '%;background:' + barColor + '"></div></div>' +
        '<div class="small text-muted">' + a.done + ' / ' + a.total + ' kegiatan dilakukan' + (a.total ? '' : ' (belum ada isian)') + '</div>' +
        '</div></div>';
    }).join('');

    document.getElementById('btnStartJournal').textContent = session && session.role === 'parent'
      ? '✍️ Mulai Mengisi Jurnal Anak' : '🔐 Masuk untuk Mengisi Jurnal Anak';
    document.getElementById('greetingText').textContent = D.GREETING;
    document.getElementById('btnResetProgress').classList.toggle('d-none', !session);
  }

  /* ==================== JURNAL BIMBINGAN ==================== */
  function monthOptions() {
    const now = new Date();
    const arr = [];
    for (let i = -12; i <= 3; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      const mk = d.getFullYear() + '-' + pad(d.getMonth() + 1);
      arr.push(mk);
    }
    return arr;
  }
  function syncJournalHeader() {
    const st = session ? getStudent(session.studentId) : null;
    document.getElementById('journalIdentity').textContent =
      (st ? 'Siswa: ' + st.name + ' (Kelas ' + st.className + ')' : '') +
      ' · Orang Tua/Wali: ' + (session ? session.parentName : '-');
    const ms = document.getElementById('journalMonth');
    if (!ms.options.length) {
      ms.innerHTML = monthOptions().map(m => '<option value="' + m + '">' + prettyMonth(m) + '</option>').join('');
    }
    ms.value = draft.month || currentMonthKey();
    document.getElementById('journalDate').value = draft.date || todayISO();
    document.getElementById('journalDay').value = dayName(draft.date || todayISO());
    document.getElementById('journalTimestamp').value = formatTimestamp(draft.createdAt || nowISO());
  }
  function habitItemCount(h, d) {
    const items = getHabitItems(h, d.religion);
    const hv = (d.habits && d.habits[h.key]) || { items: {} };
    return {
      answered: items.filter((_, i) => !!((hv.items || {})[i])).length,
      done: items.filter((_, i) => (hv.items || {})[i] === 'done').length,
      total: items.length
    };
  }
  function renderHabits() {
    const cont = document.getElementById('habitsContainer');
    cont.innerHTML = D.HABITS.map(h => {
      const items = getHabitItems(h, draft.religion);
      const hv = draft.habits[h.key] || (draft.habits[h.key] = { items: {}, note: '', suggestion: '' });
      let special = '';
      if (h.special === 'wakeTime') {
        special = '<div class="habit-special"><label for="wakeTime" class="form-label fw-semibold mb-1">🧭 Isi pukul/jam bangun pagi anak</label>' +
          '<input type="time" id="wakeTime" class="form-control" style="max-width:220px" value="' + esc(draft.wakeTime || '') + '"></div>';
      }
      if (h.special === 'religion') {
        special = '<div class="habit-special"><label for="habitReligion" class="form-label fw-semibold mb-1">🕌 Pilih Agama / Kepercayaan</label>' +
          '<select id="habitReligion" class="form-select" style="max-width:280px">' +
          D.RELIGIONS.map(r => '<option value="' + esc(r) + '"' + (draft.religion === r ? ' selected' : '') + '>' + esc(r) + '</option>').join('') +
          '</select><div class="form-text">Daftar kegiatan Beribadah akan otomatis menyesuaikan pilihan ini.</div></div>';
      }
      const rows = items.map((txt, i) => {
        const cur = (hv.items || {})[i] || '';
        const btns = CHOICES.map(c =>
          '<button type="button" class="choice-btn ' + (cur === c.val ? c.cls : '') + '" ' +
          'data-habit="' + h.key + '" data-item="' + i + '" data-choice="' + c.val + '" ' +
          'aria-pressed="' + (cur === c.val ? 'true' : 'false') + '">' +
          '<span class="ci-dot">' + c.emoji + '</span> ' + c.label + '</button>'
        ).join('');
        return '<div class="habit-item-row"><div class="habit-item-text"><span class="item-no">' + (i + 1) + '.</span>' + esc(txt) + '</div>' +
          '<div class="choice-group">' + btns + '</div></div>';
      }).join('');
      const stat = habitItemCount(h, draft);
      return '<div class="card shadow-soft habit-card" id="habit-' + h.key + '">' +
        '<div class="card-header-habit"><div><h5>' + h.emoji + ' ' + h.no + '. ' + h.name + '</h5><p>' + esc(h.intro) + '</p></div>' +
        '<span class="habit-stat" id="stat-' + h.key + '">🟢 ' + stat.done + '/' + stat.total + ' · ✍️ ' + stat.answered + '/' + stat.total + '</span></div>' +
        '<div class="card-body">' + special + rows +
        '<div class="habit-notes row g-2">' +
        '<div class="col-md-6"><label class="form-label small fw-semibold mb-1">📝 Catatan orang tua terhadap ' + h.name + ' yang dilakukan anak hari ini <span class="text-muted fw-normal">(opsional)</span></label>' +
        '<textarea class="form-control form-control-sm habit-note" data-habit="' + h.key + '" data-field="note" rows="2" placeholder="Keberhasilan / kebiasaan yang sulit / kendala...">' + esc(hv.note || '') + '</textarea></div>' +
        '<div class="col-md-6"><label class="form-label small fw-semibold mb-1">💬 Saran / masukan orang tua <span class="text-muted fw-normal">(opsional)</span></label>' +
        '<textarea class="form-control form-control-sm habit-note" data-habit="' + h.key + '" data-field="suggestion" rows="2" placeholder="Saran bimbingan untuk besok...">' + esc(hv.suggestion || '') + '</textarea></div>' +
        '</div></div></div>';
    }).join('');
  }
  function renderReflections() {
    const cont = document.getElementById('reflectionContainer');
    cont.innerHTML = D.REFLECTIONS.map(g => {
      const sel = (draft.reflections.parent[g.key] || []);
      const opts = g.options.map((o, i) =>
        '<label class="reflection-option"><input type="checkbox" class="reflection-check" data-group="' + g.key + '" data-index="' + i + '"' +
        (sel.includes(i) ? ' checked' : '') + '><span class="opt-tone">' + TONE[o.tone] + '</span><span>' + esc(o.text) + '</span></label>'
      ).join('');
      return '<div class="reflection-group"><h6>' + esc(g.label) + '</h6>' + opts + '</div>';
    }).join('');
    document.getElementById('reflectionCommitment').value = draft.reflections.commitment || '';
    document.getElementById('reflectionStudent').value = draft.reflections.student || '';
  }
  function updateHabitStat(habitKey) {
    const h = D.HABITS.find(x => x.key === habitKey);
    const el = document.getElementById('stat-' + habitKey);
    if (!h || !el) return;
    const s = habitItemCount(h, draft);
    el.textContent = '🟢 ' + s.done + '/' + s.total + ' · ✍️ ' + s.answered + '/' + s.total;
  }
  function updateDrawer() {
    const body = document.getElementById('habitDrawerBody');
    if (!body || !draft) return;
    const links = D.HABITS.map(h => {
      const s = habitItemCount(h, draft);
      const pct = s.total ? Math.round(s.done / s.total * 100) : 0;
      return '<a href="#habit-' + h.key + '" class="drawer-link" data-jump="' + h.key + '"><span>' + h.emoji + ' ' + h.no + '. ' + h.name + '</span>' +
        '<span class="d-flex align-items-center gap-2"><span class="drawer-mini-bar"><span style="width:' + pct + '%"></span></span>' +
        '<small class="text-muted">' + s.answered + '/' + s.total + '</small></span></a>';
    }).join('');
    body.innerHTML = links + '<a href="#reflectionCard" class="drawer-link" data-jump="reflectionCard"><span>💭 Refleksi Orang Tua &amp; Siswa</span><span>⬇️</span></a>';
  }
  function openHabitDrawer() {
    document.getElementById('habitDrawer').classList.add('open');
    document.getElementById('habitDrawerBackdrop').classList.remove('d-none');
  }
  function closeHabitDrawer() {
    const d = document.getElementById('habitDrawer');
    if (d) d.classList.remove('open');
    const b = document.getElementById('habitDrawerBackdrop');
    if (b) b.classList.add('d-none');
  }
  function setupJournalEvents() {
    const habits = document.getElementById('habitsContainer');
    habits.addEventListener('click', e => {
      const btn = e.target.closest('.choice-btn');
      if (!btn) return;
      const hk = btn.getAttribute('data-habit'), idx = Number(btn.getAttribute('data-item')), val = btn.getAttribute('data-choice');
      if (!draft.habits[hk]) draft.habits[hk] = { items: {}, note: '', suggestion: '' };
      if (draft.habits[hk].items[idx] === val) delete draft.habits[hk].items[idx];
      else draft.habits[hk].items[idx] = val;
      const group = btn.closest('.choice-group');
      group.querySelectorAll('.choice-btn').forEach(b => {
        const active = b.getAttribute('data-choice') === draft.habits[hk].items[idx];
        b.className = 'choice-btn' + (active ? ' ' + CHOICES.find(c => c.val === val).cls : '');
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      updateHabitStat(hk); updateDrawer(); saveDraft();
    });
    habits.addEventListener('input', e => {
      const t = e.target.closest('.habit-note');
      if (t) {
        const hk = t.getAttribute('data-habit'), f = t.getAttribute('data-field');
        if (!draft.habits[hk]) draft.habits[hk] = { items: {}, note: '', suggestion: '' };
        draft.habits[hk][f] = t.value; saveDraft();
      }
      if (e.target.id === 'wakeTime') { draft.wakeTime = e.target.value; saveDraft(); }
    });
    habits.addEventListener('change', e => {
      if (e.target.id === 'habitReligion') {
        draft.religion = e.target.value;
        renderHabits(); updateDrawer(); saveDraft();
      }
      if (e.target.id === 'wakeTime') { draft.wakeTime = e.target.value; saveDraft(); }
    });
    const ref = document.getElementById('reflectionContainer');
    ref.addEventListener('change', e => {
      const cb = e.target.closest('.reflection-check');
      if (!cb) return;
      const g = cb.getAttribute('data-group'), i = Number(cb.getAttribute('data-index'));
      if (!draft.reflections.parent[g]) draft.reflections.parent[g] = [];
      const arr = draft.reflections.parent[g];
      const pos = arr.indexOf(i);
      if (cb.checked && pos < 0) arr.push(i);
      if (!cb.checked && pos >= 0) arr.splice(pos, 1);
      saveDraft();
    });
    ['reflectionCommitment', 'reflectionStudent'].forEach(id => {
      document.getElementById(id).addEventListener('input', e => {
        draft.reflections[id === 'reflectionCommitment' ? 'commitment' : 'student'] = e.target.value;
        saveDraft();
      });
    });
    document.getElementById('journalMonth').addEventListener('change', e => {
      draft.month = e.target.value;
      if (draft.date.slice(0, 7) !== draft.month) {
        draft.date = draft.month + '-01';
        document.getElementById('journalDate').value = draft.date;
        document.getElementById('journalDay').value = dayName(draft.date);
      }
      saveDraft();
    });
    document.getElementById('journalDate').addEventListener('change', e => {
      const val = e.target.value || todayISO();
      draft.date = val; draft.month = monthKey(val);
      document.getElementById('journalMonth').value = draft.month;
      document.getElementById('journalDay').value = dayName(val);
      saveDraft();
    });
    document.getElementById('btnOpenHabitDrawer').addEventListener('click', openHabitDrawer);
    document.getElementById('btnCloseHabitDrawer').addEventListener('click', closeHabitDrawer);
    document.getElementById('habitDrawerBackdrop').addEventListener('click', closeHabitDrawer);
    document.getElementById('habitDrawerBody').addEventListener('click', e => {
      const a = e.target.closest('[data-jump]');
      if (!a) return;
      e.preventDefault();
      closeHabitDrawer();
      const target = document.getElementById(a.getAttribute('data-jump'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.getElementById('btnDrawerToResult').addEventListener('click', () => showPage('result'));
    document.getElementById('btnJournalNarrate').addEventListener('click', () =>
      speakText('Bimbing anak untuk melakukan kebiasaan berikut, isi dan centang kegiatan yang dilakukan anak. Kerjakan dengan sabar, jujur dan doa. Pilih indikator: Dilakukan, Tidak dilakukan, atau Ragu-ragu untuk setiap kegiatan.', document.getElementById('btnJournalNarrate'))
    );
    document.getElementById('btnJournalSave').addEventListener('click', () => {
      saveDraft();
      toast('Progres jurnal tersimpan otomatis di perangkat ini. Klik "Lihat Hasil & Pembahasan" lalu "Kirim dan Simpan" untuk mengirim ke guru.');
    });
    document.getElementById('btnToResult').addEventListener('click', () => { saveDraft(); showPage('result'); });
  }

  /* ==================== REFLEKSI TEKS ==================== */
  function parentReflectionTexts(entry) {
    const out = [];
    D.REFLECTIONS.forEach(g => {
      const sel = (entry.reflections.parent[g.key] || []);
      if (sel.length) out.push(g.label + ': ' + sel.map(i => stripEmoji(TONE[g.options[i].tone]) + ' ' + g.options[i].text).join(' | '));
    });
    return out.join('\n');
  }
  function habitSummaryText(entry, h) {
    const items = getHabitItems(h, entry.religion);
    const hv = (entry.habits && entry.habits[h.key]) || { items: {} };
    const st = (entry.result && entry.result.habitStats && entry.result.habitStats[h.key]) || null;
    const pct = st ? st.pct : 0;
    const lines = [h.name + ' (' + pct + '%)'];
    items.forEach((txt, i) => {
      const v = (hv.items || {})[i];
      const mark = v === 'done' ? '🟢' : v === 'not' ? '❤' : v === 'unsure' ? '💛' : '⬜';
      lines.push(mark + ' ' + (i + 1) + '. ' + txt);
    });
    if (hv.note) lines.push('Catatan: ' + hv.note);
    if (hv.suggestion) lines.push('Saran: ' + hv.suggestion);
    return lines.join('\n');
  }

  /* ==================== RESULT & REVIEW ==================== */
  function renderResult() {
    if (!requireParent()) return;
    const entry = buildEntryFromDraft(draft || createBlankDraft());
    const r = entry.result;
    document.getElementById('resultIdentity').textContent =
      entry.studentName + ' · ' + (entry.parentName || 'Orang Tua/Wali') + ' · ' + (entry.dayName || '-');
    const has = hasAnyAnswer(draft);
    document.getElementById('resultEmpty').classList.toggle('d-none', has);
    document.getElementById('resultBody').classList.toggle('d-none', !has);
    if (!has) return;

    const circ = document.getElementById('resultScoreCircle');
    circ.textContent = r.percent + '%';
    circ.style.background = 'conic-gradient(' + r.cColor + ' ' + (r.percent * 3.6) + 'deg, #dfe9e3 ' + (r.percent * 3.6) + 'deg)';
    document.getElementById('resultCriteria').textContent = r.criteria;
    document.getElementById('resultCriteria').style.color = r.cColor;
    document.getElementById('resultCountSummary').textContent =
      'Dilakukan ' + r.done + ' · Tidak/Belum ' + r.not + ' · Ragu-ragu ' + r.unsure + ' dari ' + r.total + ' item';
    document.getElementById('resultScoreBar').style.width = r.percent + '%';
    document.getElementById('resultScoreBar').style.background = r.cColor;
    document.getElementById('resultMeta').innerHTML =
      '<div><strong>Nilai Akhir:</strong> ' + r.percent + ' (' + r.criteria + ')</div>' +
      '<div><strong>Tanggal:</strong> ' + esc(entry.dayName) + '</div>' +
      '<div><strong>Timestamp:</strong> ' + esc(formatTimestamp(entry.timestamp)) + '</div>' +
      '<div><strong>Agama:</strong> ' + esc(entry.religion) + (entry.wakeTime ? ' · <strong>Bangun:</strong> ' + esc(entry.wakeTime) : '') + '</div>';

    document.getElementById('resultHabitTable').innerHTML = D.HABITS.map(h => {
      const s = r.habitStats[h.key];
      return '<tr><td>' + h.emoji + ' ' + h.no + '. ' + h.name + '</td>' +
        '<td class="text-center text-success fw-bold">' + s.done + '</td>' +
        '<td class="text-center text-danger fw-bold">' + s.not + '</td>' +
        '<td class="text-center text-warning fw-bold">' + s.unsure + '</td>' +
        '<td class="text-center"><div class="d-flex align-items-center gap-2 justify-content-end"><div class="progress" style="width:80px;height:7px"><div class="progress-bar bg-success" style="width:' + s.pct + '%"></div></div><strong>' + s.pct + '%</strong></div></td></tr>';
    }).join('');
    document.getElementById('resultPositives').innerHTML = r.positives.map(x => '<li>' + stripEmoji(x) + '</li>').join('');
    document.getElementById('resultSolutions').innerHTML = r.solutions.map(x => '<li>' + stripEmoji(x) + '</li>').join('');

    document.getElementById('resultDetailTable').innerHTML = D.HABITS.map((h, idx) => {
      const hv = (entry.habits && entry.habits[h.key]) || {};
      const doneList = getHabitItems(h, entry.religion).map((t, i) => ((hv.items || {})[i] === 'done' ? (i + 1) + '. ' + t : '')).filter(Boolean);
      return '<tr><td>' + (idx + 1) + '</td><td><strong>' + h.emoji + ' ' + h.name + '</strong>' +
        (doneList.length ? '<div class="small text-success mt-1">' + doneList.map(esc).join('<br>') + '</div>' : '<div class="small text-muted mt-1">Belum ada kegiatan dicentang Dilakukan</div>') +
        '</td><td class="small">' + esc(hv.note || '-') + '</td><td class="small">' + esc(hv.suggestion || '-') + '</td></tr>';
    }).join('');
    document.getElementById('resultParentRef').innerHTML = parentReflectionTexts(entry)
      ? '<div class="small">' + esc(parentReflectionTexts(entry)).replace(/\n/g, '<br>') + '</div>' : '<span class="text-muted small">Tidak diisi</span>';
    document.getElementById('resultCommitment').innerHTML = (entry.reflections.commitment || '').trim()
      ? '<div class="small">' + esc(entry.reflections.commitment).replace(/\n/g, '<br>') + '</div>' : '<span class="text-muted small">Tidak diisi</span>';
    document.getElementById('resultStudentRef').innerHTML = (entry.reflections.student || '').trim()
      ? '<div class="small">' + esc(entry.reflections.student).replace(/\n/g, '<br>') + '</div>' : '<span class="text-muted small">Tidak diisi</span>';
  }
  function waMessage(entry) {
    const r = entry.result;
    const lines = [
      '*LAPORAN JURNAL 7 KEBIASAAN ANAK INDONESIA HEBAT*',
      'SD Negeri 2 Bulurejo · Kelas 2',
      '',
      'Nama Siswa: ' + entry.studentName,
      'Nama Orang Tua/Wali: ' + (entry.parentName || '-'),
      'Tanggal: ' + entry.dayName,
      'Timestamp: ' + formatTimestamp(entry.timestamp),
      'Nilai Akhir: ' + r.percent + '% (' + r.criteria + ')',
      '',
      '*Rekap 7 Kebiasaan:*'
    ];
    D.HABITS.forEach(h => { const s = r.habitStats[h.key]; lines.push('• ' + h.name + ': ' + s.done + '/' + s.total + ' (' + s.pct + '%)'); });
    lines.push('', '*Respon Positif:*');
    r.positives.slice(0, 3).forEach(x => lines.push('• ' + stripEmoji(x)));
    lines.push('', '*Solusi:*');
    r.solutions.slice(0, 3).forEach(x => lines.push('• ' + stripEmoji(x)));
    if ((entry.reflections.commitment || '').trim()) lines.push('', '*Catatan & Komitmen Orang Tua:* ' + entry.reflections.commitment.trim());
    if ((entry.reflections.student || '').trim()) lines.push('*Refleksi Siswa:* ' + entry.reflections.student.trim());
    lines.push('', 'Dikirim melalui Jurnal 7 Kebiasaan Anak Indonesia Hebat (Offline).');
    return lines.join('\n');
  }
  function saveEntryToDB(entry) {
    const saved = Object.assign({}, entry, { draft: false, id: uid() });
    const idx = db.entries.findIndex(e => e.studentId === saved.studentId && e.date === saved.date);
    if (idx >= 0) { saved.id = db.entries[idx].id; db.entries[idx] = saved; }
    else db.entries.push(saved);
    db.entries.sort((a, b) => (a.date + a.timestamp).localeCompare(b.date + b.timestamp));
    saveDB();
    return saved;
  }
  function waNumber() { return String(settings().whatsapp || '083110613677').replace(/\D/g, ''); }
  function sendToWhatsapp() {
    if (!requireParent()) return;
    if (!hasAnyAnswer(draft)) { toast('Isi jurnal terlebih dahulu sebelum mengirim.', true); return; }
    const entry = buildEntryFromDraft(draft);
    saveEntryToDB(entry);
    clearDraft(session.studentId);
    draft = createBlankDraft();
    saveDraft();
    const url = 'https://wa.me/62' + waNumber().replace(/^0/, '') + '?text=' + encodeURIComponent(waMessage(entry));
    toast('Jurnal berhasil disimpan di perangkat. Membuka WhatsApp untuk mengirim ke guru...');
    window.open(url, '_blank', 'noopener');
    renderDashboard();
  }

  /* ==================== LAPORAN: DATA & PREVIEW ==================== */
  function getReportEntries(period) {
    if (!session || session.role !== 'parent') return [];
    const all = db.entries.filter(e => e.studentId === session.studentId).map(e => Object.assign({}, e, { draft: false }));
    const d = draft || loadDraft(session.studentId);
    if (hasAnyAnswer(d)) {
      const de = buildEntryFromDraft(d);
      const idx = all.findIndex(e => e.date === de.date);
      if (idx >= 0) all[idx] = de; else all.push(de);
    }
    all.sort((a, b) => (a.date + a.timestamp).localeCompare(b.date + b.timestamp));
    if (period === 'today') {
      const cur = buildEntryFromDraft(d || createBlankDraft());
      return hasAnyAnswer(d) ? [cur] : [];
    }
    if (period === 'month') return all.filter(e => monthKey(e.date) === currentMonthKey());
    return all;
  }
  function reportKopHTML() {
    const s = settings();
    return '<div class="kop-preview kop-live">' +
      '<div class="kop-logos"><img src="' + esc(s.logoLeft) + '" alt="Logo Kabupaten Tanah Bumbu">' +
      '<div class="flex-grow-1"><h4>' + esc(s.kopLine1) + '</h4><h5>' + esc(s.kopLine2) + '</h5>' +
      '<h4>' + esc(s.kopLine3) + '</h4><p class="small">' + esc(s.kopAddress) + '</p></div>' +
      '<img src="' + esc(s.logoRight) + '" alt="Logo SD Negeri 2 Bulurejo"></div></div>';
  }
  function renderReportPreview() {
    if (!requireParent()) return;
    const st = session ? getStudent(session.studentId) : null;
    const s = settings();
    const periodEl = document.getElementById('reportPeriod');
    const period = periodEl ? periodEl.value : 'today';
    const entries = getReportEntries(period);
    const e0 = entries[entries.length - 1] || buildEntryFromDraft(draft || createBlankDraft());
    const birth = [st && st.birthPlace, st && st.birthDate].filter(Boolean).join(', ') || '-';
    const ident = [
      ['Nama Siswa', st ? st.name : '-'], ['NIPD', st ? st.nipd : '-'],
      ['JK', st ? st.jk : '-'], ['NISN', st && st.nisn ? st.nisn : '-'],
      ['Tempat & Tanggal Lahir', birth], ['Agama', st && st.religion ? st.religion : (draft ? draft.religion : '-')],
      ['Nama Ayah', st && st.father ? st.father : '-'], ['Kelas', st ? st.className : '2'],
      ['Nama Orang Tua / Wali', session ? session.parentName : '-'],
      ['Periode Laporan', period === 'today' ? 'Jurnal Hari Ini (' + (e0.dayName || '-') + ')' : period === 'month' ? 'Bulan ' + prettyMonth(currentMonthKey()) : 'Semua Jurnal Tercatat']
    ];
    let html = reportKopHTML() +
      '<h5 class="text-center fw-bold mt-3 mb-1">LAPORAN JURNAL 7 KEBIASAAN ANAK INDONESIA HEBAT</h5>' +
      '<p class="text-center small text-muted mb-3">' + esc(s.kopLine3) + ' · Tahun Pelajaran 2026/2027</p>' +
      '<div class="report-section-title">Bagian Identitas Siswa</div>' +
      '<table class="table table-bordered table-sm"><tbody>' +
      ident.map(r => '<tr><th style="width:32%;background:#f3f8f5">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>').join('') +
      '</tbody></table>';
    if (!entries.length) {
      html += '<div class="alert alert-info mt-3">Belum ada jurnal untuk periode ini. Isi Jurnal Bimbingan terlebih dahulu.</div>';
    } else {
      html += '<div class="report-section-title">Bagian 1 — Rekap Detail Input Jurnal Bimbingan</div>' +
        '<div class="table-responsive"><table class="table table-bordered table-sm"><thead><tr>' +
        '<th>No</th><th>Bulan</th><th>Tanggal</th><th>Timestamp</th><th>7 Habits</th><th>Refleksi Orang Tua</th><th>Catatan &amp; Komitmen Pendampingan Orang Tua</th><th>Refleksi Siswa</th>' +
        '</tr></thead><tbody>';
      let no = 1;
      entries.forEach(entry => {
        const refText = parentReflectionTexts(entry);
        const commit = [entry.reflections.commitment, ...D.HABITS.map(h => (entry.habits[h.key] || {}).note), ...D.HABITS.map(h => (entry.habits[h.key] || {}).suggestion)].filter(Boolean).join('\n');
        D.HABITS.forEach((h, hi) => {
          const g = D.REFLECTIONS[hi];
          const gRef = (entry.reflections.parent[g.key] || []).map(i => stripEmoji(TONE[g.options[i].tone]) + ' ' + g.options[i].text).join('\n');
          html += '<tr><td>' + no++ + '</td><td>' + esc(prettyMonth(monthKey(entry.date))) + '</td><td>' + esc(entry.date) + '</td>' +
            '<td class="small">' + esc(formatTimestamp(entry.timestamp)) + '</td>' +
            '<td class="small" style="white-space:pre-line">' + esc(habitSummaryText(entry, h)) + '</td>' +
            '<td class="small" style="white-space:pre-line">' + esc(gRef || '-') + '</td>' +
            '<td class="small" style="white-space:pre-line">' + esc(commit || '-') + '</td>' +
            '<td class="small" style="white-space:pre-line">' + esc((entry.reflections.student || '-') + (hi === 0 && entry.reflections.commitment ? '\nKomitmen: ' + entry.reflections.commitment : '')) + '</td></tr>';
        });
      });
      html += '</tbody></table></div>';
      html += '<div class="report-section-title">Bagian 2 — Rekap Analisis Hasil &amp; Review</div>' +
        '<div class="table-responsive"><table class="table table-bordered table-sm"><thead><tr><th>Respon Positif / Dukungan Moral</th><th>Solusi</th><th>Nilai Akhir</th></tr></thead><tbody>';
      entries.forEach(entry => {
        const r = entry.result || computeResult(entry);
        html += '<tr><td class="small" style="white-space:pre-line">' + esc(r.positives.map(stripEmoji).join('\n• ')) + '</td>' +
          '<td class="small" style="white-space:pre-line">' + esc(r.solutions.map(stripEmoji).join('\n• ')) + '</td>' +
          '<td class="text-center"><strong>' + r.percent + '%</strong><br>' + esc(r.criteria) + '</td></tr>';
      });
      html += '</tbody></table></div>';
    }
    html += '<div class="signature-row"><div class="signature-box"><div>Orang Tua / Wali</div><div class="signature-line"></div>' +
      '<div><strong>' + esc(session.parentName || (st ? st.father : '')) + '</strong></div></div>' +
      '<div class="signature-box"><div>' + esc(s.teacherRole) + '</div><div class="signature-line"></div>' +
      '<div><strong>' + esc(s.teacherName) + '</strong><br>NIP. ' + esc(s.teacherNip) + '</div></div></div>';
    document.getElementById('reportPreview').innerHTML = html;
  }

  /* ==================== PDF EXPORT (jsPDF, OFFLINE) ==================== */
  function pdfClean(s) {
    return stripEmoji(String(s == null ? '' : s)).replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-');
  }
  function exportPDF(entries) {
    if (!entries || !entries.length) { toast('Belum ada data jurnal untuk diunduh.', true); return; }
    if (!window.jspdf || !window.jspdf.jsPDF) { toast('Pustaka PDF tidak tersedia.', true); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const W = 297, H = 210, M = 10, UW = W - 2 * M;
    const s = settings();
    const st = session ? getStudent(session.studentId) : null;
    let y = M;

    function drawKop() {
      try {
        if (IMG.logoLeft) doc.addImage(IMG.logoLeft, IMG.logoLeft.startsWith('data:image/png') ? 'PNG' : 'JPEG', M, M, 24, 26);
        if (IMG.logoRight) doc.addImage(IMG.logoRight, IMG.logoRight.startsWith('data:image/png') ? 'PNG' : 'JPEG', W - M - 24, M, 24, 26);
      } catch (e) {}
      doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
      doc.text(pdfClean(s.kopLine1), W / 2, M + 7, { align: 'center' });
      doc.setFontSize(10); doc.text(pdfClean(s.kopLine2), W / 2, M + 13, { align: 'center' });
      doc.setFontSize(12); doc.text(pdfClean(s.kopLine3), W / 2, M + 19, { align: 'center' });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
      doc.text(pdfClean(s.kopAddress), W / 2, M + 24, { align: 'center' });
      y = M + 30;
      doc.setLineWidth(0.8); doc.line(M, y, W - M, y);
      doc.setLineWidth(0.3); doc.line(M, y + 1.4, W - M, y + 1.4);
      y += 6;
    }
    function ensure(need) {
      if (y + need > H - M - 8) {
        doc.addPage(); y = M; drawKop();
      }
    }
    function heading(text) {
      ensure(10);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(10);
      doc.setTextColor(8, 61, 43);
      doc.text(pdfClean(text), M, y);
      y += 5;
      doc.setTextColor(0, 0, 0);
    }
    function para(text, size) {
      doc.setFont('helvetica', 'normal'); doc.setFontSize(size || 8.5);
      const lines = doc.splitTextToSize(pdfClean(text), UW);
      ensure(lines.length * 4 + 2);
      doc.text(lines, M, y); y += lines.length * 4 + 1;
    }
    function drawTable(headers, rows, widths, fontSize) {
      const fs = fontSize || 7;
      function headerRow() {
        ensure(9);
        doc.setFillColor(15, 107, 74); doc.rect(M, y, UW, 7, 'F');
        doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(fs);
        let x = M;
        headers.forEach((h, i) => {
          const lines = doc.splitTextToSize(pdfClean(h), widths[i] - 2);
          doc.text(lines, x + 1, y + 4.5);
          x += widths[i];
        });
        doc.setTextColor(0, 0, 0);
        y += 7;
      }
      headerRow();
      rows.forEach(row => {
        doc.setFont('helvetica', 'normal'); doc.setFontSize(fs);
        const wrapped = row.map((cell, i) => doc.splitTextToSize(pdfClean(cell), widths[i] - 2));
        const maxLines = Math.max.apply(null, wrapped.map(a => a.length));
        const rh = Math.max(7, maxLines * (fs * 0.52) + 3);
        if (y + rh > H - M - 8) { doc.addPage(); y = M; drawKop(); headerRow(); }
        doc.setDrawColor(190, 205, 196);
        doc.rect(M, y, UW, rh);
        let x = M;
        wrapped.forEach((lines, i) => {
          if (i > 0) doc.line(x, y, x, y + rh);
          doc.text(lines, x + 1, y + 3.4);
          x += widths[i];
        });
        y += rh;
      });
      y += 3;
    }

    drawKop();
    doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
    doc.text('LAPORAN JURNAL 7 KEBIASAAN ANAK INDONESIA HEBAT', W / 2, y, { align: 'center' });
    y += 5;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
    doc.text(pdfClean(s.kopLine3 + ' · Tahun Pelajaran 2026/2027'), W / 2, y, { align: 'center' });
    y += 6;

    heading('Bagian Identitas Siswa');
    const birth = [st && st.birthPlace, st && st.birthDate].filter(Boolean).join(', ') || '-';
    const identRows = [
      ['Nama Siswa', st ? st.name : '-', 'NIPD', st ? st.nipd : '-'],
      ['JK', st ? st.jk : '-', 'NISN', st && st.nisn ? st.nisn : '-'],
      ['Tempat & Tanggal Lahir', birth, 'Agama', st && st.religion ? st.religion : '-'],
      ['Nama Ayah', st && st.father ? st.father : '-', 'Kelas', st ? st.className : '2'],
      ['Nama Orang Tua / Wali', session ? session.parentName : '-', 'Jumlah Jurnal', String(entries.length)]
    ];
    identRows.forEach(r => {
      ensure(9);
      doc.setDrawColor(190, 205, 196); doc.rect(M, y, UW, 7);
      doc.line(M + 55, y, M + 55, y + 7); doc.line(M + 145, y, M + 145, y + 7); doc.line(M + 200, y, M + 200, y + 7);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8);
      doc.text(pdfClean(r[0]), M + 1, y + 4.6);
      doc.setFont('helvetica', 'normal');
      doc.text(doc.splitTextToSize(pdfClean(r[1]), 87)[0], M + 56, y + 4.6);
      doc.setFont('helvetica', 'bold'); doc.text(pdfClean(r[2]), M + 146, y + 4.6);
      doc.setFont('helvetica', 'normal'); doc.text(doc.splitTextToSize(pdfClean(r[3]), 94)[0], M + 201, y + 4.6);
      y += 7;
    });
    y += 2;

    heading('Bagian 1 - Rekap Detail Input Jurnal Bimbingan');
    const w1 = [8, 18, 17, 26, 92, 48, 44, 24];
    const rows1 = [];
    let no = 1;
    entries.forEach(entry => {
      const commit = [entry.reflections.commitment, ...D.HABITS.map(h => (entry.habits[h.key] || {}).note), ...D.HABITS.map(h => (entry.habits[h.key] || {}).suggestion)].filter(Boolean).join('\n');
      D.HABITS.forEach((h, hi) => {
        const g = D.REFLECTIONS[hi];
        const gRef = (entry.reflections.parent[g.key] || []).map(i => pdfClean(g.options[i].text)).join('\n- ');
        rows1.push([
          String(no++), prettyMonth(monthKey(entry.date)), entry.date, formatTimestamp(entry.timestamp),
          habitSummaryText(entry, h), gRef || '-', commit || '-',
          (entry.reflections.student || '-') + (hi === 0 && entry.reflections.commitment ? '\nKomitmen: ' + entry.reflections.commitment : '')
        ]);
      });
    });
    drawTable(['No', 'Bulan', 'Tanggal', 'Timestamp', '7 Habits', 'Refleksi Orang Tua', 'Catatan & Komitmen Pendampingan Orang Tua', 'Refleksi Siswa'], rows1, w1, 6.5);

    heading('Bagian 2 - Rekap Analisis Hasil & Review');
    const rows2 = entries.map(entry => {
      const r = entry.result || computeResult(entry);
      return [r.positives.map(x => '- ' + pdfClean(x)).join('\n'), r.solutions.map(x => '- ' + pdfClean(x)).join('\n'), r.percent + '%\n' + r.criteria];
    });
    drawTable(['Respon Positif / Dukungan Moral', 'Solusi', 'Nilai Akhir'], rows2, [145, 102, 30], 7);

    ensure(34);
    y += 4;
    const half = UW / 2;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    doc.text('Orang Tua / Wali', M + half / 2, y, { align: 'center' });
    doc.text(pdfClean(s.teacherRole), M + half + half / 2, y, { align: 'center' });
    doc.line(M + 20, y + 18, M + half - 20, y + 18);
    doc.line(M + half + 20, y + 18, W - M - 20, y + 18);
    doc.setFont('helvetica', 'bold');
    doc.text(pdfClean(session ? session.parentName : ''), M + half / 2, y + 22, { align: 'center' });
    doc.text(pdfClean(s.teacherName), M + half + half / 2, y + 22, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
    doc.text('NIP. ' + pdfClean(s.teacherNip), M + half + half / 2, y + 26, { align: 'center' });

    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++) {
      doc.setPage(p); doc.setFontSize(7); doc.setTextColor(90, 110, 100);
      doc.text('Jurnal 7 Kebiasaan Anak Indonesia Hebat · SD Negeri 2 Bulurejo · Halaman ' + p + '/' + pages, W / 2, H - 5, { align: 'center' });
      doc.setTextColor(0, 0, 0);
    }
    const fname = 'Laporan_Jurnal_7_Kebiasaan_' + (st ? st.name.replace(/\s+/g, '_') : 'Siswa') + '_' + todayISO() + '.pdf';
    doc.save(fname);
    toast('Laporan PDF berhasil diunduh: ' + fname);
  }

  /* ==================== EXCEL EXPORT (SheetJS, OFFLINE) ==================== */
  function exportExcel(entries) {
    if (!entries || !entries.length) { toast('Belum ada data jurnal untuk diunduh.', true); return; }
    if (!window.XLSX) { toast('Pustaka Excel tidak tersedia.', true); return; }
    const s = settings();
    const st = session ? getStudent(session.studentId) : null;
    const wb = XLSX.utils.book_new();
    const kopRows = [
      [s.kopLine1], [s.kopLine2], [s.kopLine3], [s.kopAddress], [],
      ['LAPORAN JURNAL 7 KEBIASAAN ANAK INDONESIA HEBAT'], []
    ];
    const birth = [st && st.birthPlace, st && st.birthDate].filter(Boolean).join(', ') || '-';
    const ident = [
      ['BAGIAN IDENTITAS SISWA'],
      ['Nama Siswa', st ? st.name : '-', 'NIPD', st ? st.nipd : '-'],
      ['JK', st ? st.jk : '-', 'NISN', st && st.nisn ? st.nisn : '-'],
      ['Tempat & Tanggal Lahir', birth, 'Agama', st && st.religion ? st.religion : '-'],
      ['Nama Ayah', st && st.father ? st.father : '-', 'Kelas', st ? st.className : '2'],
      ['Nama Orang Tua / Wali', session ? session.parentName : '-', 'Jumlah Jurnal', entries.length],
      [],
      ['Orang Tua / Wali', session ? session.parentName : '', '', s.teacherRole, s.teacherName, 'NIP. ' + s.teacherNip]
    ];
    const ws0 = XLSX.utils.aoa_to_sheet(kopRows.concat(ident));
    ws0['!cols'] = [{ wch: 42 }, { wch: 32 }, { wch: 20 }, { wch: 30 }, { wch: 18 }, { wch: 26 }];
    XLSX.utils.book_append_sheet(wb, ws0, 'Kop & Identitas');

    // Bagian 1
    const head1 = ['No', 'Bulan', 'Tanggal', 'Timestamp', '7 Habits', 'Refleksi Orang Tua', 'Catatan & Komitmen Pendampingan Orang Tua', 'Refleksi Siswa'];
    const rows1 = [kopRows.slice(0, 4).flat(), [], head1];
    let no = 1;
    entries.forEach(entry => {
      const commit = [entry.reflections.commitment, ...D.HABITS.map(h => (entry.habits[h.key] || {}).note), ...D.HABITS.map(h => (entry.habits[h.key] || {}).suggestion)].filter(Boolean).join('\n');
      D.HABITS.forEach((h, hi) => {
        const g = D.REFLECTIONS[hi];
        const gRef = (entry.reflections.parent[g.key] || []).map(i => pdfClean(g.options[i].text)).join('\n- ');
        rows1.push([no++, prettyMonth(monthKey(entry.date)), entry.date, formatTimestamp(entry.timestamp),
          habitSummaryText(entry, h), gRef || '-', commit || '-', entry.reflections.student || '-']);
      });
    });
    const ws1 = XLSX.utils.aoa_to_sheet(rows1);
    ws1['!cols'] = [{ wch: 6 }, { wch: 16 }, { wch: 13 }, { wch: 20 }, { wch: 80 }, { wch: 55 }, { wch: 50 }, { wch: 40 }];
    XLSX.utils.book_append_sheet(wb, ws1, 'Bagian 1 - Rekap Detail');

    // Bagian 2
    const rows2 = [kopRows.slice(0, 4).flat(), [], ['Respon Positif / Dukungan Moral', 'Solusi', 'Nilai Akhir']];
    entries.forEach(entry => {
      const r = entry.result || computeResult(entry);
      rows2.push([r.positives.map(pdfClean).join('\n- '), r.solutions.map(pdfClean).join('\n- '), r.percent + '% (' + r.criteria + ')']);
    });
    const ws2 = XLSX.utils.aoa_to_sheet(rows2);
    ws2['!cols'] = [{ wch: 95 }, { wch: 95 }, { wch: 26 }];
    XLSX.utils.book_append_sheet(wb, ws2, 'Bagian 2 - Analisis & Review');

    // Detail Item
    const rows3 = [['No', 'Tanggal', 'Timestamp', 'Kebiasaan', 'No Item', 'Kegiatan', 'Status', 'Catatan Orang Tua', 'Saran / Masukan']];
    let n3 = 1;
    entries.forEach(entry => {
      D.HABITS.forEach(h => {
        const items = getHabitItems(h, entry.religion);
        const hv = (entry.habits && entry.habits[h.key]) || { items: {} };
        items.forEach((txt, i) => {
          const v = (hv.items || {})[i];
          rows3.push([n3++, entry.date, formatTimestamp(entry.timestamp), h.name, i + 1, txt,
            v === 'done' ? 'Dilakukan' : v === 'not' ? 'Tidak dilakukan' : v === 'unsure' ? 'Ragu-ragu' : 'Belum dicentang',
            hv.note || '', hv.suggestion || '']);
        });
      });
    });
    const ws3 = XLSX.utils.aoa_to_sheet(rows3);
    ws3['!cols'] = [{ wch: 6 }, { wch: 13 }, { wch: 20 }, { wch: 18 }, { wch: 9 }, { wch: 90 }, { wch: 20 }, { wch: 40 }, { wch: 40 }];
    XLSX.utils.book_append_sheet(wb, ws3, 'Detail Item Kegiatan');

    const fname = 'Laporan_Jurnal_7_Kebiasaan_' + (st ? st.name.replace(/\s+/g, '_') : 'Siswa') + '_' + todayISO() + '.xlsx';
    XLSX.writeFile(wb, fname);
    toast('Laporan Excel berhasil diunduh: ' + fname);
  }
  function printReport() {
    const preview = document.getElementById('reportPreview').cloneNode(true);
    const kop = preview.querySelector('.kop-preview');
    if (kop) kop.remove();
    document.getElementById('printReport').innerHTML = reportKopHTML() + preview.innerHTML;
    window.print();
  }

  /* ==================== GUIDE & FAQ ==================== */
  function renderGuide() {
    const fill = (id, arr, emojis) => {
      document.getElementById(id).innerHTML = arr.map((x, i) =>
        '<li>' + (emojis && emojis[i] ? '<strong>' + emojis[i] + '</strong> ' : '') + esc(x) + '</li>'
      ).join('');
    };
    fill('guideParentList', D.GUIDE_PARENT, ['❤', '💛', '💚', '💚', '💚', '🏆', '🏆', '🏆']);
    fill('guideAppList', D.GUIDE_APP, ['❤', '💛', '💚', '💚', '❤', '❤', '💛', '💛']);
    fill('guideJournalList', D.GUIDE_JOURNAL, ['❤', '💛', '🏆', '💚', '💚', '🏆']);
    fill('guideResultList', D.GUIDE_RESULT, ['💚', '🏆', '🏆', '🏆', '🏆', '🏆', '🏆']);
  }
  function renderFAQ() {
    document.getElementById('faqContainer').innerHTML = D.FAQ.map(g =>
      '<div class="faq-group-title">' + esc(g.group) + '</div>' +
      '<div class="accordion" id="faqAcc-' + g.group.replace(/\W/g, '') + '">' +
      g.items.map((it, i) =>
        '<div class="accordion-item"><h2 class="accordion-header"><button class="accordion-button' + (i === 0 ? '' : ' collapsed') + '" type="button" data-bs-toggle="collapse" ' +
        'data-bs-target="#faq-' + g.group.replace(/\W/g, '') + '-' + i + '">' + esc(it[0]) + '</button></h2>' +
        '<div id="faq-' + g.group.replace(/\W/g, '') + '-' + i + '" class="accordion-collapse collapse' + (i === 0 ? ' show' : '') + '" ' +
        'data-bs-parent="#faqAcc-' + g.group.replace(/\W/g, '') + '"><div class="accordion-body">' + esc(it[1]) + '</div></div></div>'
      ).join('') + '</div>'
    ).join('');
  }

  /* ==================== ADMIN ==================== */
  function renderAdmin() {
    if (!requireAdmin()) return;
    renderMonitor();
    renderStudentTable();
    fillSettingsForm();
  }
  function renderMonitor() {
    const q = (document.getElementById('monitorSearch').value || '').toLowerCase();
    const list = db.entries.slice().reverse().filter(e =>
      !q || (e.studentName || '').toLowerCase().includes(q) || (e.parentName || '').toLowerCase().includes(q)
    );
    const body = document.getElementById('monitorTable');
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Belum ada jurnal yang masuk dari orang tua siswa.</td></tr>';
      return;
    }
    body.innerHTML = list.map((e, i) => {
      const r = e.result || computeResult(e);
      return '<tr><td>' + (i + 1) + '</td><td class="small">' + esc(formatTimestamp(e.timestamp)) + '</td>' +
        '<td><strong>' + esc(e.studentName) + '</strong></td><td>' + esc(e.parentName || '-') + '</td>' +
        '<td>' + esc(e.dayName || dayName(e.date)) + '</td>' +
        '<td><span class="badge-pill ' + (r.percent >= 70 ? 'bg-emerald' : 'bg-silver') + '">' + r.percent + '% · ' + esc(r.criteria) + '</span></td>' +
        '<td class="text-nowrap"><button class="btn btn-sm btn-outline-hebat btn-detail-entry" data-id="' + esc(e.id) + '">👁 Detail</button> ' +
        '<button class="btn btn-sm btn-outline-danger btn-delete-entry" data-id="' + esc(e.id) + '">🗑</button></td></tr>';
    }).join('');
  }
  function showEntryDetail(id) {
    const e = db.entries.find(x => x.id === id);
    if (!e) return;
    const r = e.result || computeResult(e);
    let html = '<div class="row g-2 mb-3"><div class="col-md-6"><strong>Nama Siswa:</strong> ' + esc(e.studentName) +
      '<br><strong>Orang Tua:</strong> ' + esc(e.parentName || '-') + '<br><strong>Tanggal:</strong> ' + esc(e.dayName || '-') + '</div>' +
      '<div class="col-md-6"><strong>Timestamp:</strong> ' + esc(formatTimestamp(e.timestamp)) + '<br><strong>Nilai Akhir:</strong> ' + r.percent + '% (' + esc(r.criteria) + ')</div></div>' +
      '<h6>Rekap 7 Kebiasaan</h6><table class="table table-sm table-bordered"><thead><tr><th>Kebiasaan</th><th>Dilakukan</th><th>Tidak/Belum</th><th>Ragu</th><th>%</th></tr></thead><tbody>' +
      D.HABITS.map(h => { const x = r.habitStats[h.key]; return '<tr><td>' + h.emoji + ' ' + h.name + '</td><td>' + x.done + '</td><td>' + x.not + '</td><td>' + x.unsure + '</td><td>' + x.pct + '%</td></tr>'; }).join('') +
      '</tbody></table><h6 class="mt-3">Catatan &amp; Refleksi</h6>' +
      '<div class="mini-note mb-2"><strong>Refleksi Orang Tua:</strong><br>' + esc(parentReflectionTexts(e) || '-').replace(/\n/g, '<br>') + '</div>' +
      '<div class="mini-note mb-2"><strong>Catatan &amp; Komitmen:</strong><br>' + esc(e.reflections.commitment || '-').replace(/\n/g, '<br>') + '</div>' +
      '<div class="mini-note"><strong>Refleksi Siswa:</strong><br>' + esc(e.reflections.student || '-').replace(/\n/g, '<br>') + '</div>';
    D.HABITS.forEach(h => {
      const hv = (e.habits && e.habits[h.key]) || {};
      if (hv.note || hv.suggestion) html += '<div class="mini-note mt-2"><strong>' + h.name + ':</strong> ' + esc([hv.note, hv.suggestion].filter(Boolean).join(' | ')) + '</div>';
    });
    document.getElementById('entryModalBody').innerHTML = html;
    const modal = new bootstrap.Modal(document.getElementById('entryModal'));
    modal.show();
  }
  function renderStudentTable() {
    const q = (document.getElementById('studentSearch').value || '').toLowerCase();
    const list = db.students.filter(s => !q || (s.name + ' ' + s.nipd + ' ' + s.nisn + ' ' + s.father).toLowerCase().includes(q));
    document.getElementById('studentCountBadge').textContent = db.students.length + ' siswa';
    document.getElementById('studentTable').innerHTML = list.map(s =>
      '<tr><td>' + s.no + '</td><td><strong>' + esc(s.name) + '</strong></td><td>' + esc(s.nipd) + '</td><td>' + esc(s.jk) + '</td>' +
      '<td>' + esc(s.nisn || '-') + '</td><td>' + esc(s.birthPlace || '-') + '</td><td>' + esc(s.birthDate || '-') + '</td>' +
      '<td>' + esc(s.religion || '-') + '</td><td>' + esc(s.father || '-') + '</td><td>' + esc(s.className || '2') + '</td>' +
      '<td class="text-nowrap"><button class="btn btn-sm btn-outline-hebat btn-edit-student" data-id="' + esc(s.id) + '">✏️</button> ' +
      '<button class="btn btn-sm btn-outline-danger btn-delete-student" data-id="' + esc(s.id) + '">🗑</button></td></tr>'
    ).join('');
    populateStudentSelect();
  }
  function resetStudentForm() {
    document.getElementById('studentForm').reset();
    document.getElementById('studentEditId').value = '';
    document.getElementById('stClass').value = '2';
    document.getElementById('btnStudentSubmit').textContent = '💾 Simpan Siswa';
    document.getElementById('btnStudentCancel').classList.add('d-none');
  }
  function fillSettingsForm() {
    const s = settings();
    document.getElementById('setKop1').value = s.kopLine1;
    document.getElementById('setKop2').value = s.kopLine2;
    document.getElementById('setKop3').value = s.kopLine3;
    document.getElementById('setAddress').value = s.kopAddress;
    document.getElementById('setWa').value = s.whatsapp;
    document.getElementById('setTeacherName').value = s.teacherName;
    document.getElementById('setTeacherNip').value = s.teacherNip;
    document.getElementById('setParentPass').value = '';
    document.getElementById('setAdminPass').value = '';
  }
  function setupAdminEvents() {
    document.getElementById('adminTabs').addEventListener('click', e => {
      const b = e.target.closest('[data-admin-tab]');
      if (!b) return;
      const tab = b.getAttribute('data-admin-tab');
      document.querySelectorAll('#adminTabs .nav-link').forEach(x => x.classList.toggle('active', x === b));
      document.querySelectorAll('.admin-tab-panel').forEach(p => p.classList.toggle('d-none', p.getAttribute('data-admin-panel') !== tab));
    });
    document.getElementById('monitorSearch').addEventListener('input', renderMonitor);
    document.getElementById('btnRefreshMonitor').addEventListener('click', renderMonitor);
    document.getElementById('monitorTable').addEventListener('click', e => {
      const det = e.target.closest('.btn-detail-entry');
      const del = e.target.closest('.btn-delete-entry');
      if (det) showEntryDetail(det.getAttribute('data-id'));
      if (del && confirmDialog('Hapus jurnal ini dari pantauan?')) {
        db.entries = db.entries.filter(x => x.id !== del.getAttribute('data-id'));
        saveDB(); renderMonitor(); toast('Data jurnal dihapus.');
      }
    });
    document.getElementById('studentSearch').addEventListener('input', renderStudentTable);
    const relSel = document.getElementById('stReligion');
    relSel.innerHTML = D.RELIGIONS.map(r => '<option value="' + esc(r) + '">' + esc(r) + '</option>').join('');
    document.getElementById('studentForm').addEventListener('submit', e => {
      e.preventDefault();
      const editId = document.getElementById('studentEditId').value;
      const data = {
        no: Number(document.getElementById('stNo').value) || db.students.length + 1,
        name: document.getElementById('stName').value.trim().toUpperCase(),
        nipd: document.getElementById('stNipd').value.trim(),
        jk: document.getElementById('stJk').value,
        nisn: document.getElementById('stNisn').value.trim(),
        birthPlace: document.getElementById('stBirthPlace').value.trim().toUpperCase(),
        birthDate: document.getElementById('stBirthDate').value,
        religion: document.getElementById('stReligion').value,
        father: document.getElementById('stFather').value.trim().toUpperCase(),
        className: document.getElementById('stClass').value.trim() || '2'
      };
      if (!data.name) { toast('Nama siswa wajib diisi.', true); return; }
      if (editId) {
        const idx = db.students.findIndex(s => s.id === editId);
        if (idx >= 0) db.students[idx] = Object.assign({}, db.students[idx], data);
        toast('Data siswa diperbarui.');
      } else {
        data.id = 'S' + Date.now().toString(36);
        db.students.push(data);
        db.students.forEach((s, i) => { s.no = i + 1; });
        toast('Siswa baru ditambahkan.');
      }
      db.students.sort((a, b) => a.name.localeCompare(b.name));
      db.students.forEach((s, i) => { s.no = i + 1; });
      saveDB(); resetStudentForm(); renderStudentTable(); renderMonitor();
    });
    document.getElementById('btnStudentCancel').addEventListener('click', resetStudentForm);
    document.getElementById('studentTable').addEventListener('click', e => {
      const ed = e.target.closest('.btn-edit-student');
      const dl = e.target.closest('.btn-delete-student');
      if (ed) {
        const s = getStudent(ed.getAttribute('data-id'));
        if (!s) return;
        document.getElementById('studentEditId').value = s.id;
        document.getElementById('stNo').value = s.no;
        document.getElementById('stName').value = s.name;
        document.getElementById('stNipd').value = s.nipd || '';
        document.getElementById('stJk').value = s.jk || 'L';
        document.getElementById('stNisn').value = s.nisn || '';
        document.getElementById('stBirthPlace').value = s.birthPlace || '';
        document.getElementById('stBirthDate').value = s.birthDate || '';
        document.getElementById('stReligion').value = s.religion || 'Islam';
        document.getElementById('stFather').value = s.father || '';
        document.getElementById('stClass').value = s.className || '2';
        document.getElementById('btnStudentSubmit').textContent = '✏️ Update Siswa';
        document.getElementById('btnStudentCancel').classList.remove('d-none');
        document.getElementById('studentForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (dl) {
        const s = getStudent(dl.getAttribute('data-id'));
        if (!s) return;
        if (confirmDialog('Hapus siswa "' + s.name + '" dari daftar? Jurnal siswa ini juga akan dihapus.')) {
          db.students = db.students.filter(x => x.id !== s.id);
          db.entries = db.entries.filter(x => x.studentId !== s.id);
          db.students.forEach((x, i) => { x.no = i + 1; });
          saveDB(); renderStudentTable(); renderMonitor(); toast('Siswa dihapus.');
        }
      }
    });
    document.getElementById('settingsForm').addEventListener('submit', e => {
      e.preventDefault();
      const s = settings();
      s.kopLine1 = document.getElementById('setKop1').value.trim();
      s.kopLine2 = document.getElementById('setKop2').value.trim();
      s.kopLine3 = document.getElementById('setKop3').value.trim();
      s.kopAddress = document.getElementById('setAddress').value.trim();
      s.whatsapp = document.getElementById('setWa').value.trim();
      s.teacherName = document.getElementById('setTeacherName').value.trim();
      s.teacherNip = document.getElementById('setTeacherNip').value.trim();
      const np = document.getElementById('setParentPass').value;
      const na = document.getElementById('setAdminPass').value;
      if (np.trim()) s.parentPassHash = hashPass(np);
      if (na.trim()) s.adminPassHash = hashPass(na);
      saveDB(); fillSettingsForm(); updateSidebarUser();
      toast('Pengaturan kop surat & keamanan berhasil disimpan.');
    });
    document.getElementById('btnResetEntriesOnly').addEventListener('click', () => {
      if (!confirmDialog('Hapus SEMUA data jurnal bimbingan? Daftar siswa tetap dipertahankan.')) return;
      db.entries = [];
      Object.keys(localStorage).filter(k => k.startsWith(DRAFT_PREFIX)).forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
      if (session && session.role === 'parent') draft = createBlankDraft();
      saveDB(); renderMonitor(); renderDashboard();
      toast('Semua data jurnal telah dihapus.');
    });
    document.getElementById('btnResetAllData').addEventListener('click', () => {
      const ans = window.prompt('Ketik RESET (huruf besar) untuk mengonfirmasi penghapusan seluruh data siswa dan jurnal:');
      if (ans !== 'RESET') { toast('Reset dibatalkan.', true); return; }
      db = defaultDB();
      Object.keys(localStorage).filter(k => k.startsWith(DRAFT_PREFIX)).forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
      saveDB(); resetStudentForm(); renderStudentTable(); renderMonitor(); fillSettingsForm(); populateStudentSelect();
      toast('Seluruh data telah direset ke daftar siswa awal.');
    });
  }

  /* ==================== GLOBAL EVENTS ==================== */
  function setupGlobalEvents() {
    document.addEventListener('click', e => {
      const b = e.target.closest('.nav-item-btn[data-page]');
      if (b) showPage(b.getAttribute('data-page'));
    });
    document.getElementById('btnStartJournal').addEventListener('click', () => {
      if (session && session.role === 'parent') showPage('journal');
      else { toast('Silakan pilih siswa dan isi password terlebih dahulu.', true); document.getElementById('loginPanel').scrollIntoView({ behavior: 'smooth' }); }
    });
    document.getElementById('btnResetProgress').addEventListener('click', () => {
      if (!session) return;
      const mk = currentMonthKey();
      if (session.role === 'parent') {
        if (!confirmDialog('Reset progres bulan ' + prettyMonth(mk) + ' untuk siswa ' + session.studentName + '? Semua jurnal pada bulan ini akan dihapus.')) return;
        db.entries = db.entries.filter(e => !(e.studentId === session.studentId && monthKey(e.date) === mk));
        clearDraft(session.studentId); draft = createBlankDraft(); saveDraft();
      } else {
        if (!confirmDialog('Reset progres bulan ' + prettyMonth(mk) + ' untuk SELURUH siswa?')) return;
        db.entries = db.entries.filter(e => monthKey(e.date) !== mk);
        Object.keys(localStorage).filter(k => k.startsWith(DRAFT_PREFIX)).forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
      }
      saveDB(); renderDashboard(); toast('Progres bulan ' + prettyMonth(mk) + ' berhasil direset.');
    });
    ['btnSidebarSave', 'btnMobileSave'].forEach(id => document.getElementById(id).addEventListener('click', () => {
      if (session && session.role === 'parent') { saveDraft(); toast('Progres tersimpan di perangkat ini.'); }
      else toast('Masuk sebagai orang tua untuk menyimpan progres jurnal.');
    }));
    ['btnSidebarExit', 'btnMobileExit', 'btnJournalExit'].forEach(id => document.getElementById(id).addEventListener('click', logout));
    ['btnSaveAndExitJournal', 'btnSaveAndExitResult'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', saveAndExit);
    });
    document.getElementById('mobileStopNarration').addEventListener('click', () => {
      if (narrateKey) { stopNarration(); toast('Narasi dihentikan.'); }
      else toast('Tekan tombol 🔊 AI Narrator pada bagian yang ingin didengarkan.');
    });
    document.getElementById('btnSendWhatsapp').addEventListener('click', sendToWhatsapp);
    document.getElementById('btnCopyWa').addEventListener('click', () => {
      const entry = buildEntryFromDraft(draft || createBlankDraft());
      const txt = waMessage(entry);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => toast('Pesan WhatsApp berhasil disalin.')).catch(() => fallbackCopy(txt));
      } else fallbackCopy(txt);
    });
    function fallbackCopy(txt) {
      const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta);
      ta.select(); try { document.execCommand('copy'); toast('Pesan WhatsApp berhasil disalin.'); } catch (e) { toast('Gagal menyalin pesan.', true); }
      document.body.removeChild(ta);
    }
    const doPdf = () => exportPDF(getReportEntries('today'));
    const doExcel = () => exportExcel(getReportEntries('today'));
    document.getElementById('btnDownloadPdf').addEventListener('click', doPdf);
    document.getElementById('btnDownloadExcel').addEventListener('click', doExcel);
    document.getElementById('btnPrintReport').addEventListener('click', printReport);
    document.getElementById('btnReportPdf').addEventListener('click', () => {
      const p = document.getElementById('reportPeriod').value;
      exportPDF(getReportEntries(p));
    });
    document.getElementById('btnReportExcel').addEventListener('click', () => {
      const p = document.getElementById('reportPeriod').value;
      exportExcel(getReportEntries(p));
    });
  }

  /* ==================== INIT ==================== */
  function init() {
    db = loadDB();
    session = loadSession();
    if (session && session.role === 'parent') {
      if (!getStudent(session.studentId)) session = null;
      else {
        draft = loadDraft(session.studentId) || createBlankDraft();
        if (!session.parentName) {
          const st = getStudent(session.studentId);
          session.parentName = st && st.father ? st.father : '';
        }
      }
    }
    saveSession();
    document.getElementById('greetingText').textContent = D.GREETING;
    document.getElementById('reportPreview').insertAdjacentHTML('beforebegin',
      '<div class="d-flex flex-wrap align-items-center gap-2 mb-3"><label for="reportPeriod" class="fw-semibold small mb-0">Periode Laporan:</label>' +
      '<select id="reportPeriod" class="form-select form-select-sm" style="width:auto">' +
      '<option value="today">Jurnal Hari Ini</option><option value="month">Bulan Ini (' + prettyMonth(currentMonthKey()) + ')</option>' +
      '<option value="all">Semua Jurnal Tercatat</option></select></div>');
    document.getElementById('reportPeriod').addEventListener('change', renderReportPreview);
    initNarrator();
    setupLogin();
    setupJournalEvents();
    setupAdminEvents();
    setupGlobalEvents();
    renderGuide();
    renderFAQ();
    showPage(session ? (session.role === 'admin' ? 'admin' : 'dashboard') : 'dashboard');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
