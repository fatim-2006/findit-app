require('dotenv').config();
const express = require('express'), cors = require('cors'), bcrypt = require('bcryptjs'),
  jwt = require('jsonwebtoken'), mysql = require('mysql2/promise'), multer = require('multer'), path = require('path'), fs = require('fs');
const app = express(); app.use(cors(), express.json());
let db; // set at startup: SQLite (default) or MySQL (DB_MODE=mysql)
const UP = path.join(__dirname, 'uploads'); fs.mkdirSync(UP, { recursive: true });
app.use('/uploads', express.static(UP));
const upload = multer({
  storage: multer.diskStorage({ destination: UP, filename: (q, f, cb) => cb(null, Date.now() + '-' + Math.round(Math.random() * 1e6) + path.extname(f.originalname).toLowerCase()) }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (q, f, cb) => cb(null, /^image\/(jpeg|png|webp|gif)$/.test(f.mimetype)),
});
const SECRET = process.env.JWT_SECRET || 'change-me';

const auth = (adminOnly) => (req, res, next) => {
  try {
    req.user = jwt.verify((req.headers.authorization || '').split(' ')[1], SECRET);
    if (adminOnly && req.user.role !== 'admin') return res.status(403).json({ error: 'Admins only' });
    next();
  } catch { res.status(401).json({ error: 'Please log in' }); }
};
const h = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: 'Server error' }); });
const token = (u) => jwt.sign({ id: u.id, role: u.role, name: u.name }, SECRET, { expiresIn: '7d' });
const must = (res, ...vals) => vals.every(Boolean) || (res.status(400).json({ error: 'Missing required fields' }), false);

