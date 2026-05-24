const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'exhibitions',
  waitForConnections: true,
});

// 1. GET /api/cities
app.get('/api/cities', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, city, anchor, image FROM museums ORDER BY city ASC`
    );
    const cityMap = {};
    for (const row of rows) {
      if (!cityMap[row.city]) cityMap[row.city] = [];
      cityMap[row.city].push({
        id: row.id,
        name: row.name,
        anchor: row.anchor,
        image: row.image,
      });
    }
    const data = Object.keys(cityMap).sort().map(city => ({
      city,
      museums: cityMap[city],
    }));
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Adatbázis lekérdezési hiba' });
  }
});

// 2. GET /api/cities/:id
app.get('/api/cities/:id', async (req, res) => {
  try {
    const [museums] = await pool.query(
      'SELECT city FROM museums WHERE id = ?', [req.params.id]
    );
    if (museums.length === 0)
      return res.status(404).json({ success: false, error: 'A város nem található' });

    const city = museums[0].city;

    const [rows] = await pool.query(
      `SELECT
         v.id          AS visit_id,
         v.name        AS visit_name,
         v.description,
         v.visit_time,
         m.name        AS museum_name,
         m.anchor      AS museum_anchor,
         m.image       AS museum_image,
         t.name        AS type_name
       FROM visits v
       JOIN museums m ON m.id = v.museum_id
       JOIN types   t ON t.id = v.type_id
       WHERE m.city = ?`,
      [city]
    );
    res.json({ success: true, city, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Adatbázis lekérdezési hiba' });
  }
});

// 3. GET /api/visits/search/:keyword
app.get('/api/visits/search/:keyword', async (req, res) => {
  try {
    const kw = `%${req.params.keyword}%`;
    const [rows] = await pool.query(
      `SELECT
         v.id          AS visit_id,
         v.name        AS visit_name,
         v.description,
         v.visit_time,
         m.name        AS museum_name,
         m.city,
         m.anchor      AS museum_anchor,
         m.image       AS museum_image,
         t.name        AS type_name
       FROM visits v
       JOIN museums m ON m.id = v.museum_id
       JOIN types   t ON t.id = v.type_id
       WHERE v.name       LIKE ? OR
             v.description LIKE ? OR
             m.name        LIKE ? OR
             t.name        LIKE ?`,
      [kw, kw, kw, kw]
    );
    if (rows.length === 0)
      return res.json({ success: false, keyword: req.params.keyword, message: 'Nincs találat a keresésre' });

    res.json({ success: true, keyword: req.params.keyword, count: rows.length, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Adatbázis lekérdezési hiba' });
  }
});

// 4. PUT /api/visits/:id
app.put('/api/visits/:id', async (req, res) => {
  try {
    const { visit_time } = req.body;
    if (visit_time === undefined || typeof visit_time !== 'number')
      return res.status(400).json({ success: false, error: 'Hiányzik a visit_time mező vagy az érték nem szám' });

    const [check] = await pool.query('SELECT id FROM visits WHERE id = ?', [req.params.id]);
    if (check.length === 0)
      return res.status(404).json({ success: false, error: 'A látogatás nem található' });

    await pool.query('UPDATE visits SET visit_time = ? WHERE id = ?', [visit_time, req.params.id]);

    const [rows] = await pool.query(
      `SELECT
         v.id, v.name, v.description, v.visit_time,
         v.museum_id,
         m.name  AS museum_name,
         m.anchor AS museum_anchor,
         m.image  AS museum_image,
         v.type_id,
         t.name  AS type_name
       FROM visits v
       JOIN museums m ON m.id = v.museum_id
       JOIN types   t ON t.id = v.type_id
       WHERE v.id = ?`,
      [req.params.id]
    );
    res.json({ success: true, message: 'A látogatás időtartama sikeresen módosítva', data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Adatbázis lekérdezési hiba' });
  }
});

// 5. POST /api/types
app.post('/api/types', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || typeof name !== 'string')
      return res.status(400).json({ success: false, error: 'Hiányzik a name mező vagy nem string' });

    const [existing] = await pool.query('SELECT id FROM types WHERE name = ?', [name]);
    if (existing.length > 0)
      return res.status(409).json({ success: false, error: 'Ez a típus már létezik' });

    const [result] = await pool.query('INSERT INTO types (name) VALUES (?)', [name]);
    res.json({ success: true, message: 'Új típus sikeresen létrehozva', data: { id: result.insertId, name } });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Adatbázis lekérdezési hiba' });
  }
});

app.listen(3000, () => console.log('Backend fut: http://localhost:3000'));