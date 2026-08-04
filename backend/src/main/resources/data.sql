-- Data contoh untuk profil dev
INSERT INTO products (sku, name, category, stock, min_stock, created_at, updated_at) VALUES
('KBL-001', 'Kabel UTP Cat6 305m', 'Jaringan',      12, 5,  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('KBL-002', 'Konektor RJ45 (isi 100)', 'Jaringan',   4, 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('PRT-010', 'Kertas Thermal 80mm', 'Perangkat Kasir',30, 12, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('PRT-011', 'Printer Thermal 58mm', 'Perangkat Kasir',3, 3,  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('ATK-100', 'Tinta Refill Hitam', 'ATK',             25, 8,  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('ATK-101', 'Map Arsip Ordner', 'ATK',               60, 20, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('ELK-200', 'Adaptor 12V 2A', 'Elektronik',           0, 6,  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO stock_movements (product_id, type, quantity, balance_after, note, created_at) VALUES
(1, 'IN',  20, 20, 'Pembelian awal',            CURRENT_TIMESTAMP),
(1, 'OUT',  8, 12, 'Pemasangan kantor cabang',  CURRENT_TIMESTAMP),
(2, 'IN',  10, 10, 'Pembelian awal',            CURRENT_TIMESTAMP),
(2, 'OUT',  6,  4, 'Terminasi kabel lantai 2',  CURRENT_TIMESTAMP),
(3, 'IN',  30, 30, 'Restock bulanan',           CURRENT_TIMESTAMP),
(4, 'IN',   3,  3, 'Pembelian awal',            CURRENT_TIMESTAMP);