// auth
app.post('/api/register', h(async (req, res) => {
  const { name, email, password, consent } = req.body;
  if (!must(res, name, email, password)) return;
  if (!consent) return res.status(400).json({ error: 'You must accept the data consent' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  const [ex] = await db.query('SELECT id FROM users WHERE email=?', [email]);
  if (ex.length) return res.status(409).json({ error: 'Email already registered' });
  const [r] = await db.query('INSERT INTO users(name,email,password) VALUES(?,?,?)', [name, email, await bcrypt.hash(password, 10)]);
  const u = { id: r.insertId, role: 'user', name };
  res.json({ token: token(u), user: u });
}));
app.post('/api/login', h(async (req, res) => {
  const { email, password } = req.body;
  const [[u]] = await db.query('SELECT * FROM users WHERE email=?', [email]);
  if (!u || !(await bcrypt.compare(password || '', u.password))) return res.status(401).json({ error: 'Wrong email or password' });
  res.json({ token: token(u), user: { id: u.id, role: u.role, name: u.name } });
}));

// image upload
app.post('/api/upload', auth(), (req, res) => upload.single('image')(req, res, (err) => {
  if (err) return res.status(400).json({ error: 'Image must be under 5MB' });
  if (!req.file) return res.status(400).json({ error: 'Only JPG, PNG, WEBP or GIF images are allowed' });
  res.json({ url: '/uploads/' + req.file.filename });
}));

// items
app.get('/api/items', h(async (req, res) => {
  const { q, type, category } = req.query; const w = [], p = [];
  if (q) { w.push('(title LIKE ? OR description LIKE ? OR location LIKE ?)'); p.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  if (type) { w.push('type=?'); p.push(type); }
  if (category) { w.push('category=?'); p.push(category); }
  const [rows] = await db.query(`SELECT * FROM items ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY created_at DESC`, p);
  res.json(rows);
}));
app.get('/api/items/:id', h(async (req, res) => {
  const [[row]] = await db.query('SELECT i.*, u.name AS reporter FROM items i JOIN users u ON u.id=i.user_id WHERE i.id=?', [req.params.id]);
  row ? res.json(row) : res.status(404).json({ error: 'Item not found' });
}));
app.post('/api/items', auth(), h(async (req, res) => {
  const { type, title, description, category, location, event_date, image } = req.body;
  if (!must(res, ['lost', 'found'].includes(type), title)) return;
  const [r] = await db.query('INSERT INTO items(user_id,type,title,description,category,location,event_date,image) VALUES(?,?,?,?,?,?,?,?)',
    [req.user.id, type, title, description, category, location, event_date || null, image || null]);
  res.json({ id: r.insertId });
}));
const ownerOrAdmin = async (req, res) => {
  const [[it]] = await db.query('SELECT user_id FROM items WHERE id=?', [req.params.id]);
  if (!it) return res.status(404).json({ error: 'Item not found' }), false;
  if (it.user_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Not allowed' }), false;
  return true;
};
app.put('/api/items/:id', auth(), h(async (req, res) => {
  if (!(await ownerOrAdmin(req, res))) return;
  const { title, description, category, location, event_date, image } = req.body;
  await db.query('UPDATE items SET title=?,description=?,category=?,location=?,event_date=?,image=? WHERE id=?',
    [title, description, category, location, event_date || null, image || null, req.params.id]);
  res.json({ ok: true });
}));
app.delete('/api/items/:id', auth(), h(async (req, res) => {
  if (!(await ownerOrAdmin(req, res))) return;
  await db.query('DELETE FROM items WHERE id=?', [req.params.id]); res.json({ ok: true });
}));
app.get('/api/my/items', auth(), h(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM items WHERE user_id=? ORDER BY created_at DESC', [req.user.id]); res.json(rows);
}));

// claims
app.post('/api/claims', auth(), h(async (req, res) => {
  const { item_id, proof } = req.body;
  if (!must(res, item_id, proof)) return;
  const [[it]] = await db.query('SELECT * FROM items WHERE id=?', [item_id]);
  if (!it || it.status !== 'open') return res.status(400).json({ error: 'This item is not available' });
  if (it.user_id === req.user.id) return res.status(400).json({ error: 'You cannot claim your own report' });
  const [dup] = await db.query("SELECT id FROM claims WHERE item_id=? AND user_id=? AND status='pending'", [item_id, req.user.id]);
  if (dup.length) return res.status(409).json({ error: 'You already have a pending request for this item' });
  await db.query('INSERT INTO claims(item_id,user_id,proof) VALUES(?,?,?)', [item_id, req.user.id, proof]);
  res.json({ ok: true });
}));
app.get('/api/my/claims', auth(), h(async (req, res) => {
  const [rows] = await db.query('SELECT c.*, i.title FROM claims c JOIN items i ON i.id=c.item_id WHERE c.user_id=? ORDER BY c.created_at DESC', [req.user.id]);
  res.json(rows);
}));

// admin
app.get('/api/admin/stats', auth(true), h(async (req, res) => {
  const [[s]] = await db.query(`SELECT (SELECT COUNT(*) FROM items) items, (SELECT COUNT(*) FROM items WHERE type='lost') lost,
    (SELECT COUNT(*) FROM items WHERE type='found') found, (SELECT COUNT(*) FROM items WHERE status='returned') returned,
    (SELECT COUNT(*) FROM claims WHERE status='pending') pending, (SELECT COUNT(*) FROM users) users`);
  res.json(s);
}));
app.get('/api/admin/claims', auth(true), h(async (req, res) => {
  const [rows] = await db.query(`SELECT c.*, i.title, u.name AS claimant, u.email FROM claims c
    JOIN items i ON i.id=c.item_id JOIN users u ON u.id=c.user_id ORDER BY c.status='pending' DESC, c.created_at DESC`);
  res.json(rows);
}));
app.put('/api/admin/claims/:id', auth(true), h(async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const [[c]] = await db.query('SELECT * FROM claims WHERE id=?', [req.params.id]);
  if (!c) return res.status(404).json({ error: 'Not found' });
  await db.query('UPDATE claims SET status=? WHERE id=?', [status, c.id]);
  if (status === 'approved') {
    await db.query("UPDATE items SET status='returned' WHERE id=?", [c.item_id]);
    await db.query("UPDATE claims SET status='rejected' WHERE item_id=? AND id<>? AND status='pending'", [c.item_id, c.id]);
  }
  res.json({ ok: true });
}));
app.get('/api/admin/users', auth(true), h(async (req, res) => {
  const [rows] = await db.query('SELECT id,name,email,role,created_at FROM users ORDER BY id'); res.json(rows);
}));
app.put('/api/admin/users/:id', auth(true), h(async (req, res) => {
  if (!['user', 'admin'].includes(req.body.role)) return res.status(400).json({ error: 'Invalid role' });
  await db.query('UPDATE users SET role=? WHERE id=?', [req.body.role, req.params.id]); res.json({ ok: true });
}));
app.delete('/api/admin/users/:id', auth(true), h(async (req, res) => {
  if (+req.params.id === req.user.id) return res.status(400).json({ error: 'You cannot delete yourself' });
  await db.query('DELETE FROM users WHERE id=?', [req.params.id]); res.json({ ok: true });
}));

(async () => {
  try {
    db = process.env.DB_MODE === 'mysql'
      ? mysql.createPool({ host: process.env.DB_HOST || 'localhost', user: process.env.DB_USER || 'root', password: process.env.DB_PASS || '', database: process.env.DB_NAME || 'findit' })
      : await require('./db-sqlite')();
    try { await db.query('ALTER TABLE items ADD COLUMN image VARCHAR(255)'); } catch {} // auto-migrate old DBs
    const [a] = await db.query("SELECT id FROM users WHERE role='admin' LIMIT 1");
    if (!a.length) {
      await db.query("INSERT INTO users(name,email,password,role) VALUES('Admin','admin@findit.com',?, 'admin')", [await bcrypt.hash('Admin@123', 10)]);
      console.log('Created admin: admin@findit.com / Admin@123');
    }
  } catch (e) { console.error('DB error:', e.message); }
  app.listen(process.env.PORT || 5000, () => console.log('API on port ' + (process.env.PORT || 5000)));
})();
