export interface RepoLink {
  label: string;
  url: string;
}

export interface ProjectStoryStep {
  code: string;
  title: string;
  detail: string;
  telemetry: string;
  activeLines: number[];
}

export interface StackRole {
  layer: string;
  tech: string;
}

export interface ProjectCredit {
  label: string;
  url: string;
  text: string;
}

export interface ProjectItem {
  index: string;
  slug: string;
  name: string;
  year: string;
  context: string;
  role: string;
  pillarCode: '01' | '02' | '03';
  pillarLabel: 'How I work' | 'How I see' | 'My standard';
  plainOutcome: string;
  liveUrl?: string;
  credit?: ProjectCredit;
  tagline: string;
  voice: string;
  generalOverview: string;
  problem: string;
  howItWorks: string[];
  walkthroughLines: number[][];
  storySteps: ProjectStoryStep[];
  stack: string[];
  stackRoles: StackRole[];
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
    context: 'Flash-sale ticketing',
    role: 'Primary contributor',
    pillarCode: '03',
    pillarLabel: 'My standard',
    plainOutcome:
      'Buyers reserve concert seats during traffic surges without double-booked tickets, and receive verified QR tickets after payment.',
    credit: {
      label: 'KSM Veterantech',
      url: 'https://veterantech.id',
      text: 'Final project for KSM Veterantech open recruitment.',
    },
    tagline:
      'Flash-sale ticketing system that keeps seat inventory exact when buyers hit checkout at once.',
    voice:
      'I built this assuming real buyers were waiting at the gate. Every seat had to stay honest.',
    generalOverview:
      'TixWar is an event ticketing system built for high-demand flash sales where limited seats sell out in seconds. Buyers pick tickets on the web while the backend coordinates payment queues and issues QR tickets without selling the same seat twice.',
    problem:
      'When ticket sales open at once, simple CRUD backends can oversell limited stock or create duplicate charges when buyers retry checkout.',
    howItWorks: [
      'Buyers select a ticket tier in the web app (tixwar-web), sending requests through Nginx to stateless Express API instances.',
      'The API runs an atomic Lua script in Redis to decrement quota first as a single stock gate, eliminating race conditions.',
      'Once reserved, the API writes the order and an outbox event inside one MongoDB transaction; an Outbox Publisher pushes jobs to BullMQ using deterministic jobIds.',
      'Workers process payments behind a circuit breaker, store generated QR tickets in MinIO/S3, and stream live order updates back over SSE.',
    ],
    walkthroughLines: [
      [0, 1, 2, 3, 4],
      [5, 6, 7, 8, 9, 10, 11],
      [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21],
      [21, 22, 23, 24, 25, 26, 27],
    ],
    storySteps: [
      {
        code: '01',
        title: 'Surge hits checkout',
        detail:
          'Many buyers hit tixwar-web at the same second, routed through Nginx to stateless Bun/Express APIs.',
        telemetry: 'INGRESS: POST /orders -> NGINX -> API x3',
        activeLines: [0, 1, 2, 3],
      },
      {
        code: '02',
        title: 'Atomic Redis Lua gate',
        detail:
          'A single atomic Lua script decrements tier stock in Redis before any database write, making overselling impossible.',
        telemetry: 'REDIS LUA: stock:vip -1 ATOMIC [OK]',
        activeLines: [4, 5, 6, 7, 8, 9, 10],
      },
      {
        code: '03',
        title: 'Outbox, BullMQ & QR issue',
        detail:
          'Orders and outbox events commit in one MongoDB transaction; BullMQ workers settle payment behind a circuit breaker and emit QR via SSE.',
        telemetry: 'BULLMQ WORKER: PAID -> QR STORED + SSE',
        activeLines: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
      },
    ],
    stack: ['Bun', 'TypeScript', 'Redis', 'MongoDB'],
    stackRoles: [
      { layer: 'Runtime & API', tech: 'Bun / TypeScript / Express 5 / OpenAPI' },
      { layer: 'Atomic Stock Gate', tech: 'Redis 7 + Lua Scripts / Idempotency-Key' },
      { layer: 'Persistence & Queue', tech: 'MongoDB 7 Outbox / BullMQ Workers' },
      { layer: 'Client & Delivery', tech: 'React 19 / Nginx / MinIO QR / SSE' },
    ],
    technicalHighlight:
      'Combining an atomic Redis Lua stock gate with a MongoDB transactional outbox and isolated BullMQ workers keeps inventory exact. Idempotency keys block duplicate orders, while a circuit breaker protects workers if the payment gateway degrades.',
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
      '|   Buyer    |----->|  tixwar-web   |----->|   Nginx -> API x3    |',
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
      'TixWar flow diagram: browser requests travel through tixwar-web and Nginx to Bun/Express APIs, check atomic stock via Redis Lua, save orders and outbox events in MongoDB, publish jobs to BullMQ via Outbox Publisher, and process payments behind a circuit breaker to issue QR tickets.',
  },
  {
    index: '02',
    slug: 'parkieee',
    name: 'Parkieee',
    year: '2026',
    context: 'Parking backend + LPR OCR',
    role: 'Primary contributor',
    pillarCode: '02',
    pillarLabel: 'How I see',
    plainOutcome:
      'Parking gates read license plates from camera snapshots automatically, calculate fees, and update operators live without manual typing.',
    tagline:
      'Parking management backend paired with an isolated OCR service that reads license plates automatically.',
    voice:
      'A parking gate has one job: decide quickly, then prove why. I built the camera and the record around that decision.',
    generalOverview:
      'Parkieee tracks vehicles entering and leaving a parking lot from start to finish. When a vehicle reaches the gate, a camera captures a photo, a dedicated OCR service reads the plate number automatically, and the backend calculates fees, handles payment, and streams live status to operators.',
    problem:
      'Typing license plates by hand at busy gates is slow and typo-prone, while running heavy vision inference inside the main transactional API slows gate response times during peak traffic.',
    howItWorks: [
      'Gate devices and operators send vehicle metadata and snapshots to parkieee-api (Go + Fiber), guarded by JWT authentication and role-based access control (RBAC).',
      'The API calls the isolated parkieee-lpr-service (Python + FastAPI) at POST /detect-plate to read the license plate.',
      'The LPR service runs ALPR models (YOLO + CCT ONNX with OpenCV), uploads annotated captures to S3 storage, and returns plate text with a confidence score.',
      'parkieee-api records entry/exit transactions, OCR review queues, and cash or Midtrans QRIS payments in PostgreSQL while broadcasting live updates via SSE.',
    ],
    walkthroughLines: [
      [0, 1, 2, 3],
      [4, 5, 6, 7, 8, 9, 10, 11, 12],
      [8, 9, 10, 11, 12, 13, 14],
      [5, 6, 7, 8, 9, 10, 11, 12],
    ],
    storySteps: [
      {
        code: '01',
        title: 'Gate capture & auth guard',
        detail:
          'Vehicle reaches the gate; camera snapshots hit parkieee-api (Go + Fiber) verified by JWT and RBAC role guards.',
        telemetry: 'GATE API: JWT + RBAC VERIFIED [200]',
        activeLines: [0, 1, 2, 3],
      },
      {
        code: '02',
        title: 'Isolated LPR OCR service',
        detail:
          'Heavy plate detection runs in a separate Python FastAPI + fast-alpr service, uploading annotated captures to S3.',
        telemetry: 'POST /detect-plate -> B 1343 PLT (0.99)',
        activeLines: [4, 5, 6, 7, 8, 9, 10],
      },
      {
        code: '03',
        title: 'Ledger, QRIS & operator SSE',
        detail:
          'Transactions, OCR confidence review, and Midtrans QRIS settlements persist in PostgreSQL with live SSE updates.',
        telemetry: 'POSTGRESQL: TX COMMITTED + SSE PUSH',
        activeLines: [11, 12, 13, 14, 15, 16],
      },
    ],
    stack: ['Go', 'PostgreSQL', 'FastAPI', 'ONNX'],
    stackRoles: [
      { layer: 'Core Transactional API', tech: 'Go 1.24 / Fiber v2 / JWT + RBAC' },
      { layer: 'Isolated Vision Microservice', tech: 'Python / FastAPI / OpenCV / fast-alpr ONNX' },
      { layer: 'Storage & Persistence', tech: 'PostgreSQL / GORM / S3 Annotated Captures' },
      { layer: 'Payments & Telemetry', tech: 'Midtrans QRIS / SSE Live Feed / Prometheus' },
    ],
    technicalHighlight:
      'Splitting the Go/Fiber transactional API from the Python/FastAPI inference service lets each scale independently. If S3 image upload fails, detected plate text still returns cleanly to the gate while Prometheus tracks inference latency.',
    repos: [
      { label: 'parkieee-api', url: 'https://github.com/yayayapluto/parkieee-api' },
      { label: 'parkieee-lpr-service', url: 'https://github.com/yayayapluto/parkieee-lpr-service' },
    ],
    previewTitle: '[02] PARKIEEE // GATE + OCR SPLIT',
    previewAscii: [
      '+-----------+     +-------------------+     +-----------+',
      '|  CAMERA/  |---->|   PARKIEEE API    |---->|  JWT/RBAC |',
      '|   GATE    |     | Go + Fiber + SSE  |     |   AUTH    |',
      '+-----------+     +---------+---------+     +-----------+',
      '                            |                            ',
      '         POST /detect-plate |                            ',
      '                            v                            ',
      '                  +-------------------+     +-----------+',
      '                  |    LPR SERVICE    |---->| S3 BUCKET |',
      '                  | FastAPI+fast-alpr |     | annotated |',
      '                  +---------+---------+     +-----------+',
      '                            | plate_text + confidence    ',
      '                            v                            ',
      '                  +-------------------+                  ',
      '                  |    POSTGRESQL     |                  ',
      '                  |  tx + OCR + pay   |                  ',
      '                  +-------------------+                  ',
    ].join('\n'),
    mobileAsciiStrip: [
      '[CAMERA] -> [GO/FIBER + JWT/RBAC] -> [POSTGRESQL]',
      '                     |',
      '                     v POST /detect-plate',
      '       [FASTAPI LPR OCR] -> [S3 STORAGE]',
    ].join('\n'),
    architectureAscii: [
      '+----------------+      +--------------------------+      +----------------+',
      '| Camera / Gate  |----->|      parkieee-api        |----->|   JWT + RBAC   |',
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
      '          +--> [2] Upload annotated plate -> S3 (safe fallback on failure)',
    ].join('\n'),
    architectureSummary:
      'Parkieee flow diagram: gates and cameras talk to the Go/Fiber API guarded by JWT and RBAC, call the Python/FastAPI OCR microservice (fast-alpr + OpenCV) to read plates and upload annotated images to S3, then persist transactions and Midtrans QRIS payments in PostgreSQL.',
  },
  {
    index: '03',
    slug: 'isyaratku',
    name: 'IsyaratKu',
    year: '2026',
    context: 'Indonesian Sign Language (BISINDO) vision app',
    role: 'Primary contributor',
    pillarCode: '01',
    pillarLabel: 'How I work',
    plainOutcome:
      'BISINDO hand signs turn into live subtitles and spoken Indonesian locally on a laptop, with no cloud server required.',
    tagline:
      'Offline Indonesian Sign Language (BISINDO) A-to-Z hand-sign recognizer that streams live subtitles and local speech into video calls.',
    voice:
      'Recognition should not need a server in another country. This one runs on the machine in front of you.',
    generalOverview:
      'IsyaratKu helps deaf and non-speaking users communicate during video calls and desktop conversations. It reads Indonesian Sign Language (BISINDO) A through Z from a webcam, draws live subtitles onto a virtual camera feed for Zoom or Google Meet, and speaks completed phrases locally without needing the cloud.',
    problem:
      'Cloud sign-recognition tools require stable internet and rarely integrate cleanly into everyday video-call software. Raw per-frame predictions also flicker and produce spelling errors without temporal smoothing.',
    howItWorks: [
      'Captures local webcam frames, detects hand landmarks with MediaPipe Hands, and crops a padded square hand region (260x260 letterbox).',
      'Classifies each hand crop into BISINDO letters A through Z, filtered through a confidence gate and a 4-of-5 frame smoother to keep letters steady.',
      'Assembles characters into words, runs KBBI dictionary correction on hand pauses, and builds clean readable sentences.',
      'Draws live subtitle overlays to a virtual camera (Unity Capture / OBS) while sending offline Piper TTS voice output to a VB-Cable virtual microphone.',
    ],
    walkthroughLines: [
      [0, 1, 2, 3],
      [4, 5, 6, 7, 8, 9],
      [10, 11, 12, 13, 14, 15],
      [16, 17, 18, 19, 20, 21, 22, 23],
    ],
    storySteps: [
      {
        code: '01',
        title: 'Local webcam & hand crop',
        detail:
          'Captures webcam frames locally, locates hands via MediaPipe Hands, and normalizes a padded 260x260 crop.',
        telemetry: 'MEDIAPIPE: HAND LOCKED -> 260x260 CROP',
        activeLines: [0, 1, 2, 3],
      },
      {
        code: '02',
        title: 'A-Z classification & smoothing',
        detail:
          'Classifies BISINDO letters through a 4-of-5 frame smoother and runs KBBI word correction when hands pause.',
        telemetry: 'SMOOTHER 4/5 + KBBI: "HALO" LOCKED',
        activeLines: [4, 5, 6, 7, 8, 9],
      },
      {
        code: '03',
        title: 'Virtual camera & offline voice',
        detail:
          'Renders live subtitles onto a virtual camera for Zoom/Meet while speaking sentences locally via Piper TTS + VB-Cable.',
        telemetry: 'VCAM OVERLAY + PIPER TTS -> ZERO CLOUD',
        activeLines: [10, 11, 12, 13, 14],
      },
    ],
    stack: ['Python', 'MediaPipe', 'OpenCV', 'Piper TTS'],
    stackRoles: [
      { layer: 'Hand Tracking', tech: 'Python / OpenCV / MediaPipe Hands' },
      { layer: 'Recognition & Smoothing', tech: 'EfficientNet-B3 / 4-of-5 Smoother / KBBI' },
      { layer: 'Desktop App & Video Out', tech: 'PySide6 / Unity Capture / OBS Virtual Cam' },
      { layer: 'Offline Speech Out', tech: 'Piper TTS (dedicated audio thread) / VB-Cable' },
    ],
    technicalHighlight:
      'The entire pipeline runs 100% locally in one app with dedicated video and audio threads so speech synthesis never stalls camera frames. A 4-of-5 smoother plus KBBI dictionary lookup eliminates noisy frame-by-frame jitter.',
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
      '|  (Local) |     | Hand detection  |     | Square letterbox 260px  |',
      '+----------+     +-----------------+     +------------+------------+',
      '                                                      |',
      '                                                      v',
      '                                         +-------------------------+',
      '                                         | BISINDO A-Z Classifier  |',
      '                                         | Confidence + Smoother   |',
      '                                         +------------+------------+',
      '                                                      |',
      '                                                      v',
      '                                         +-------------------------+',
      '                                         |     Text Pipeline       |',
      '                                         | Letters -> Words (KBBI) |',
      '                                         +-----+--------------+----+',
      '                                               |              |',
      '                    +--------------------------+              +-----------------------+',
      '                    | Video thread                            | Audio thread (pause)  |',
      '                    v                                         v                       |',
      '         +---------------------+                   +---------------------+            |',
      '         |  Subtitle Overlay   |                   |  Piper TTS Offline  |            |',
      '         | Unity / OBS VCam    |                   | -> VB-Cable Mic     |            |',
      '         +---------------------+                   +---------------------+            |',
    ].join('\n'),
    architectureSummary:
      'IsyaratKu flow diagram: local webcam frames pass through MediaPipe Hands, get cropped and classified into BISINDO A-Z letters with temporal smoothing, form KBBI-checked words, and stream in parallel to a virtual camera subtitle overlay and offline Piper TTS via VB-Cable.',
  },
  {
    index: '04',
    slug: 'seporsi-terakhir',
    name: 'Seporsi Terakhir',
    year: '2026',
    context: 'Campus surplus food rescue ("Last Portion")',
    role: 'Primary contributor',
    pillarCode: '02',
    pillarLabel: 'How I see',
    plainOutcome:
      'Campus canteens list safe leftover meals at roughly 45% off, and students reserve online then pick up at the counter with a QR code.',
    liveUrl: 'https://seporsi-terakhir.my.id',
    tagline:
      'Campus surplus food-rescue web app ("Last Portion" in Indonesian) where canteens list safe leftover meals at roughly 45% off.',
    voice: 'Leftover food is a timing problem. Hold it, show it, verify pickup, waste less.',
    generalOverview:
      'Seporsi Terakhir connects campus canteens holding safe leftover cooked meals with students looking for affordable food. Canteens post portions with cooking timestamps and roughly a 45 percent discount, and students reserve online then pick up on site with a QR code.',
    problem:
      'At closing time, perfectly edible cooked food often goes to waste because canteens have no fast way to list discounted portions with transparent cooking times for nearby students.',
    howItWorks: [
      'Canteen tenants list remaining portions with cooking time, ingredient/allergen notes, and roughly a 45 percent discount.',
      'The catalog only exposes meals still inside the safe selling window (120 to 240 minutes after cooking); expired listings close automatically.',
      'Students browse active portions, reserve in the web app, and show a pickup QR code at the canteen counter to scan and pay on site.',
      'Supabase PostgreSQL with Row Level Security (RLS) isolates student, tenant, and admin views while tracking rescued portions.',
    ],
    walkthroughLines: [
      [0, 1, 2, 3, 4],
      [5, 6, 7, 8, 9, 10, 11, 12],
      [13, 14, 15, 16, 17],
      [18, 19, 20, 21, 22, 23],
    ],
    storySteps: [
      {
        code: '01',
        title: 'Canteen lists surplus meals',
        detail:
          'Tenants post remaining cooked portions with cooking timestamp, allergen notes, and roughly a 45% campus discount.',
        telemetry: 'TENANT POST: ~45% OFF + COOK TIMESTAMP',
        activeLines: [0, 1, 2, 3],
      },
      {
        code: '02',
        title: 'Safe TTL & Supabase RLS',
        detail:
          'Only meals inside the 120-240 minute post-cook window stay visible; PostgreSQL RLS isolates student, tenant, and admin access.',
        telemetry: 'PG RLS: 3 ROLES ISOLATED // TTL ACTIVE',
        activeLines: [4, 5, 6, 7, 8, 9],
      },
      {
        code: '03',
        title: 'Reserve & QR counter pickup',
        detail:
          'Students reserve in the PWA and scan their pickup QR code directly at the canteen counter to pay on site.',
        telemetry: 'QR SCAN: PORTION RESCUED + LOGGED',
        activeLines: [10, 11],
      },
    ],
    stack: ['Next.js', 'Supabase', 'PostgreSQL', 'SSE'],
    stackRoles: [
      { layer: 'Web App & Offline Shell', tech: 'Next.js / React 19 / TypeScript / PWA' },
      { layer: 'Styling & Responsive UI', tech: 'Tailwind CSS / Role Proxy Routes' },
      { layer: 'Database & Access Isolation', tech: 'Supabase / PostgreSQL Row Level Security' },
      { layer: 'Media & Pickup Flow', tech: 'WebP Storage / QR Verification / CSV Export' },
    ],
    technicalHighlight:
      'Food-safety rules (120-240 minute post-cook selling windows, listing constraints, allergen metadata) and three-role isolation (student, tenant, admin) are enforced directly at the database layer via PostgreSQL RLS, paired with PWA offline fallback.',
    repos: [{ label: 'Seporsi-Terakhir', url: 'https://github.com/yayayapluto/Seporsi-Terakhir' }],
    previewTitle: '[04] SEPORSI TERAKHIR // CAMPUS RESCUE',
    previewAscii: [
      '+------------+     +-------------------+     +------------+',
      '|  CANTEEN   |---->|  PORTION CATALOG  |---->|  STUDENTS  |',
      '|  (Tenant)  |     | ~45% Off + TTL    |     | (Buyers)   |',
      '+-----+------+     +---------+---------+     +-----+------+',
      '      ^                      |                     |       ',
      '      |                      v                     |       ',
      '      |            +-------------------+           |       ',
      '      |            | SUPABASE + PG RLS |           |       ',
      '      |            | Auth + Storage    |           |       ',
      '      |            +---------+---------+           |       ',
      '      |                      |                     |       ',
      '      +-----[SCAN QR & PAY AT COUNTER]<------------+       ',
    ].join('\n'),
    mobileAsciiStrip: [
      '[CANTEEN] -> [~45% OFF + SAFE WINDOW] -> [STUDENTS]',
      '                     |                        |',
      '                     v                        v',
      '            [SUPABASE + RLS] <--------- [QR PICKUP]',
    ].join('\n'),
    architectureAscii: [
      '+------------------+      +------------------------+      +------------------+',
      '| Canteen (Tenant) |----->|    Next.js Web PWA     |----->| Campus Students  |',
      '| Post portions +  |      |   TypeScript + Guard   |      | Browse catalog   |',
      '| cook timestamp   |      |   Role Proxy Routes    |      | & reserve meal   |',
      '+--------+---------+      +-----------+------------+      +--------+---------+',
      '         |                            |                            |',
      '         |                            v                            |',
      '         |                +------------------------+               |',
      '         |                |   Supabase Platform    |               |',
      '         |                |  - PostgreSQL + RLS    |               |',
      '         |                |  - Auth (3 roles)      |               |',
      '         |                |  - WebP photo storage  |               |',
      '         |                +-----------+------------+               |',
      '         |                            |                            |',
      '         | [4] Scan QR                v [5] Impact log             | [3] Pickup QR',
      '         +<-----------------[ Reservation & QR ]<------------------+',
      '                                      |',
      '                                      v',
      '                          +------------------------+',
      '                          |    Admin Dashboard     |',
      '                          | Approvals + CSV export |',
      '                          +------------------------+',
    ].join('\n'),
    architectureSummary:
      'Seporsi Terakhir flow diagram: canteens post surplus meals with cook timestamps and ~45% discounts through the Next.js/TypeScript PWA into Supabase (PostgreSQL RLS, Auth, Storage), students reserve active portions and pick up via QR code, while admins manage tenant approvals and export logs.',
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
