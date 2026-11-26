// Zero-setup database: SQLite (pure JS via sql.js), saved to server/findit.sqlite
const initSqlJs = require('sql.js'), fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, 'findit.sqlite');
module.exports = async function openDb() {
  const SQL = await initSqlJs();
  const d = fs.existsSync(FILE) ? new SQL.Database(fs.readFileSync(FILE)) : new SQL.Database();
  d.run('PRAGMA foreign_keys=ON');
  d.run(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL, role TEXT DEFAULT 'user', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
  CREATE TABLE IF NOT EXISTS items(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, type TEXT NOT NULL,
    title TEXT NOT NULL, description TEXT, category TEXT, location TEXT, event_date TEXT, image TEXT, status TEXT DEFAULT 'open',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);
  CREATE TABLE IF NOT EXISTS claims(id INTEGER PRIMARY KEY AUTOINCREMENT, item_id INTEGER NOT NULL, user_id INTEGER NOT NULL,
    proof TEXT NOT NULL, status TEXT DEFAULT 'pending', created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(item_id) REFERENCES items(id) ON DELETE CASCADE, FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);`);
  const save = () => { fs.writeFileSync(FILE, Buffer.from(d.export())); d.run('PRAGMA foreign_keys=ON'); };
  save();
  // mysql2-compatible: query(sql, params) -> [rows] for SELECT, [{insertId}] for writes
  return {
    async query(sql, params = []) {
      const p = params.map((x) => (x === undefined ? null : x));
      if (/^\s*select/i.test(sql)) {
        const st = d.prepare(sql); st.bind(p); const rows = [];
        while (st.step()) rows.push(st.getAsObject());
        st.free(); return [rows];
      }
      d.run(sql, p);
      const insertId = d.exec('SELECT last_insert_rowid()')[0].values[0][0];
      save(); return [{ insertId }];
    },
  };
};
