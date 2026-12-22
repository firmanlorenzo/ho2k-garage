-- ═══════════════════════════════════════════════════════════════════════════
-- HO2K Garage — Seed Data
-- Password untuk SEMUA akun di bawah ini: password123
-- ═══════════════════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────────────────────────────────
-- USERS (1 admin, 2 mekanik, 3 customer)
-- ─────────────────────────────────────────────────────────────────────────
INSERT INTO users (id, name, email, password, role, phone, is_active) VALUES
('11111111-1111-1111-1111-111111111111', 'Admin HO2K',     'admin@ho2kgarage.com',   '$2b$10$WayxhMzVTGjBDQ55DzrKEuwDF1mAl3nMS8fapBDekauojKqRQ9u.y', 'admin',    '081200000001', true),
('22222222-2222-2222-2222-222222222222', 'Joko Mekanik',   'joko@ho2kgarage.com',    '$2b$10$WayxhMzVTGjBDQ55DzrKEuwDF1mAl3nMS8fapBDekauojKqRQ9u.y', 'mekanik',  '081200000002', true),
('33333333-3333-3333-3333-333333333333', 'Slamet Mekanik', 'slamet@ho2kgarage.com',  '$2b$10$WayxhMzVTGjBDQ55DzrKEuwDF1mAl3nMS8fapBDekauojKqRQ9u.y', 'mekanik',  '081200000003', true),
('44444444-4444-4444-4444-444444444444', 'Andi Wijaya',    'andi@gmail.com',         '$2b$10$WayxhMzVTGjBDQ55DzrKEuwDF1mAl3nMS8fapBDekauojKqRQ9u.y', 'customer', '081300000001', true),
('55555555-5555-5555-5555-555555555555', 'Siti Aminah',    'siti@gmail.com',         '$2b$10$WayxhMzVTGjBDQ55DzrKEuwDF1mAl3nMS8fapBDekauojKqRQ9u.y', 'customer', '081300000002', true),
('66666666-6666-6666-6666-666666666666', 'Budi Santoso',   'budi@gmail.com',         '$2b$10$WayxhMzVTGjBDQ55DzrKEuwDF1mAl3nMS8fapBDekauojKqRQ9u.y', 'customer', '081300000003', true);

-- ─────────────────────────────────────────────────────────────────────────
-- VEHICLES — kendaraan milik customer
-- ─────────────────────────────────────────────────────────────────────────
INSERT INTO vehicles (user_id, brand, model, plate_number, type) VALUES
('44444444-4444-4444-4444-444444444444', 'Honda',   'Beat 2022',     'L 1234 ABC', 'motor'),
('44444444-4444-4444-4444-444444444444', 'Yamaha',  'NMAX 2021',     'L 5678 DEF', 'motor'),
('55555555-5555-5555-5555-555555555555', 'Honda',   'Vario 160',     'L 9012 GHI', 'motor'),
('66666666-6666-6666-6666-666666666666', 'Suzuki',  'Satria F150',   'L 3456 JKL', 'motor');

-- ─────────────────────────────────────────────────────────────────────────
-- CATEGORIES — kategori spare parts motor
-- ─────────────────────────────────────────────────────────────────────────
INSERT INTO categories (id, name, slug, is_active) VALUES
('c1111111-1111-1111-1111-111111111111', 'Oli & Pelumas',   'oli-pelumas',   true),
('c2222222-2222-2222-2222-222222222222', 'Aki & Pengapian', 'aki-pengapian', true),
('c3333333-3333-3333-3333-333333333333', 'Ban & Velg',      'ban-velg',      true),
('c4444444-4444-4444-4444-444444444444', 'Rem & Kopling',   'rem-kopling',   true),
('c5555555-5555-5555-5555-555555555555', 'Rantai & Gear',   'rantai-gear',   true),
('c6666666-6666-6666-6666-666666666666', 'Filter',          'filter',        true),
('c7777777-7777-7777-7777-777777777777', 'Lampu Motor',     'lampu-motor',   true);

