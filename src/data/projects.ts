export interface RepoLink {
  label: string;
  url: string;
}

export interface ProjectItem {
  index: string;
  slug: string;
  name: string;
  year: string;
  context: string;
  role: string;
  tagline: string;
  generalOverview: string;
  problem: string;
  howItWorks: string[];
  stack: string[];
  technicalHighlight: string;
  repos: RepoLink[];
  previewTitle: string;
  previewAscii: string;
  mobileAsciiStrip: string;
  architectureAscii: string;
  architectureSummary: string;
}

export const SELECTED_PROJECTS: ProjectItem[] = [
  {
    index: '01',
    slug: 'tixwar',
    name: 'TixWar',
    year: '2026',
    context: 'Flash sale ticketing',
    role: 'Kontributor utama',
    tagline:
      'Sistem tiket flash sale yang menjaga kuota tetap akurat saat ribuan pembeli masuk bersamaan.',
    generalOverview:
      'TixWar adalah sistem pemesanan tiket acara untuk momen flash sale, ketika banyak orang berebut jumlah kursi terbatas dalam hitungan detik. Pembeli memilih tiket di web, lalu backend memproses antrean pembayaran dan menerbitkan tiket QR tanpa membuat satu kursi terjual dua kali.',
    problem:
      'Saat penjualan tiket dibuka serentak, sistem CRUD biasa mudah mengalami oversell (tiket terjual melebihi stok) dan pesanan ganda ketika pengguna menekan tombol bayar berkali-kali atau saat layanan pembayaran sedang melambat.',
    howItWorks: [
      'Pembeli memilih tier tiket lewat frontend web (tixwar-web), lalu permintaan masuk melalui reverse proxy Nginx ke API Express stateless.',
      'API menjalankan skrip Lua atomik di Redis untuk memotong kuota stok terlebih dahulu sebagai gerbang tunggal agar tidak ada race condition.',
      'Setelah stok terpesan, API mencatat order dan event outbox dalam satu transaksi MongoDB, lalu Outbox Publisher mengirim pekerjaan ke antrean BullMQ dengan jobId deterministik.',
      'Worker memproses pembayaran melalui circuit breaker, menyimpan QR tiket ke object storage (MinIO/S3), dan mengirim pembaruan status real-time lewat SSE.',
    ],
    stack: ['Bun', 'TypeScript', 'Express 5', 'MongoDB', 'Redis', 'BullMQ', 'React 19', 'OpenAPI'],
    technicalHighlight:
      'Gerbang stok atomik memakai skrip Lua di Redis dipadukan dengan pola transactional outbox di MongoDB serta worker BullMQ terpisah. Idempotency-Key mencegah order ganda, sementara circuit breaker menjaga sistem tetap hidup saat gateway pembayaran bermasalah.',
    repos: [
      { label: 'tixwar-api', url: 'https://github.com/yayayapluto/tixwar-api' },
      { label: 'tixwar-web', url: 'https://github.com/yayayapluto/tixwar-web' },
    ],
    previewTitle: '[01] TIXWAR // ATOMIC STOCK GATE',
    previewAscii: [
      '+--------+     +-------------+     +-----------+',
      '|  USER  |---->|  TIXWAR WEB |---->| NGINX/API |',
      '+--------+     +-------------+     +-----+-----+',
      '                                         |      ',
      '               [1] Lua Reserve           |      ',
      '             +---------------------------+      ',
      '             v                           v      ',
      '      +------------+             +-------------+',
      '      |   REDIS    |             |  MONGODB    |',
      '      | stock:tier |             | order+outbox|',
      '      +------------+             +------+------+',
      '                                        |       ',
      '                                 [BULLMQ QUEUE] ',
      '                                        |       ',
      '                                 +------v------+',
      '                                 |   WORKER    |',
      '                                 | pay + QR/SSE|',
      '                                 +-------------+',
    ].join('\n'),
    mobileAsciiStrip: [
      '[USER] -> [WEB] -> [API] -> [REDIS LUA GATE]',
      '                     |',
      '                     v',
      '       [MONGO OUTBOX] -> [BULLMQ] -> [WORKER]',
    ].join('\n'),
    architectureAscii: [
      '+------------+      +---------------+      +----------------------+',
      '|   Pembeli  |----->|  tixwar-web   |----->|   Nginx -> API x3    |',
      '|  (Browser) |<--SSE| React + Query |      |  Bun + Express 5     |',
      '+------------+      +---------------+      +----------+-----------+',
      '                                                      |',
      '                    +---------------------------------+',
      '                    | [1] Atomic Lua stock gate       | [2] Single DB tx',
      '                    v                                 v',
      '           +-----------------+               +-------------------+',
      '           |     Redis 7     |               |    MongoDB 7      |',
      '           | stock:{tierId}  |               | orders + outbox   |',
      '           +-----------------+               +---------+---------+',
      '                                                       |',
      '                                                       v [3] Poll + lease',
      '                                             +-------------------+',
      '                                             | Outbox Publisher  |',
      '                                             +---------+---------+',
      '                                                       | [4] Deterministic jobId',
      '                                                       v',
      '                                             +-------------------+',
      '                                             |   BullMQ Queue    |',
      '                                             +---------+---------+',
      '                                                       |',
      '                                                       v [5] Circuit breaker',
      '                                             +-------------------+',
      '                                             |      Worker       |',
      '                                             | Pay -> QR (MinIO) |',
      '                                             +-------------------+',
    ].join('\n'),
    architectureSummary:
      'Diagram alur TixWar: permintaan pembeli dari browser masuk melalui tixwar-web ke Nginx dan API Bun/Express, memeriksa kuota atomik di Redis Lua, menyimpan order dan outbox event di MongoDB, dipublikasikan ke antrean BullMQ oleh Outbox Publisher, lalu diproses Worker untuk pembayaran ber-circuit breaker dan pembuatan QR tiket.',
  },
  {
    index: '02',
    slug: 'parkieee',
    name: 'Parkieee',
    year: '2026',
    context: 'Parking backend + LPR OCR',
    role: 'Kontributor utama',
    tagline:
      'Backend manajemen parkir dengan layanan OCR terpisah untuk membaca pelat nomor kendaraan otomatis.',
    generalOverview:
      'Parkieee mencatat kendaraan yang masuk dan keluar area parkir secara terstruktur. Saat kendaraan lewat gerbang, kamera mengambil foto, layanan OCR membaca teks pelat nomor secara otomatis, dan backend menghitung tarif, pembayaran, serta mengirim pantauan langsung ke operator.',
    problem:
      'Pencatatan pelat nomor manual di gerbang parkir lambat dan rawan salah ketik, sedangkan menggabungkan proses inferensi kamera AI langsung ke server API transaksi membuat respons gerbang melambat saat antrean kendaraan padat.',
    howItWorks: [
      'Gerbang atau kamera mengirim data kendaraan dan foto ke parkieee-api (Go + Fiber) yang dijaga autentikasi JWT dan otorisasi peran (RBAC).',
      'API memanggil microservice parkieee-lpr-service (Python + FastAPI) melalui endpoint POST /detect-plate untuk membaca pelat nomor.',
      'Layanan LPR menjalankan model ALPR (YOLO + CCT ONNX dengan OpenCV), menyimpan foto beranotasi ke S3 Storage, lalu mengembalikan teks pelat dan skor confidence.',
      'parkieee-api menyimpan transaksi masuk/keluar, alur review OCR, serta pembayaran tunai atau QRIS Midtrans di PostgreSQL sambil menyiarkan status via SSE.',
    ],
    stack: ['Go', 'Fiber', 'GORM', 'PostgreSQL', 'JWT', 'RBAC', 'FastAPI', 'OpenCV', 'ALPR OCR'],
    technicalHighlight:
      'Pemisahan beban antara API transaksional Go/Fiber dan microservice inferensi Python/FastAPI membuat keduanya bisa diskalakan terpisah. Jika unggahan gambar ke S3 gagal, hasil teks pelat tetap dikembalikan ke gerbang, dan metrik Prometheus memantau antrean inferensi.',
    repos: [
      { label: 'parkieee-api', url: 'https://github.com/yayayapluto/parkieee-api' },
      { label: 'parkieee-lpr-service', url: 'https://github.com/yayayapluto/parkieee-lpr-service' },
    ],
    previewTitle: '[02] PARKIEEE // GATE + OCR SPLIT',
    previewAscii: [
      '+-----------+     +-------------------+     +-----------+',
      '|  KAMERA/  |---->|   PARKIEEE API    |---->| JWT/RBAC  |',
      '|  GERBANG  |     |  Go + Fiber + SSE |     |   AUTH    |',
      '+-----------+     +---------+---------+     +-----------+',
      '                            |                            ',
      '         POST /detect-plate |                            ',
      '                            v                            ',
      '                  +-------------------+     +-----------+',
      '                  |    LPR SERVICE    |---->| S3 BUCKET |',
      '                  | FastAPI + fast-alpr     | annotated |',
      '                  +---------+---------+     +-----------+',
      '                            | plate_text + confidence    ',
      '                            v                            ',
      '                  +-------------------+                  ',
      '                  |    POSTGRESQL     |                  ',
      '                  | tx + OCR + payment|                  ',
      '                  +-------------------+                  ',
    ].join('\n'),
    mobileAsciiStrip: [
      '[KAMERA] -> [GO/FIBER + JWT/RBAC] -> [POSTGRESQL]',
      '                     |',
      '                     v POST /detect-plate',
      '       [FASTAPI LPR OCR] -> [S3 STORAGE]',
    ].join('\n'),
    architectureAscii: [
      '+----------------+      +--------------------------+      +----------------+',
      '| Kamera / Gate  |----->|      parkieee-api        |----->|   JWT + RBAC   |',
      '|  & Operator UI |<--SSE|   Go 1.24 + Fiber v2     |      | Auth & Guard   |',
      '+----------------+      +------------+-------------+      +----------------+',
      '                                     |',
      '         +---------------------------+---------------------------+',
      '         | [1] POST /detect-plate    | [3] Entry/exit & payment  | [4] QRIS',
      '         v                           v                           v',
      '+--------------------+     +--------------------+      +-------------------+',
      '| parkieee-lpr       |     |   PostgreSQL       |      |  Midtrans + S3    |',
      '| FastAPI + OpenCV   |     | GORM: tx, vehicle, |      | Payment callback  |',
      '| fast-alpr (ONNX)   |     | OCR review, audit  |      | & photo storage   |',
      '+---------+----------+     +--------------------+      +-------------------+',
      '          |',
      '          +--> [2] Upload annotated plate -> S3 (fallback aman bila gagal)',
    ].join('\n'),
    architectureSummary:
      'Diagram alur Parkieee: gerbang dan kamera terhubung ke parkieee-api berbasis Go/Fiber dengan autentikasi JWT dan RBAC, memanggil layanan OCR Python/FastAPI (fast-alpr dan OpenCV) untuk membaca pelat nomor dan mengunggah gambar beranotasi ke S3, lalu menyimpan transaksi serta status pembayaran Midtrans ke PostgreSQL.',
  },
  {
    index: '03',
    slug: 'isyaratku',
    name: 'IsyaratKu',
    year: '2026',
    context: 'BISINDO vision + virtual cam',
    role: 'Kontributor utama',
    tagline:
      'Aplikasi pengenalan isyarat tangan BISINDO A sampai Z menjadi teks subtitle dan suara lokal.',
    generalOverview:
      'IsyaratKu membantu komunikasi penyandang tunawicara saat rapat daring atau percakapan layar. Aplikasi membaca gerakan tangan bahasa isyarat BISINDO A sampai Z dari webcam, menampilkannya sebagai teks di video, dan menyalurkan hasil terjemahan langsung ke Zoom atau Google Meet tanpa perlu server internet.',
    problem:
      'Alat bantu komunikasi berbasis cloud sering butuh koneksi stabil dan sulit dipakai langsung di aplikasi video call biasa. Selain itu, deteksi huruf per frame yang mentah cenderung berkedip dan rawan salah eja bila tidak disaring.',
    howItWorks: [
      'Aplikasi menangkap frame webcam lokal lalu mendeteksi posisi tangan dengan MediaPipe Hands dan memotong area tangan (crop + padding + letterbox persegi).',
      'Citra tangan diklasifikasikan ke huruf BISINDO A sampai Z, disaring memakai confidence gate dan smoother 4-dari-5 frame agar huruf stabil.',
      'Pipeline teks merangkai huruf menjadi kata, melakukan koreksi memakai kamus KBBI saat tangan jeda, lalu menyusunnya menjadi kalimat.',
      'Hasil teks digambar sebagai overlay subtitle ke kamera virtual (Unity Capture / OBS) sambil memutar suara offline Piper TTS ke mikrofon virtual VB-Cable.',
    ],
    stack: [
      'Python',
      'MediaPipe',
      'OpenCV',
      'EfficientNet-B3',
      'PySide6',
      'Piper TTS',
      'Virtual Cam',
    ],
    technicalHighlight:
      'Seluruh pipeline berjalan 100% lokal dalam satu proses dengan thread video dan thread audio terpisah supaya sintesis suara tidak menghentikan frame kamera. Smoother 4-dari-5 dan koreksi kamus KBBI meredam fluktuasi prediksi antarframe.',
    repos: [
      { label: 'isyaratku-rework', url: 'https://github.com/yayayapluto/isyaratku-rework' },
      { label: 'isyaratku-cam', url: 'https://github.com/yayayapluto/isyaratku-cam' },
    ],
    previewTitle: '[03] ISYARATKU // LOCAL VISION PIPELINE',
    previewAscii: [
      '+--------+     +--------------+     +--------------+',
      '| WEBCAM |---->|  MEDIAPIPE   |---->|  CROP + PAD  |',
      '+--------+     | Hands Detect |     |  260x260 px  |',
      '               +--------------+     +------+-------+',
      '                                           |        ',
      '                                           v        ',
      '               +--------------+     +--------------+',
      '               |  KBBI + TEXT |<----|  CLASSIFIER  |',
      '               |   PIPELINE   |     | A-Z Smoother |',
      '               +--+--------+--+     +--------------+',
      '                  |        |                        ',
      '                  v        v                        ',
      '            [OVERLAY]  [PIPER TTS]                  ',
      '             Virtual    VB-Cable                    ',
      '             Camera     Audio Out                   ',
    ].join('\n'),
    mobileAsciiStrip: [
      '[WEBCAM] -> [MEDIAPIPE] -> [CLASSIFY A-Z]',
      '                                |',
      '                                v',
      '       [SMOOTHER + KBBI] -> [OVERLAY + TTS]',
    ].join('\n'),
    architectureAscii: [
      '+----------+     +-----------------+     +-------------------------+',
      '|  Webcam  |---->| MediaPipe Hands |---->| Crop BBox +10px         |',
      '|  (Lokal) |     | Deteksi tangan  |     | Letterbox persegi 260px |',
      '+----------+     +-----------------+     +------------+------------+',
      '                                                      |',
      '                                                      v',
      '                                         +-------------------------+',
      '                                         | Klasifikasi BISINDO A-Z |',
      '                                         | Confidence + Smoother   |',
      '                                         +------------+------------+',
      '                                                      |',
      '                                                      v',
      '                                         +-------------------------+',
      '                                         |     Text Pipeline       |',
      '                                         | Huruf -> Kata (KBBI)    |',
      '                                         +-----+--------------+----+',
      '                                               |              |',
      '                    +--------------------------+              +-----------------------+',
      '                    | Video thread                            | Audio thread (jeda)   |',
      '                    v                                         v                       |',
      '         +---------------------+                   +---------------------+            |',
      '         |  Subtitle Overlay   |                   |  Piper TTS Offline  |            |',
      '         | Unity / OBS VCam    |                   | -> VB-Cable Mic     |            |',
      '         +---------------------+                   +---------------------+            |',
    ].join('\n'),
    architectureSummary:
      'Diagram alur IsyaratKu: webcam lokal dibaca oleh MediaPipe Hands, area tangan dipotong persegi dan diklasifikasikan ke huruf BISINDO A sampai Z dengan smoother, dirangkai menjadi kata berkoreksi kamus KBBI, lalu dikirim paralel ke overlay subtitle kamera virtual dan suara offline Piper TTS via VB-Cable.',
  },
  {
    index: '04',
    slug: 'seporsi-terakhir',
    name: 'Seporsi Terakhir',
    year: '2026',
    context: 'Campus food rescue',
    role: 'Kontributor utama',
    tagline:
      'Aplikasi food rescue kampus agar kantin menjual sisa makanan layak konsumsi dengan diskon sekitar 45%.',
    generalOverview:
      'Seporsi Terakhir menghubungkan kantin kampus yang masih punya sisa makanan matang layak konsumsi dengan mahasiswa yang ingin makan lebih hemat. Kantin mengunggah porsi dengan batas waktu jual dan diskon sekitar 45 persen, lalu mahasiswa memesan lewat web dan mengambil makanan memakai kode QR.',
    problem:
      'Di akhir jam operasional kantin, makanan matang yang masih layak makan sering terbuang begitu saja karena tidak ada saluran cepat untuk menawarkannya dengan harga miring serta informasi waktu masak yang jelas bagi mahasiswa.',
    howItWorks: [
      'Tenant kantin mengunggah menu dan porsi sisa lengkap dengan waktu masak, catatan bahan atau alergen, serta harga diskon sekitar 45 persen.',
      'Sistem hanya menampilkan porsi yang masih berada di dalam jendela jual layak konsumsi (120 sampai 240 menit pascamasak); porsi kedaluwarsa otomatis tertutup.',
      'Mahasiswa memilih porsi, membuat reservasi di aplikasi, lalu menunjukkan kode QR di kantin untuk dipindai tenant dan dibayar langsung di tempat.',
      'Supabase Postgres dengan Row Level Security (RLS) memisahkan akses mahasiswa, tenant, dan admin yang memantau rekap porsi terselamatkan.',
    ],
    stack: [
      'TypeScript',
      'Next.js',
      'React 19',
      'Tailwind CSS',
      'Supabase',
      'PostgreSQL RLS',
      'PWA',
    ],
    technicalHighlight:
      'Aturan keamanan pangan (jendela jual 120 sampai 240 menit pascamasak, syarat jual, catatan alergen) dan pemisahan tiga peran (student, tenant, admin) ditegakkan sampai level database melalui PostgreSQL RLS, lengkap dengan mode fallback offline PWA.',
    repos: [{ label: 'Seporsi-Terakhir', url: 'https://github.com/yayayapluto/Seporsi-Terakhir' }],
    previewTitle: '[04] SEPORSI TERAKHIR // CAMPUS RESCUE',
    previewAscii: [
      '+------------+     +-------------------+     +------------+',
      '|   KANTIN   |---->|  KATALOG PORSI    |---->| MAHASISWA  |',
      '|  (Tenant)  |     | Diskon ~45% + TTL |     | (Student)  |',
      '+-----+------+     +---------+---------+     +-----+------+',
      '      ^                      |                     |       ',
      '      |                      v                     |       ',
      '      |            +-------------------+           |       ',
      '      |            | SUPABASE + PG RLS |           |       ',
      '      |            | Auth + Storage    |           |       ',
      '      |            +---------+---------+           |       ',
      '      |                      |                     |       ',
      '      +-----[PINDAI QR & BAYAR DI TEMPAT]<---------+',
    ].join('\n'),
    mobileAsciiStrip: [
      '[KANTIN] -> [STOK ~45% + JENDELA JUAL] -> [MAHASISWA]',
      '                     |                         |',
      '                     v                         v',
      '            [SUPABASE + RLS] <---------- [QR AMBIL]',
    ].join('\n'),
    architectureAscii: [
      '+------------------+      +------------------------+      +------------------+',
      '|  Kantin (Tenant) |----->|    Aplikasi Web PWA    |----->| Mahasiswa        |',
      '|  Post porsi +    |      |  Next.js + TypeScript  |      | Browse katalog   |',
      '|  waktu masak     |      |  Role Proxy Guard      |      | & pesan porsi    |',
      '+--------+---------+      +-----------+------------+      +--------+---------+',
      '         |                            |                            |',
      '         |                            v                            |',
      '         |                +------------------------+               |',
      '         |                |  Supabase Platform     |               |',
      '         |                |  - PostgreSQL + RLS    |               |',
      '         |                |  - Auth (3 peran)      |               |',
      '         |                |  - Storage foto WebP   |               |',
      '         |                +-----------+------------+               |',
      '         |                            |                            |',
      '         | [4] Pindai QR              v [5] Rekap dampak           | [3] QR Ambil',
      '         +<-----------------[ Reservasi & QR ]<--------------------+',
      '                                      |',
      '                                      v',
      '                          +------------------------+',
      '                          |  Dashboard Admin       |',
      '                          |  Approval + Ekspor CSV |',
      '                          +------------------------+',
    ].join('\n'),
    architectureSummary:
      'Diagram alur Seporsi Terakhir: kantin mengunggah stok sisa makanan dengan waktu masak dan diskon sekitar 45 persen melalui aplikasi web Next.js/TypeScript ke Supabase (PostgreSQL + RLS, Auth, Storage), mahasiswa memesan porsi yang masih aktif lalu mengambilnya dengan QR di kantin, sementara admin memantau persetujuan tenant dan rekap dampak.',
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return SELECTED_PROJECTS.find((p) => p.slug === slug);
}

export function getNextProject(slug: string): ProjectItem {
  const idx = SELECTED_PROJECTS.findIndex((p) => p.slug === slug);
  if (idx === -1) return SELECTED_PROJECTS[0];
  return SELECTED_PROJECTS[(idx + 1) % SELECTED_PROJECTS.length];
}
