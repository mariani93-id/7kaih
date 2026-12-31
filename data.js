/* =========================================================
   Jurnal 7 Kebiasaan Anak Indonesia Hebat — DATA STATIS
   Seluruh data tersimpan lokal (offline). Tidak ada CDN.
   ========================================================= */

window.J7K_DATA = (function () {
  const HABITS = [
    {
      key: 'bangunPagi',
      no: 1,
      name: 'Bangun Pagi',
      emoji: '🌅',
      color: '#f59e0b',
      intro: 'Bimbing anak bangun tepat waktu, menyapa keluarga, merapikan tempat tidur, dan menyiapkan perlengkapan sekolah dengan mandiri.',
      special: 'wakeTime',
      items: [
        'Memasang alarm atau jam weker sendiri agar terbiasa bangun tepat waktu',
        'Mematikan lampu kamar tidur',
        'Menyapa Ayah Bunda “Selamat Pagi”',
        'Membuka jendela dan gorden kamar untuk membiarkan udara segar dan cahaya matahari pagi masuk',
        'Merapikan tempat tidur sendiri (melipat selimut, menata bantal, dan merapikan seprai)',
        'Minum satu gelas air putih hangat atau suhu ruang untuk mengembalikan cairan tubuh',
        'Menaruh pakaian kotor di tempatnya',
        'Mandi pagi tepat waktu dan menggosok gigi dengan bersih',
        'Membantu orang tua menyapu lantai, teras atau halaman',
        'Menyiapkan dan mengecek ulang buku pelajaran serta perlengkapan sekolah ke dalam tas',
        'Mengenakan seragam sekolah secara mandiri dan rapi (memasang kancing, ikat pinggang, dan dasi sendiri)',
        'Menata rambut sendiri, dan menyiapkan sepatu serta kaus kaki sebelum berangkat',
        'Berpamitan dan mencium tangan orang tua dengan senyum serta salam sebelum melangkah keluar rumah'
      ]
    },
    {
      key: 'beribadah',
      no: 2,
      name: 'Beribadah',
      emoji: '🕌',
      color: '#0d9488',
      intro: 'Bimbing anak beribadah sesuai agama dan kepercayaan keluarga dengan penuh kasih, teladan, dan keteraturan.',
      special: 'religion',
      itemsByReligion: {
        Islam: [
          'Membiasakan membaca doa harian (sebelum dan sesudah makan)',
          'Membiasakan membaca doa harian (sebelum dan sesudah tidur)',
          'Membiasakan membaca doa harian (saat keluar rumah)',
          'Mengikuti atau membaca surah pendek dan belajar mengaji (Al-Qur’an atau Iqro) secara rutin',
          'Menghafal doa-doa pendek atau hadis sederhana tentang akhlak mulia',
          'Membiasakan bersedekah atau menyisihkan sebagian uang saku untuk kotak amal',
          'Mengikuti salat berjamaah bersama keluarga di rumah atau di masjid/musala terdekat',
          'Belajar berpuasa sunnah atau melatih puasa penuh saat bulan Ramadan sesuai kemampuan usia',
          'Mendengarkan kisah para nabi dan teladan sahabat untuk meniru perilaku baiknya',
          'Mengucapkan salam (Assalamu’alaikum), Bismillah sebelum beraktivitas, dan Alhamdulillah setelahnya',
          'Menjaga wudu dan kerapian pakaian ibadah (mukena, sarung, peci) serta menyimpannya kembali dengan rapi',
          'Melaksanakan salat fardu lima waktu tepat pada waktunya (terutama Subuh saat bangun pagi)'
        ],
        Kristen: [
          'Melaksanakan doa pagi dan doa malam secara rutin sebelum beraktivitas dan tidur',
          'Membaca renungan harian atau kisah-kisah dari Alkitab yang sesuai dengan usia anak',
          'Menghafal ayat-ayat emas (ayat hafalan) tentang kasih, kejujuran, dan pengampunan',
          'Rajin mengikuti ibadah Sekolah Minggu atau Perayaan Ekaristi bersama keluarga',
          'Menyanyikan lagu-lagu pujian rohani dengan penuh sukacita',
          'Membiasakan berdoa sebelum dan sesudah makan sebagai bentuk ucapan syukur',
          'Menyisihkan sebagian uang saku untuk persembahan atau aksi sosial di gereja',
          'Mengikuti latihan paduan suara anak atau kegiatan pelayanan kecil (seperti menjadi misdinar bagi Katolik)',
          'Membiasakan sikap saling memaafkan dan mengasihi teman serta anggota keluarga',
          'Menjaga ketenangan, sikap hormat, dan fokus selama ibadah berlangsung'
        ],
        Hindu: [
          'Melaksanakan Tri Sandhya (sembahyang tiga kali sehari: pagi, siang, dan sore)',
          'Membantu orang tua merangkai canang sari atau perlengkapan persembahyangan sederhana',
          'Melakukan matur sembah atau nyumbah di merajan (tempat suci keluarga) sebelum berangkat sekolah',
          'Mengucapkan salam Om Swastyastu saat bertemu orang lain dan Om Shanti, Shanti, Shanti Om saat mengakhiri pertemuan atau doa',
          'Membaca atau mendengarkan kisah epik bernilai moral seperti Ramayana atau Mahabharata',
          'Mempelajari dan melantunkan mantra-mantra pendek harian (seperti doa sebelum makan dan belajar)',
          'Menghormati orang tua dan guru (Guru Rupaka dan Guru Pengajian) dalam tutur kata dan tindakan',
          'Ikut menjaga kebersihan lingkungan pura atau tempat suci keluarga',
          'Berpartisipasi dalam persiapan hari raya keagamaan (seperti Galungan, Kuningan, atau Nyepi)',
          'Menerapkan nilai Tri Kaya Parisudha (berpikir, berkata, dan berbuat yang baik) dalam pergaulan sehari-hari'
        ],
        Buddha: [
          'Melaksanakan Puja Bakti sederhana di altar rumah pada pagi dan malam hari',
          'Melakukan Namaskara (bersujud dengan hormat) kepada Triratna dan orang tua',
          'Mengucapkan salam Namo Buddhaya dengan sikap tangan anjali saat bertemu',
          'Melakukan latihan meditasi kesadaran napas (Anapanasati) selama beberapa menit untuk melatih fokus dan ketenangan',
          'Rajin mengikuti Sekolah Minggu Buddha (SMB) di vihara atau cetiya',
          'Membiasakan berdana (berbagi makanan, mainan, atau uang saku) dengan tulus kepada sesama',
          'Membaca atau mendengarkan cerita Jataka untuk belajar tentang kebijaksanaan dan belas kasih',
          'Melafalkan paritta atau doa pendek sebelum makan dan sebelum tidur',
          'Melatih Metta (cinta kasih) dengan menyayangi hewan peliharaan dan tidak menyakiti makhluk hidup lain',
          'Menjaga ketenangan batin dan membiasakan ucapan yang jujur serta lembut'
        ],
        Kaharingan: [
          'Melaksanakan doa syukur atau bapalas/manyampi sederhana menghadap Ranying Hatalla Langit bersama orang tua sebelum beraktivitas',
          'Membiasakan diri mengucapkan salam dan ungkapan hormat dalam bahasa daerah serta menghargai tetua adat',
          'Menghormati alam sekitar (hutan, sungai, dan tanah) karena merupakan bagian dari harmoni kehidupan dan ciptaan Sang Pencipta',
          'Ikut serta bersama keluarga dalam upacara atau ritual adat sederhana di balai basarah atau rumah',
          'Mendengarkan petuah dan kisah-kisah leluhur (tetek tatum atau cerita rakyat Dayak) tentang nilai kejujuran dan gotong royong',
          'Membantu orang tua menyiapkan perlengkapan ritual atau sesaji sederhana dari hasil alam',
          'Menjaga kebersihan lingkungan rumah dan halaman agar selaras dengan alam dan leluhur',
          'Mengikuti pembelajaran di Balai Basarah atau kelompok belajar keagamaan Kaharingan',
          'Membiasakan berdoa sebelum makan sebagai bentuk terima kasih atas berkah panen dan rezeki',
          'Menjunjung tinggi sikap belom bahadat (hidup beradat dan beretika) dalam bergaul dengan teman dan keluarga'
        ]
      }
    },
    {
      key: 'berolahraga',
      no: 3,
      name: 'Berolahraga',
      emoji: '🏃',
      color: '#10b981',
      intro: 'Ajak anak bergerak aktif minimal 15 menit setiap hari agar tubuh sehat, kuat, dan penuh semangat.',
      items: [
        'Melakukan peregangan otot ringan (stretching) selama 5–10 menit setelah bangun pagi',
        'Berjalan kaki atau bersepeda ke sekolah (jika jaraknya aman dan memungkinkan)',
        'Mengikuti Senam Anak Indonesia Hebat atau senam irama bersama di sekolah',
        'Bermain permainan tradisional yang aktif bergerak, seperti lompat tali, gobak sodor, atau petak umpet, dan lainnya',
        'Berlatih lari pagi atau jogging santai di sekitar rumah',
        'Melakukan latihan keseimbangan dan kekuatan ringan seperti berdiri di 1 kaki atau melompat di tempat',
        'Berjalan-jalan sore di sekitar lingkungan rumah',
        'Bermain olahraga bersama teman di sore hari',
        'Mengikuti kegiatan olahraga sekolah'
      ]
    },
    {
      key: 'makanSehat',
      no: 4,
      name: 'Makan Sehat',
      emoji: '🥗',
      color: '#84cc16',
      intro: 'Sediakan menu bergizi seimbang, biasakan makan tepat waktu, minum air putih, dan hindari gangguan layar saat makan.',
      items: [
        'Sarapan dengan menu bergizi seimbang (karbohidrat: nasi, ubi, jagung; protein: lauk pauk; sayuran, atau buah minimal 2 jenis) sebelum berangkat sekolah',
        'Membiasakan minum air putih minimal 6–8 gelas sehari',
        'Mengurangi minuman kemasan yang berasa manis',
        'Menghabiskan porsi sayuran (seperti bayam, wortel, brokoli, atau sup) yang sudah disiapkan di piring',
        'Mengonsumsi buah-buahan segar sebagai camilan sehat di sela waktu belajar',
        'Membawa bekal makanan buatan rumah ke sekolah untuk memastikan kebersihan dan nutrisinya',
        'Mengunyah makanan secara perlahan, dan mulut ditutup saat mengunyah',
        'Tidak makan sambil menonton gawai/televisi',
        'Mencuci tangan pakai sabun dengan air mengalir sebelum dan sesudah makan',
        'Mengurangi konsumsi makanan cepat saji (junk food), keripik berpenyedap tinggi, dan permen berlebihan',
        'Membiasakan makan tepat waktu pada pagi, siang, dan malam hari',
        'Tidak menyisakan makanan yang disiapkan atau mengambil makanan secukupnya'
      ]
    },
    {
      key: 'gemarBelajar',
      no: 5,
      name: 'Gemar Belajar',
      emoji: '📚',
      color: '#3b82f6',
      intro: 'Tumbuhkan rasa ingin tahu dengan membaca setiap hari, jadwal belajar yang disiplin, dan keberanian bertanya.',
      items: [
        'Membaca buku pelajaran, buku cerita, ensiklopedia anak, atau komik edukasi minimal 15 menit setiap hari',
        'Membuat jadwal belajar harian di rumah dan berusaha mematuhinya dengan disiplin',
        'Mengerjakan pekerjaan rumah (PR) secara mandiri terlebih dahulu sebelum meminta bantuan orang tua',
        'Mengulas kembali buku catatan pelajaran sekolah pada sore atau malam hari',
        'Berani bertanya kepada guru atau orang tua ketika menemukan materi pelajaran yang belum dipahami',
        'Mencatat hal-hal baru atau kosakata baru yang ditemukan saat membaca buku',
        'Memanfaatkan waktu luang untuk menonton video edukasi, dokumenter alam, atau belajar keterampilan baru',
        'Melakukan eksperimen sains sederhana di rumah atau membuat prakarya dari barang bekas',
        'Melatih hobi yang mengasah otak dan kreativitas, seperti bermain catur, puzzle, menggambar, atau menulis cerita pendek',
        'Mengikuti kelompok belajar atau berdiskusi bersama teman'
      ]
    },
    {
      key: 'bermasyarakat',
      no: 6,
      name: 'Bermasyarakat',
      emoji: '🤝',
      color: '#8b5cf6',
      intro: 'Bimbing anak ramah, sopan, peduli, berbagi, dan menjaga lingkungan bersama teman serta tetangga.',
      items: [
        'Menyapa dan tersenyum saat berpapasan dengan tetangga, guru, dan orang yang lebih tua',
        'Mengikuti kegiatan kerja bakti membersihkan lingkungan rumah, selokan, atau taman bermain bersama warga',
        'Membantu teman yang sedang kesulitan, misalnya meminjamkan alat tulis atau menjelaskan pelajaran',
        'Membiasakan mengucapkan tiga kata ajaib: Tolong, Maaf, dan Terima Kasih',
        'Berbagi makanan, mainan, atau buku bacaan kepada teman maupun saudara',
        'Menjenguk teman atau tetangga yang sedang sakit bersama orang tua',
        'Membuang sampah pada tempatnya dan menjaga fasilitas umum (taman, sekolah, pasar, puskesmas, halte, toilet umum) agar tidak rusak',
        'Bermain bersama teman tanpa membeda-bedakan suku, agama, ras, atau latar belakang ekonomi',
        'Mengikuti kegiatan positif di lingkungan sekitar seperti karang taruna cilik, pramuka, atau peringatan hari kemerdekaan',
        'Mendengarkan dengan sopan saat orang lain sedang berbicara dan tidak memotong pembicaraan'
      ]
    },
    {
      key: 'tidurCepat',
      no: 7,
      name: 'Tidur Cepat',
      emoji: '🌙',
      color: '#6366f1',
      intro: 'Biasakan tidur tepat waktu dengan suasana tenang, bebas layar 1 jam sebelum tidur, dan istirahat 8–10 jam.',
      items: [
        'Menghentikan penggunaan gawai (HP, tablet, TV, atau komputer) minimal 1 jam sebelum waktu tidur',
        'Merapikan buku pelajaran, mainan, dan meja belajar sebelum naik ke tempat tidur',
        'Menggosok gigi dan mencuci kaki serta tangan dengan bersih sebelum tidur',
        'Berganti pakaian menggunakan piyama atau baju tidur yang bersih dan nyaman',
        'Memilih aktivitas yang menenangkan sebelum tidur, seperti membaca buku cerita atau mendengarkan dongeng dari orang tua',
        'Mematikan lampu utama kamar atau menggantinya dengan lampu tidur yang redup agar tubuh cepat rileks',
        'Memastikan suasana kamar sejuk, tenang, dan tidak bising',
        'Berdoa bersama orang tua atau secara mandiri sebagai ungkapan syukur atas hari yang telah dilalui',
        'Berpamitan dan mengucapkan selamat malam kepada orang tua serta anggota keluarga lainnya',
        'Membiasakan naik ke tempat tidur tepat waktu (sekitar pukul 20.00–21.00) agar tubuh mendapatkan waktu istirahat ideal 8–10 jam'
      ]
    }
  ];

  const RELIGIONS = ['Islam', 'Kristen', 'Hindu', 'Buddha', 'Kaharingan'];

  const REFLECTIONS = [
    {
      key: 'bangunPagi', label: '1. Bangun Pagi', options: [
        { tone: 'heart', text: 'Saya membangunkan anak dengan lembut, tanpa berteriak atau memarahi.' },
        { tone: 'yellow', text: 'Saya memberi contoh dengan ikut bangun lebih awal dan merapikan tempat tidur.' },
        { tone: 'green', text: 'Saya mengurangi bimbingan, anak sudah terbiasa melakukan sebagian kegiatan bangun pagi.' },
        { tone: 'trophy', text: 'Saya tidak lagi membimbing. Anak sudah membudaya melakukan seluruh kegiatan bangun pagi.' }
      ]
    },
    {
      key: 'beribadah', label: '2. Beribadah', options: [
        { tone: 'heart', text: 'Saya mendampingi dan mengingatkan anak beribadah sesuai agama/kepercayaannya dengan penuh kasih.' },
        { tone: 'yellow', text: 'Saya menjadi teladan dalam berdoa, bersyukur, dan bertutur kata santun di rumah.' },
        { tone: 'green', text: 'Saya mengurangi bimbingan, anak sudah terbiasa melakukan sebagian kegiatan beribadah.' },
        { tone: 'trophy', text: 'Saya tidak lagi membimbing. Anak sudah membudaya melakukan seluruh kegiatan beribadah mandiri.' }
      ]
    },
    {
      key: 'berolahraga', label: '3. Berolahraga', options: [
        { tone: 'heart', text: 'Saya mengajak/memfasilitasi anak untuk bergerak aktif minimal 15 menit hari ini.' },
        { tone: 'yellow', text: 'Saya memberi apresiasi saat anak mau bermain aktif di luar atau berolahraga.' },
        { tone: 'green', text: 'Saya mengurangi bimbingan, anak sudah terbiasa melakukan sebagian kegiatan berolahraga.' },
        { tone: 'trophy', text: 'Saya tidak lagi membimbing. Anak sudah membudaya melakukan seluruh kegiatan berolahraga.' }
      ]
    },
    {
      key: 'makanSehat', label: '4. Makan Sehat', options: [
        { tone: 'heart', text: 'Saya menyediakan makanan bergizi seimbang dan membatasi camilan tidak sehat.' },
        { tone: 'yellow', text: 'Saya menemani anak makan bersama tanpa gangguan layar gawai atau televisi.' },
        { tone: 'green', text: 'Saya mengurangi bimbingan, anak sudah terbiasa melakukan sebagian kegiatan makan sehat.' },
        { tone: 'trophy', text: 'Saya tidak lagi membimbing. Anak sudah membudaya melakukan seluruh kegiatan makan sehat.' }
      ]
    },
    {
      key: 'gemarBelajar', label: '5. Gemar Belajar', options: [
        { tone: 'heart', text: 'Saya menyediakan waktu dan tempat yang nyaman untuk anak belajar/membaca buku.' },
        { tone: 'yellow', text: 'Saya mendengarkan cerita anak tentang hal baru/hal lain yang ia pelajari di sekolah hari ini.' },
        { tone: 'green', text: 'Saya mengurangi bimbingan, anak sudah terbiasa melakukan sebagian kegiatan belajar mandiri.' },
        { tone: 'trophy', text: 'Saya tidak lagi membimbing. Anak sudah membudaya melakukan seluruh kegiatan belajar secara mandiri.' }
      ]
    },
    {
      key: 'bermasyarakat', label: '6. Bermasyarakat', options: [
        { tone: 'heart', text: 'Saya mencontohkan penggunaan kata Tolong, Maaf, dan Terima Kasih saat berinteraksi dengan anak.' },
        { tone: 'yellow', text: 'Saya mendorong anak untuk berbagi, peduli, dan ramah kepada tetangga atau teman.' },
        { tone: 'green', text: 'Saya mengurangi bimbingan, anak sudah terbiasa melakukan sebagian kegiatan bermasyarakat.' },
        { tone: 'trophy', text: 'Saya tidak lagi membimbing. Anak sudah membudaya melakukan seluruh kegiatan bermasyarakat.' }
      ]
    },
    {
      key: 'tidurCepat', label: '7. Tidur Cepat', options: [
        { tone: 'heart', text: 'Saya konsisten menerapkan aturan bebas layar (gawai/TV) 1 jam sebelum waktu tidur anak.' },
        { tone: 'yellow', text: 'Saya mengantar anak tidur dengan suasana tenang (bercerita, dongeng, mengobrol ringan, atau berdoa).' },
        { tone: 'green', text: 'Saya mengurangi bimbingan, anak sudah terbiasa melakukan sebagian kegiatan tidur cepat.' },
        { tone: 'trophy', text: 'Saya tidak lagi membimbing. Anak sudah membudaya melakukan seluruh kegiatan tidur cepat.' }
      ]
    }
  ];

  const STUDENTS_SEED = [
    ['AHMAD MAULANA', '1426', 'L', '3188858330', 'Tanah Bumbu', '2018-05-28', 'Islam', 'AMIRUDIN'],
    ['AISHA HANI VARASYDA', '1394', 'P', '3180173035', 'TANAH BUMBU', '2018-10-03', 'Islam', 'MARIMAN'],
    ['ALMAHYRA AFIA NADIFA', '1395', 'P', '3186782678', 'TANAH BUMBU', '2018-10-30', 'Islam', 'GUNTARI'],
    ['ANDRA GHOFAR RAMAHDAN', '1396', 'L', '3197755564', 'TANAH BUMBU', '2019-05-14', 'Islam', 'ADE SUNANDAR'],
    ['AQILA PUTRI RAMADHANI', '1397', 'P', '3192713252', 'TANAH BUMBU', '2019-05-29', 'Islam', 'NGATERI'],
    ['ARYA ADIS SANJAYA', '1398', 'L', '3186725713', 'TANAH BUMBU', '2018-10-09', 'Islam', 'SUNARYO'],
    ['AULIA IZZATUNISSA', '1399', 'P', '3189784364', 'TANAH BUMBU', '2018-10-01', 'Islam', 'MUHAMMAD NURKHOLIS'],
    ['BINTANG CAISAR RADITYA', '1400', 'L', '3186737920', 'TANAH BUMBU', '2018-09-24', 'Islam', 'SUYADI'],
    ['CHELSEA DEA ARSILA', '1401', 'P', '3183006966', 'PURBALINGGA', '2018-10-29', 'Islam', 'KHUSNAN FAUZI'],
    ['DARA NADHIRA SYAFIRA', '1402', 'P', '3180860361', 'TANAH BUMBU', '2018-08-31', 'Islam', 'DARIYANTO'],
    ['DARWIN GIBRAN PRANATA', '1403', 'L', '3198981262', 'TANAH BUMBU', '2019-01-17', 'Islam', 'DARIANTO'],
    ['HANA HUMAIRAH', '1404', 'P', '3184729830', 'TANAH BUMBU', '2018-08-29', 'Islam', 'YONI SEPTIANTO'],
    ['KAMELIA SAAFIA PUTRI', '1405', 'P', '3183994158', 'TANAH BUMBU', '2018-10-29', 'Islam', 'MISYOTO'],
    ['KHANZA AZALEA HUMAIRA HIDAYAT', '1406', 'P', '3183509066', 'TANAH BUMBU', '2018-09-12', 'Islam', 'HANDRI MARWAN HIDAYAT'],
    ['MUHAMMAD ALINDRA LESMANA', '1407', 'L', '3186235946', 'TANAH BUMBU', '2018-08-03', 'Islam', 'ROBBY INDRA LESMANA'],
    ['MUHAMMAD KENZO NURLUTFAN', '1408', 'L', '3198679428', 'TANAH BUMBU', '2019-01-09', 'Islam', 'MUHAMMAD NUR SAID'],
    ['NURAZ GAZWAN', '1409', 'L', '3181607896', 'TANAH BUMBU', '2018-12-11', 'Islam', 'NUR MUHAMMAD R'],
    ['PUTRI ANJANI', '1410', 'P', '3183294181', 'TANAH BUMBU', '2018-11-14', 'Islam', 'AMAK ROS'],
    ['RAHMAD ALFATIH', '1411', 'L', '3190908816', 'TANAH BUMBU', '2019-04-11', 'Islam', 'SUDIRMAN'],
    ['RAZKA APRILIO PRATAMA', '1412', 'L', '3191000982', 'TANAH BUMBU', '2019-04-25', 'Islam', 'EDI SISWANTO'],
    ['RESYA ANANDIA PUTRI', '1413', 'P', '3195120136', 'TANAH BUMBU', '2019-03-25', 'Islam', 'HUSNI'],
    ['RIFAN FAUZI R', '1414', 'L', '3198011460', 'TANAH BUMBU', '2019-04-22', 'Islam', 'SAIMAN'],
    ['RIYANI MUTIA ZAHIRA', '1415', 'P', '3191396405', 'TANAH BUMBU', '2019-01-18', 'Islam', 'RIYANTO'],
    ['RIZKY ANANDA SAPUTRA', '1416', 'L', '3164180710', 'KOTABARU', '2016-10-10', 'Islam', 'HARDIANSYAH'],
    ['SUFIAN FIO FADLAN AGATHA', '1417', 'L', '3184327826', 'TANAH BUMBU', '2018-09-02', 'Islam', 'SISWANTO'],
    ['TISYA ALFATHUNISSA AZZAHRA', '1424', 'P', '3198906093', 'TANAH BUMBU', '2019-05-02', 'Islam', 'KUSMANTO'],
    ['ZAYYAN ARKANA ALFARIZQI', '1418', 'L', '3193528992', 'TANAH BUMBU', '2019-03-26', 'Islam', 'TRI YULIONO SAPUTRO'],
    ['MUHAMMAD SYOHIBIL AGILIA NUR SAPUTRA', '1456', 'L', '3189928023', '', '', 'Islam', '']
  ].map((r, i) => ({
    id: 'S' + String(i + 1).padStart(3, '0'),
    no: i + 1,
    name: r[0], nipd: r[1], jk: r[2], nisn: r[3],
    birthPlace: r[4], birthDate: r[5], religion: r[6], father: r[7], className: '2'
  }));

  const GREETING =
    'Selamat pagi, Bapak Ibu, orang tua siswa. Saya Mariani, Guru kelas 2 mengajak kerjasama orang tua siswa untuk membantu anak memiliki 7 kebiasaan anak hebat. Ayo bimbing anak-anak kita. Melalui Jurnal ini Bapak Ibu dapat mewujudkan anak menjadi Generasi Emas yang akan membanggakan orang tuanya. ' +
    'Untuk memulai Jurnal, Silakan Pilih Siswa, pilih siswa yang merupakan anak dari Bapak/Ibu sendiri, kemudian Isikan Password yang telah dibagikan di Grup Whatsapp untuk keamanan pengguna. ' +
    'Ikuti Panduan Orang Tua, untuk membimbing dan menggunakan aplikasi ini. Baca FAQ untuk menjawab pertanyaan orang tua dan admin. ' +
    'Sangat disarankan untuk keamanan anak dalam penggunaan Internet, maka sebaiknya aplikasi ini hanya dipegang dan diisikan oleh orang tua/wali saja. ' +
    'Selamat Membangun Masa Depan Anak Hebat!';

  const GUIDE_PARENT = [
    'Mulai dengan Bimbingan, arahkan anak dengan kata-kata persuasif (perintah ramah anak, ajakan lembut) agar melakukan beberapa kebiasaan setiap hari.',
    'Tambahkan kebiasaan baru (sesuai daftar 7 kebiasaan anak hebat) agar dilakukan secara bertahap, sampai seluruh kebiasaan dapat dilakukan anak.',
    'Beri tenggang waktu untuk pembiasaan (jangan dipaksa secara keras atau instan).',
    'Berikan tanggapan positif berupa pujian dan semangat untuk setiap kebiasaan yang sudah rutin.',
    'Beri pemahaman akibat dari kebiasaan yang tidak dilakukan/dibiasakan.',
    'Beri ruang diskusi untuk anak menyanggah/komplain, atau mengungkapkan kondisi keterbatasannya melakukan satu/beberapa kebiasaan yang sulit bagi dia.',
    'Beri tanggapan/respon positif terhadap kebiasaan yang sulit dilakukan anak dan beri kelonggaran atau solusi kebiasaan sejenis lainnya, atau tenggang waktu yang lebih lama.',
    'Jangan menyerah terhadap berbagai macam penolakan (resistensi) yang dilakukan anak (misalnya ucapan anak “tidak mau”, “Emoh”, anak diam, anak semaunya, lupa, spontan bermain, tidak mendengarkan orang tua, lari ke luar rumah, dan lain-lain), bimbing dengan sabar.'
  ];

  const GUIDE_APP = [
    'Aplikasi berjalan offline, untuk memudahkan siswa, keamanan siswa dan kendala sinyal/paket.',
    'Pengisian Jurnal Bimbingan minimal 1 bulan (setiap hari) untuk menanamkan 7 kebiasaan anak hebat dan bisa 3 bulan berturut-turut agar menjadi kebiasaan rutin anak, serta 6 bulan untuk 100% berhasil membudayakan 7 kebiasaan anak hebat yang mendarah daging.',
    'Orang tua mengisi Jurnal bimbingan dengan jujur.',
    'Buka link aplikasi jurnal yang dibagikan di grup orang tua siswa.',
    'Di halaman awal: Login orang tua siswa dengan klik PILIH SISWA, silakan pilih nama siswa anak sendiri, jangan anak orang lain, kemudian isi password dengan default password yang dibagikan di Grup WA orang tua. Kemudian klik Tombol SIMPAN, jika password benar sistem akan dijalankan untuk keamanan pengguna.',
    'Baca/dengarkan Sambutan Guru Kelas 2.',
    'Orang tua siswa disarankan terlebih dahulu membaca Panduan Orang Tua Siswa, dengan mengklik icon 3 garis di pojok kiri atas, dan klik Panduan Orang Tua Siswa.',
    'Orang tua siswa disarankan terlebih dahulu membaca FAQ (Frequently Asked Questions) pertanyaan yang sering ditanyakan.'
  ];

  const GUIDE_JOURNAL = [
    'Orang Tua memilih Bulan, dan mengisi Tanggal bimbingan anak.',
    'Pada bimbingan 7 kebiasaan anak: orang tua mengisi kolom isian, dan mencentang indikator pilihan (Dilakukan, Tidak dilakukan, Ragu-ragu) setiap item kegiatan.',
    'Orang tua mengisi Refleksi hari ini dengan mencentang opsi yang disediakan. Tujuannya untuk membantu progres anak dan kualitas bimbingan.',
    'Mengisi Kolom catatan orang tua (ringkasan kebiasaan yang dilakukan anak hari ini, tentang keberhasilan anak, item kebiasaan yang sulit bagi anak dan kendala yang dihadapi anak), catatan bersifat opsional (boleh tidak diisi).',
    'Orang Tua dibantu Navigasi Jurnal Kebiasaan (Drawer) untuk membantu pelaksanaan isian pembimbingan.',
    'Opsional, mengisi Refleksi siswa dengan jawaban anak (orang tua menanyai anak tentang item-item pembiasaan yang telah dilakukan anak pada hari ini/tanggal ini; perasaan, tanggapan, keberhasilan, kesulitan, kendala dll). Jawaban anak tersebut dicatat dalam kolom Refleksi Siswa.'
  ];

  const GUIDE_RESULT = [
    'Orang tua mempelajari hasil pembimbingannya terhadap anaknya sendiri, sistem akan memberikan respon positif berupa hasil dan pembahasan serta rekomendasi.',
    'Sistem mungkin salah/tidak relevan memberikan umpan balik, karena sistem bukan manusia/guru yang mutlak berhak memberikan analisis mendalam secara manusiawi.',
    'Orang tua dapat mempertimbangkan pembahasan/rekomendasi dari sistem ini sebagai masukan atau mengabaikan.',
    'Mengklik tombol Kirim & Simpan, untuk mengirimkan hasil isian Jurnal hari ini ke guru sebagai portofolio siswa yang akan direkap guru untuk bahan pertimbangan & penilaian rapor.',
    'Orang tua mengunduh dokumen bimbingan hari ini dengan mengklik tombol unduh, file unduhan berupa PDF sebagai laporan bimbingan.',
    'Tugas orang tua hebat selesai hari ini, lanjutkan besok untuk memberikan bimbingan anak secara berkelanjutan agar memperoleh Anak Hebat.',
    'Lanjutkan pengisian jurnal besok hari.'
  ];

  const FAQ = [
    {
      group: 'Untuk Orang Tua & Siswa (Pengguna)',
      items: [
        ['Apakah aplikasi ini online atau offline?', 'Offline. Aplikasi ini berjalan sepenuhnya di perangkat orang tua/guru secara offline. Seluruh data tersimpan aman di penyimpanan lokal perangkat (localStorage). Koneksi internet hanya diperlukan jika Bapak/Ibu memilih untuk mengirim laporan ke WhatsApp guru.'],
        ['Apakah aplikasi ini berbayar atau perlu diunduh (install) dari Play Store/App Store?', 'Tidak. Aplikasi ini 100% gratis dan berbasis web. Tidak perlu mengunduh aplikasi tambahan—cukup klik tautan (link) yang dibagikan oleh guru melalui grup WhatsApp.'],
        ['Apakah siswa atau orang tua harus login dengan akun Google untuk mengisi jurnal?', 'Tidak perlu. Orang tua hanya memilih nama siswa dan mengisi Password (keamanan) yang dibagikan guru, kemudian langsung dapat mengisi Jurnal dan menekan tombol simpan.'],
        ['Bagaimana jika agama/kepercayaan anak bukan Islam?', 'Pada bagian pilihan Agama/Kepercayaan tersedia opsi Islam, Kristen, Hindu, Buddha, dan Kaharingan. Begitu dipilih, daftar kegiatan pada poin 2. Beribadah akan otomatis menyesuaikan dengan agama/kepercayaan anak.'],
        ['Bagaimana jika ada satu atau dua kebiasaan yang belum sempat dilakukan hari ini?', 'Tidak masalah. Cukup centang kebiasaan yang benar-benar sudah dilakukan dengan jujur. Sistem akan otomatis mencatat “Dilakukan” untuk yang dicentang dan “Tidak dilakukan” untuk yang tidak dicentang, serta orang tua dapat mengisi catatan refleksi. Lakukan bimbingan secara bertahap dan itu memang membutuhkan waktu serta kesabaran.'],
        ['Apakah data yang saya kirim bisa dilihat atau diubah oleh orang tua/siswa lain?', 'Tidak. Data jurnal tersimpan secara lokal di perangkat masing-masing dan dikirim satu arah langsung ke WhatsApp guru (Mariani, S.Pd) ketika Bapak/Ibu menekan “Kirim dan Simpan”. Guru merekap data tersebut untuk keperluan evaluasi. Orang tua masing-masing dapat mengunduh file Jurnal dan Laporan Hasil Bimbingan dengan mengklik Unduh.'],
        ['Apa yang harus dilakukan jika muncul pesan gagal saat menyimpan atau gagal mengirim jurnal?', 'Jurnal tetap tersimpan otomatis (auto-save) di perangkat. Untuk mengirim ke WhatsApp, pastikan sinyal/Data aktif dan stabilize, lalu muat ulang (refresh) halaman dan coba kirim kembali. Jika masih gagal, hubungi guru/admin untuk kirim ulang link aplikasi.'],
        ['Bagaimana jika saya tidak sempat mengisi Jurnal ini?', 'Jurnal dapat diisi oleh Ayah, Bunda, Wali (paman, bibi, kakek/nenek), atau kakak siswa, dan atau siswa sendiri (tidak disarankan). Jika terlalu sibuk untuk mengisi setiap hari, isi jurnal 2–3 hari sekali, setidaknya 30 kali pengisian setara 1 bulan.']
      ]
    },
    {
      group: 'Untuk Guru & Admin Sekolah (Pengelola)',
      items: [
        ['Apakah benar tidak perlu menyewa hosting atau server berbayar?', 'Benar. Aplikasi dibuat dan berjalan sepenuhnya secara statis (HTML, CSS, JavaScript) tanpa server backend maupun database eksternal, sehingga dapat di-deploy gratis melalui Arena AI Site dan juga dibuka langsung dari file/perangkat.'],
        ['Apa teknologi & kemanfaatan yang ditanam pada aplikasi web ini?', 'Adaptasi teknologi: Bootstrap 5 (tersimpan lokal), JavaScript ES6+, Penyimpanan lokal otomatis (auto-save), AI Narrator Indonesia (Web Speech API), navigasi jurnal, analisis & rekomendasi otomatis, ekspor PDF dan Excel, kirim WhatsApp, ramah anak, dan berdampak langsung pada perkembangan karakter anak. Aplikasi dapat digunakan kembali di tahun ajaran baru dengan menekan tombol Reset Data.'],
        ['Bagaimana cara mengganti password orang tua atau guru?', 'Masuk sebagai Guru/Admin, buka halaman Guru/Admin → Pengaturan & Keamanan, lalu isi password baru untuk Orang Tua dan/atau Admin, klik Simpan Pengaturan. Password tidak ditampilkan di aplikasi.'],
        ['Bagaimana cara menambah/menghapus siswa tahun ajaran baru?', 'Masuk sebagai Guru/Admin → halaman Guru/Admin → Manajemen Siswa. Gunakan formulir Tambah Siswa atau tombol Hapus pada baris siswa. Untuk mengosongkan seluruh data lama, gunakan tombol Reset Semua Data.']
      ]
    }
  ];

  const DEFAULT_SETTINGS = {
    teacherPhoto: './assets/noto_guru.png',
    logoLeft: './assets/logokabupaten.jpg',
    logoRight: './assets/logosd.png',
    kopLine1: 'PEMERINTAH KABUPATEN TANAH BUMBU',
    kopLine2: 'DINAS PENDIDIKAN',
    kopLine3: 'SD NEGERI 2 BULUREJO',
    kopAddress: 'Jl. Transmigrasi KM.37 Blok B2 Desa Bulurejo Kec. Mantewe Kode Pos 72200',
    teacherName: 'MARIANI, S.Pd',
    teacherNip: '196903232001032003',
    teacherUnit: 'SD Negeri 2 Bulurejo',
    teacherRole: 'Guru Kelas 2',
    whatsapp: '083110613677',
    // Hash (FNV-1a + salt "J7K#2027") — password tidak disimpan / ditampilkan sebagai teks biasa
    parentPassHash: 'b334ffe8',
    adminPassHash: 'a70adcca'
  };

  return {
    HABITS, RELIGIONS, REFLECTIONS, STUDENTS_SEED, GREETING,
    GUIDE_PARENT, GUIDE_APP, GUIDE_JOURNAL, GUIDE_RESULT, FAQ, DEFAULT_SETTINGS
  };
})();
