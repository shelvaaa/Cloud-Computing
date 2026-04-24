const express = require('express');
const { Pool } = require('pg');
const path = require('path');

const app = express();
const port = 3000;

// Konfigurasi Database
const pool = new Pool({
    user: process.env.POSTGRES_USER || 'user_donasi',
    host: process.env.POSTGRES_HOST || 'db_donasi', 
    database: process.env.POSTGRES_DB || 'donasidb',
    password: process.env.POSTGRES_PASSWORD || 'passwordku',
    port: 5432,
});

app.use(express.json()); 

// PERBAIKAN PENTING 1: Mengarahkan Express untuk melayani file statis dari folder 'public'
app.use(express.static(path.join(__dirname, 'public'))); 

// PERBAIKAN PENTING 2: Mengatasi "Cannot GET /" dengan mengirim index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// =========================================================
//                  ENDPOINT CRUD DONATUR
// ... (Semua endpoint CRUD Donatur, Penerima, Transaksi, dan Laporan tetap sama) ...
// =========================================================

// CREATE (POST) Donatur
app.post('/api/donatur', async (req, res) => {
    const { nama, kontak } = req.body;
    try {
        if (!nama) return res.status(400).json({ error: 'Nama Donatur harus diisi.' });
        const result = await pool.query(
            'INSERT INTO donatur (nama, kontak) VALUES ($1, $2) RETURNING *',
            [nama, kontak || null]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error CREATE Donatur:', err.stack);
        res.status(500).json({ error: 'Gagal menyimpan data donatur.' });
    }
});

// READ (GET) Donatur
app.get('/api/donatur', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM donatur ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (err) {
        console.error('Error READ Donatur:', err.stack);
        res.status(500).json({ error: 'Gagal mengambil data donatur.' });
    }
});

// UPDATE (PUT) Donatur
app.put('/api/donatur/:id', async (req, res) => {
    const { id } = req.params;
    const { nama, kontak } = req.body;
    try {
        const result = await pool.query(
            'UPDATE donatur SET nama = $1, kontak = $2 WHERE id = $3 RETURNING *',
            [nama, kontak || null, id]
        );
        if (result.rowCount === 0) return res.status(404).json({ error: 'Donatur tidak ditemukan.' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error UPDATE Donatur:', err.stack);
        res.status(500).json({ error: 'Gagal memperbarui data donatur.' });
    }
});

// DELETE (DELETE) Donatur
app.delete('/api/donatur/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM donatur WHERE id = $1', [id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Donatur tidak ditemukan.' });
        res.status(204).send();
    } catch (err) {
        console.error('Error DELETE Donatur:', err.stack);
        res.status(500).json({ error: 'Gagal menghapus data donatur.' });
    }
});

// CREATE (POST) Penerima
app.post('/api/penerima', async (req, res) => {
    const { nama, alamat, kategori } = req.body;
    try {
        if (!nama || !alamat) return res.status(400).json({ error: 'Nama dan Alamat Penerima harus diisi.' });
        const result = await pool.query(
            'INSERT INTO penerima (nama, alamat, kategori) VALUES ($1, $2, $3) RETURNING *',
            [nama, alamat, kategori || 'Umum']
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error CREATE Penerima:', err.stack);
        res.status(500).json({ error: 'Gagal menyimpan data penerima.' });
    }
});

// READ (GET) Penerima
app.get('/api/penerima', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM penerima ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (err) {
        console.error('Error READ Penerima:', err.stack);
        res.status(500).json({ error: 'Gagal mengambil data penerima.' });
    }
});

// UPDATE (PUT) Penerima
app.put('/api/penerima/:id', async (req, res) => {
    const { id } = req.params;
    const { nama, alamat, kategori } = req.body;
    try {
        const result = await pool.query(
            'UPDATE penerima SET nama = $1, alamat = $2, kategori = $3 WHERE id = $4 RETURNING *',
            [nama, alamat, kategori || 'Umum', id]
        );
        if (result.rowCount === 0) return res.status(404).json({ error: 'Penerima tidak ditemukan.' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error UPDATE Penerima:', err.stack);
        res.status(500).json({ error: 'Gagal memperbarui data penerima.' });
    }
});

// DELETE (DELETE) Penerima
app.delete('/api/penerima/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM penerima WHERE id = $1', [id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Penerima tidak ditemukan.' });
        res.status(204).send();
    } catch (err) {
        console.error('Error DELETE Penerima:', err.stack);
        res.status(500).json({ error: 'Gagal menghapus data penerima.' });
    }
});

// CREATE (POST) Transaksi
app.post('/api/transaksi', async (req, res) => {
    const { id_donatur, id_penerima, jumlah, jenis_donasi } = req.body;
    try {
        if (!id_donatur || !id_penerima || !jumlah) {
            return res.status(400).json({ error: 'Donatur, Penerima, dan Jumlah harus diisi.' });
        }
        const result = await pool.query(
            'INSERT INTO transaksi_donasi (id_donatur, id_penerima, jumlah, jenis_donasi) VALUES ($1, $2, $3, $4) RETURNING *',
            [id_donatur, id_penerima, jumlah, jenis_donasi || 'Uang']
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error CREATE Transaksi:', err.stack);
        res.status(500).json({ error: 'Gagal menyimpan data transaksi.' });
    }
});

// READ (GET) Transaksi
app.get('/api/transaksi', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                t.id, t.jumlah, t.jenis_donasi, t.tanggal_donasi,
                d.nama AS nama_donatur,
                p.nama AS nama_penerima
            FROM transaksi_donasi t
            JOIN donatur d ON t.id_donatur = d.id
            JOIN penerima p ON t.id_penerima = p.id
            ORDER BY t.tanggal_donasi DESC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error('Error READ Transaksi:', err.stack);
        res.status(500).json({ error: 'Gagal mengambil data transaksi.' });
    }
});

// DELETE (DELETE) Transaksi
app.delete('/api/transaksi/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM transaksi_donasi WHERE id = $1', [id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Transaksi tidak ditemukan.' });
        res.status(204).send();
    } catch (err) {
        console.error('Error DELETE Transaksi:', err.stack);
        res.status(500).json({ error: 'Gagal menghapus data transaksi.' });
    }
});