-- ─────────────────────────────────────────────────────────────────────────
-- PRODUCTS — spare parts motor
-- ─────────────────────────────────────────────────────────────────────────
INSERT INTO products (category_id, name, description, price, disc_price, stock, brand, rating, review_count, sold_count) VALUES
('c1111111-1111-1111-1111-111111111111', 'Oli Shell Helix HX7 10W-40 1L',        'Oli semi sintetis premium untuk perlindungan mesin optimal, cocok untuk iklim tropis dan penggunaan harian.', 85000,  75000,  150, 'Shell',     4.8, 312, 1200),
('c1111111-1111-1111-1111-111111111111', 'Castrol Actevo 4T 10W-40 1L',          'Oli motor semi sintetis Castrol Actevo 4T. Formula khusus untuk mesin 4-tak, melindungi dari gesekan.',        82000,  NULL,   90,  'Castrol',   4.7, 188, 800),
('c1111111-1111-1111-1111-111111111111', 'Yamalube All Round 4T 0.8L',           'Oli pelumas resmi Yamaha untuk semua jenis motor matic dan manual.',                                          67000,  NULL,   120, 'Yamalube',  4.6, 145, 950),
('c1111111-1111-1111-1111-111111111111', 'Federal MPX2 10W-30 0.8L',             'Oli mesin Federal MPX2 untuk performa motor sport dan bebek harian.',                                          47000,  39900,  200, 'Federal',   4.5, 98,  670),
('c2222222-2222-2222-2222-222222222222', 'Aki GS Astra MF NS60 45Ah',            'Aki maintenance free teknologi terkini, bebas perawatan dan tahan lama.',                                       850000, 780000, 30,  'GS Astra',  4.7, 98,  340),
('c2222222-2222-2222-2222-222222222222', 'Busi NGK Iridium CR9EIX',              'Busi iridium performa tinggi untuk semua jenis motor, ignition lebih sempurna dan hemat bahan bakar.',          85000,  NULL,   200, 'NGK',       4.9, 224, 2100),
('c3333333-3333-3333-3333-333333333333', 'Ban FDR Sport XR Evo 70/90-17',        'Ban tubeless untuk motor sport dan bebek, grip optimal di jalan basah dan kering.',                            245000, NULL,   60,  'FDR',       4.6, 87,  430),
('c3333333-3333-3333-3333-333333333333', 'Ban Bridgestone Battlax SC 90/80-14',  'Ban skuter premium untuk performa handling dan cengkraman optimal di jalan basah maupun kering.',              650000, 580000, 40,  'Bridgestone',4.6,55,  210),
('c4444444-4444-4444-4444-444444444444', 'Kampas Rem Depan Honda Beat/Vario',    'Kampas rem depan original untuk Honda Beat dan Vario series, daya pengereman optimal.',                       55000,  NULL,   100, 'Honda',     4.8, 156, 980),
('c4444444-4444-4444-4444-444444444444', 'Kampas Kopling Yamaha NMAX',           'Kampas kopling CVT untuk Yamaha NMAX, performa akselerasi lebih responsif.',                                   120000, 99000,  45,  'Yamaha',    4.7, 64,  290),
('c5555555-5555-5555-5555-555555555555', 'Rantai Motor DID 428H',                'Rantai motor DID kualitas tinggi, tahan lama dan minim suara.',                                                145000, NULL,   70,  'DID',       4.8, 112, 560),
('c6666666-6666-6666-6666-666666666666', 'Filter Oli Honda Original Beat/Vario','Filter oli original Honda untuk Beat, Vario, dan Scoopy, menjaga kebersihan oli mesin agar lebih awet.',        45000,  39000,  180, 'Honda',     4.9, 523, 2100),
('c6666666-6666-6666-6666-666666666666', 'Filter Udara Yamaha NMAX',             'Filter udara original Yamaha NMAX, menjaga performa pembakaran optimal.',                                      65000,  NULL,   90,  'Yamaha',    4.6, 78,  340),
('c7777777-7777-7777-7777-777777777777', 'Lampu LED Headlamp Universal H4',      'Lampu LED H4 terang dan hemat energi, cocok untuk berbagai jenis motor.',                                      95000,  79000,  110, 'Generic',   4.4, 67,  410);

