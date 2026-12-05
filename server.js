import dotenv from 'dotenv';
import express from 'express';
import session from 'express-session';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Always load this project's own .env, regardless of the terminal's current folder.
dotenv.config({ path: path.join(__dirname, '.env'), override: true });
const app = express();
const DATA_FILE = path.join(__dirname, 'data', 'catalog.json');
const PORT_START = Number(process.env.PORT || 8000);
const isProduction = process.argv.includes('--production') || process.env.NODE_ENV === 'production';
const ADMIN_PASSWORD = String(process.env.ADMIN_PASSWORD || 'sekran0').trim();

app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));
app.use(session({
  name: 'abouadam.admin',
  secret: process.env.SESSION_SECRET || 'local-dev-change-this-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'strict', secure: false, maxAge: 8 * 60 * 60 * 1000 }
}));

const attempts = new Map();
function requireAdmin(req, res, next) {
  if (req.session?.isAdmin) return next();
  return res.status(401).json({ error: 'Accès privé. Connectez-vous.' });
}
async function readCatalog() {
  try { return JSON.parse(await fs.readFile(DATA_FILE, 'utf8')); }
  catch { return { categories: [], products: [] }; }
}
async function saveCatalog(catalog) {
  const temp = `${DATA_FILE}.tmp`;
  await fs.writeFile(temp, JSON.stringify(catalog, null, 2), 'utf8');
  await fs.rename(temp, DATA_FILE);
}

app.get('/api/catalog', async (_req, res) => res.json(await readCatalog()));
app.get('/api/auth/status', (req, res) => res.json({ authenticated: Boolean(req.session?.isAdmin) }));
app.post('/api/auth/login', (req, res) => {
  const ip = req.ip || 'local';
  const entry = attempts.get(ip) || { count: 0, blockedUntil: 0 };
  if (Date.now() < entry.blockedUntil) return res.status(429).json({ error: 'Trop de tentatives. Réessayez dans quelques minutes.' });
  const password = String(req.body?.password ?? '').trim();
  if (password !== ADMIN_PASSWORD) {
    entry.count += 1;
    if (entry.count >= 6) { entry.count = 0; entry.blockedUntil = Date.now() + 5 * 60 * 1000; }
    attempts.set(ip, entry);
    return res.status(401).json({ error: 'Mot de passe incorrect.' });
  }
  attempts.delete(ip);
  req.session.isAdmin = true;
  req.session.save(() => res.json({ ok: true }));
});
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('abouadam.admin');
    res.json({ ok: true });
  });
});
app.put('/api/catalog', requireAdmin, async (req, res) => {
  const catalog = req.body;
  if (!catalog || !Array.isArray(catalog.categories) || !Array.isArray(catalog.products)) {
    return res.status(400).json({ error: 'Format de catalogue invalide.' });
  }
  if (catalog.categories.length > 30 || catalog.products.length > 500) {
    return res.status(400).json({ error: 'Limite du catalogue dépassée.' });
  }
  for (const c of catalog.categories) {
    if (!c.id || !c.name || typeof c.cover !== 'string') return res.status(400).json({ error: 'Catégorie incomplète.' });
  }
  for (const p of catalog.products) {
    if (!p.id || !p.name || !p.categoryId || !p.image) return res.status(400).json({ error: 'Chaque produit doit avoir un nom, une catégorie et une image.' });
  }
  await saveCatalog(catalog);
  res.json({ ok: true, catalog });
});

if (isProduction) {
  const dist = path.join(__dirname, 'dist');
  app.use(express.static(dist));
  app.use((_req, res) => res.sendFile(path.join(dist, 'index.html')));
} else {
  const vite = await createViteServer({ server: { middlewareMode: true, hmr: true }, appType: 'spa' });
  app.use(vite.middlewares);
}

function listen(port) {
  const server = app.listen(port, '127.0.0.1', () => {
    console.log('\n  ABOU ADAM — React Live');
    console.log(`  Local: http://127.0.0.1:${port}`);
    console.log(`  Admin: http://127.0.0.1:${port}/admin`);
    console.log('  Admin password is loaded from this project folder .env file.');
    console.log('  Keep this terminal open while using the site.\n');
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && port < PORT_START + 10) return listen(port + 1);
    console.error(err);
    process.exit(1);
  });
}
listen(PORT_START);