// LAPORAN: Total Donasi
app.get('/api/laporan/total_donasi', async (req, res) => {
    try {
        const result = await pool.query('SELECT COALESCE(SUM(jumlah), 0) AS total_donasi FROM transaksi_donasi');
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error Laporan Total Donasi:', err.stack);
        res.status(500).json({ error: 'Gagal mengambil laporan total donasi.' });
    }
});


// Server Startup & Inisialisasi Tabel
app.listen(port, () => {
    console.log(`Server Donasi App berjalan di http://0.0.0.0:${port}`);
    
    // Inisialisasi Tabel-tabel
    pool.query(`
        -- Tabel DONATUR
        CREATE TABLE IF NOT EXISTS donatur (
            id SERIAL PRIMARY KEY,
            nama VARCHAR(100) NOT NULL,
            kontak VARCHAR(100),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        -- Tabel PENERIMA BANTUAN
        CREATE TABLE IF NOT EXISTS penerima (
            id SERIAL PRIMARY KEY,
            nama VARCHAR(100) NOT NULL,
            alamat TEXT NOT NULL,
            kategori VARCHAR(50) DEFAULT 'Umum',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        
        -- Tabel TRANSAKSI DONASI (Relasi Donatur dan Penerima)
        CREATE TABLE IF NOT EXISTS transaksi_donasi (
            id SERIAL PRIMARY KEY,
            id_donatur INT REFERENCES donatur(id) ON DELETE CASCADE,
            id_penerima INT REFERENCES penerima(id) ON DELETE CASCADE,
            jumlah NUMERIC(15, 2) NOT NULL,
            jenis_donasi VARCHAR(50) NOT NULL,
            tanggal_donasi TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `, (err) => {
        if (err) console.error('Gagal membuat tabel:', err.stack);
        else console.log('Tabel "donatur", "penerima", dan "transaksi_donasi" siap.');
    });
});