-- ─────────────────────────────────────────────────────────────────────────
-- SERVICES — layanan servis motor
-- ─────────────────────────────────────────────────────────────────────────
INSERT INTO services (id, name, description, price, duration_minutes, category, rating, review_count) VALUES
('51111111-1111-1111-1111-111111111111', 'Tune Up Ringan Motor', 'Meliputi pengecekan dan penyetelan karburator/injeksi, busi, filter udara, rantai, dan ganti oli.', 150000, 60,  'tune-up',   4.8, 234),
('52222222-2222-2222-2222-222222222222', 'Tune Up Besar Motor',  'Servis lengkap motor: overhaul karburator/injeksi, setel klep, bersihkan throttle body, cek menyeluruh.', 350000, 180, 'tune-up',   4.9, 112),
('53333333-3333-3333-3333-333333333333', 'Ganti Oli Motor',      'Ganti oli mesin motor dengan oli pilihan. Termasuk pengecekan kebocoran dan kondisi mesin.', 85000,  30,  'ganti-oli', 4.9, 678),
('54444444-4444-4444-4444-444444444444', 'Servis Rem Motor',     'Cek dan setel sistem pengereman, ganti kampas rem jika diperlukan, cek minyak rem.', 120000, 60,  'rem',       4.7, 145),
('55555555-5555-5555-5555-555555555556', 'Tambal Ban Motor',     'Tambal ban tubeless atau ban dalam, termasuk cek tekanan angin dan kondisi velg.', 35000,  20,  'ban',       4.8, 320),
('56666666-6666-6666-6666-666666666666', 'Servis Injeksi Motor', 'Bersihkan throttle body dan injector, scan ECU, setel ulang sistem injeksi.', 200000, 90,  'injeksi',   4.7, 98);

-- ─────────────────────────────────────────────────────────────────────────
-- COUPONS — kupon diskon contoh
-- ─────────────────────────────────────────────────────────────────────────
INSERT INTO coupons (code, type, value, min_purchase, usage_limit, valid_until) VALUES
('HO2KBARU10',  'percent', 10,  50000,  100, now() + interval '90 days'),
('HEMAT20RB',   'fixed',   20000, 150000, 50,  now() + interval '60 days'),
('SERVISMURAH', 'percent', 15,  0,      200, now() + interval '120 days');

-- ─────────────────────────────────────────────────────────────────────────
-- CARTS — buat cart kosong untuk setiap customer
-- ─────────────────────────────────────────────────────────────────────────
INSERT INTO carts (user_id) VALUES
('44444444-4444-4444-4444-444444444444'),
('55555555-5555-5555-5555-555555555555'),
('66666666-6666-6666-6666-666666666666');

-- ─────────────────────────────────────────────────────────────────────────
-- NOTIFICATIONS — contoh notifikasi
-- ─────────────────────────────────────────────────────────────────────────
INSERT INTO notifications (user_id, title, message, type, is_read) VALUES
('44444444-4444-4444-4444-444444444444', 'Selamat Datang di HO2K Garage!', 'Terima kasih telah bergabung. Nikmati promo spesial untuk pengguna baru.', 'system', false),
('44444444-4444-4444-4444-444444444444', 'Kupon Baru Tersedia',           'Gunakan kode HO2KBARU10 untuk diskon 10% pembelian pertama Anda.',        'promo',  false);

-- ═══════════════════════════════════════════════════════════════════════════
-- DONE — Data contoh siap digunakan
-- Login demo:
--   Admin    : admin@ho2kgarage.com   / password123
--   Mekanik  : joko@ho2kgarage.com    / password123
--   Customer : andi@gmail.com         / password123
-- ═══════════════════════════════════════════════════════════════════════════
