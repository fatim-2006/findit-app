# FindIt – Campus Lost & Found
Stack: React (Vite) + Express + MySQL + JWT + bcrypt.

## Run
1. MySQL: `mysql -u root -p < server/schema.sql`
2. Server: `cd server && cp .env.example .env` (edit DB password) `&& npm install && npm start` (port 5000)
3. Client: `cd client && npm install && npm run dev` (port 5173, proxies /api to 5000)
Default admin (created on first start): admin@findit.com / Admin@123  -> change it.

## Test checklist
Register -> Login -> Report lost/found -> Edit/Delete own report -> Claim a found item -> Login as admin -> approve/reject claim -> Manage users (role/delete) -> user cannot open /admin.

## Notes
- Images are saved in `server/uploads` (JPG/PNG/WEBP/GIF, max 5MB). Old databases are migrated automatically (adds `items.image`).
- UI language: Arabic (default, RTL) / English, toggle in the navbar.

## No-database quick start
Default mode uses SQLite (file `server/findit.sqlite`): just `npm install && npm start` in server. For MySQL: set `DB_MODE=mysql` in `.env` and import `schema.sql`.
