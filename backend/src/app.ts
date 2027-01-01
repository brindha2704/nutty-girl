import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'node:path';
import fs from 'node:fs';
import apiRoutes from './routes';
import { errorHandler } from './middleware/errorHandler.middleware';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);
app.use(
  cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
  })
);
app.use(express.json());

const rootDir = path.resolve(__dirname, '../..');

// Serve static assets from root assets directory
app.use('/assets', express.static(path.join(rootDir, 'assets')));

// Serve storefront static files
app.get('/styles.css', (_req, res) => {
  const filePath = path.join(rootDir, 'styles.css');
  if (fs.existsSync(filePath)) return res.sendFile(filePath);
  res.status(404).send('styles.css not found');
});

app.get('/app.js', (_req, res) => {
  const filePath = path.join(rootDir, 'app.js');
  if (fs.existsSync(filePath)) return res.sendFile(filePath);
  res.status(404).send('app.js not found');
});

app.get('/admin.css', (_req, res) => {
  const filePath = path.join(rootDir, 'admin.css');
  if (fs.existsSync(filePath)) return res.sendFile(filePath);
  res.status(404).send('admin.css not found');
});

app.get('/admin.js', (_req, res) => {
  const filePath = path.join(rootDir, 'admin.js');
  if (fs.existsSync(filePath)) return res.sendFile(filePath);
  res.status(404).send('admin.js not found');
});

app.get(['/admin', '/admin.html'], (_req, res) => {
  const filePath = path.join(rootDir, 'admin.html');
  if (fs.existsSync(filePath)) return res.sendFile(filePath);
  res.status(404).send('admin.html not found');
});

app.get('/storefront', (_req, res) => {
  const filePath = path.join(rootDir, 'index.html');
  if (fs.existsSync(filePath)) return res.sendFile(filePath);
  res.status(404).send('index.html not found');
});

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Nutty Girl E-Commerce API',
    timestamp: new Date().toISOString(),
  });
});

// REST API v1
app.use('/api/v1', apiRoutes);

// Root endpoint: API Dashboard & Quick Navigation
app.get('/', (req, res) => {
  if (req.query.view === 'storefront' || req.query.view === 'shop') {
    const filePath = path.join(rootDir, 'index.html');
    if (fs.existsSync(filePath)) return res.sendFile(filePath);
  }

  const acceptsHtml = req.accepts('html');
  const acceptsJson = req.accepts('json');

  if (acceptsJson && !acceptsHtml) {
    return res.json({
      service: 'Nutty Girl E-Commerce REST API',
      status: 'online',
      version: '1.0.0',
      port: 5000,
      documentation: '/api/v1',
      health: '/health',
      storefront: 'http://localhost:3000'
    });
  }

  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nutty Girl API — Server Online</title>
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
  <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #FAF5E4;
      --navy: #002E5D;
      --navy-light: #003e7a;
      --gold: #FED141;
      --gold-hover: #e5bc3b;
      --card-bg: #FFFFFF;
      --text: #1E293B;
      --text-muted: #526E8C;
      --border: #E2E8F0;
      --success: #16A34A;
      --success-bg: #DCFCE7;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px 20px;
    }
    .container {
      width: 100%;
      max-width: 840px;
    }
    .header {
      background: var(--navy);
      color: #FAF5E4;
      padding: 32px 36px;
      border-radius: 20px 20px 0 0;
      box-shadow: 0 10px 25px rgba(0, 46, 93, 0.15);
      position: relative;
    }
    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.25);
      color: #FFFFFF;
      padding: 6px 14px;
      border-radius: 9999px;
      font-size: 0.85rem;
      font-weight: 600;
      margin-bottom: 16px;
    }
    .status-dot {
      width: 10px;
      height: 10px;
      background: #22C55E;
      border-radius: 50%;
      box-shadow: 0 0 10px #22C55E;
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.6; transform: scale(0.9); }
    }
    h1 {
      font-family: 'Barlow Condensed', sans-serif;
      font-size: 2.5rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-bottom: 8px;
      color: var(--gold);
    }
    .subtitle {
      color: #B9D9EB;
      font-size: 1rem;
      line-height: 1.5;
    }
    .content {
      background: var(--card-bg);
      padding: 36px;
      border-radius: 0 0 20px 20px;
      border: 1px solid var(--border);
      border-top: none;
      box-shadow: 0 15px 35px rgba(0, 46, 93, 0.08);
    }
    .alert-banner {
      background: #EFF6FF;
      border: 1px solid #BFDBFE;
      border-left: 4px solid var(--navy);
      padding: 16px 20px;
      border-radius: 10px;
      margin-bottom: 28px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }
    .alert-text {
      color: var(--navy);
      font-size: 0.95rem;
      line-height: 1.5;
    }
    .alert-text strong {
      font-weight: 700;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 9px 18px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 0.9rem;
      text-decoration: none;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .btn-gold {
      background: var(--gold);
      color: var(--navy);
      border: 1px solid var(--gold);
    }
    .btn-gold:hover {
      background: var(--gold-hover);
      transform: translateY(-1px);
    }
    .btn-outline {
      background: transparent;
      color: var(--navy);
      border: 1px solid var(--navy);
    }
    .btn-outline:hover {
      background: var(--navy);
      color: #FAF5E4;
    }
    .section-title {
      font-family: 'Barlow Condensed', sans-serif;
      font-size: 1.35rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--navy);
      margin: 24px 0 14px 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .card {
      background: #F8FAFC;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px;
      transition: border-color 0.2s;
    }
    .card:hover {
      border-color: var(--navy);
    }
    .card-title {
      font-weight: 700;
      color: var(--navy);
      font-size: 0.95rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 6px;
    }
    .method-tag {
      font-size: 0.72rem;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 6px;
      text-transform: uppercase;
    }
    .method-get { background: #DCFCE7; color: #166534; }
    .method-post { background: #E0E7FF; color: #3730A3; }
    .card-desc {
      font-size: 0.85rem;
      color: var(--text-muted);
      line-height: 1.4;
      margin-bottom: 12px;
    }
    .card-link {
      font-size: 0.82rem;
      color: #0284C7;
      text-decoration: none;
      font-weight: 600;
      word-break: break-all;
    }
    .card-link:hover { text-decoration: underline; }
    .footer {
      text-align: center;
      margin-top: 32px;
      color: var(--text-muted);
      font-size: 0.85rem;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="status-badge">
        <span class="status-dot"></span>
        API Server Running on Port 5000
      </div>
      <h1>🌰 Nutty Girl REST API</h1>
      <p class="subtitle">E-Commerce backend server powered by Express, TypeScript &amp; Prisma ORM.</p>
    </div>
    <div class="content">
      <div class="alert-banner">
        <div class="alert-text">
          <strong>Looking for the Storefront?</strong><br>
          The interactive web application runs on <strong>http://localhost:3000</strong>.
        </div>
        <div style="display: flex; gap: 8px;">
          <a href="http://localhost:3000" class="btn btn-gold" target="_blank">Open Storefront (3000) &rarr;</a>
          <a href="/storefront" class="btn btn-outline">Preview on 5000</a>
        </div>
      </div>

      <div class="section-title">📦 Core Endpoints</div>
      <div class="grid">
        <div class="card">
          <div class="card-title">
            <span>Health Check</span>
            <span class="method-tag method-get">GET</span>
          </div>
          <p class="card-desc">Verify server status, uptime and timestamps.</p>
          <a href="/health" class="card-link" target="_blank">/health &rarr;</a>
        </div>
        <div class="card">
          <div class="card-title">
            <span>API Directory</span>
            <span class="method-tag method-get">GET</span>
          </div>
          <p class="card-desc">JSON listing of all available v1 REST endpoints.</p>
          <a href="/api/v1" class="card-link" target="_blank">/api/v1 &rarr;</a>
        </div>
        <div class="card">
          <div class="card-title">
            <span>Products</span>
            <span class="method-tag method-get">GET</span>
          </div>
          <p class="card-desc">Query products, filter by category, search or organic status.</p>
          <a href="/api/v1/products" class="card-link" target="_blank">/api/v1/products &rarr;</a>
        </div>
        <div class="card">
          <div class="card-title">
            <span>Categories</span>
            <span class="method-tag method-get">GET</span>
          </div>
          <p class="card-desc">Nuts, Seeds, Dry Fruits &amp; curated collections.</p>
          <a href="/api/v1/categories" class="card-link" target="_blank">/api/v1/categories &rarr;</a>
        </div>
        <div class="card">
          <div class="card-title">
            <span>Cart</span>
            <span class="method-tag method-get">GET</span>
          </div>
          <p class="card-desc">Retrieve items in active guest or customer harvest bag.</p>
          <a href="/api/v1/cart" class="card-link" target="_blank">/api/v1/cart &rarr;</a>
        </div>
        <div class="card">
          <div class="card-title">
            <span>Reviews</span>
            <span class="method-tag method-get">GET</span>
          </div>
          <p class="card-desc">Customer ratings and verified purchaser reviews.</p>
          <a href="/api/v1/reviews" class="card-link" target="_blank">/api/v1/reviews &rarr;</a>
        </div>
      </div>
    </div>
    <div class="footer">
      Nutty Girl Pantry &copy; 2026 — Artisanal Nuts, Seeds &amp; Dry Fruits
    </div>
  </div>
</body>
</html>`);
});

// 404 handler
app.use((req, res) => {
  if (req.accepts('html')) {
    res.status(404).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>404 Not Found — Nutty Girl API</title>
  <style>
    body {
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      background: #FAF5E4;
      color: #002E5D;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      text-align: center;
      padding: 20px;
    }
    h1 { font-size: 2.2rem; margin-bottom: 8px; }
    p { color: #526E8C; margin-bottom: 20px; }
    a {
      background: #002E5D;
      color: #FAF5E4;
      padding: 10px 20px;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <h1>🌰 404 — Endpoint Not Found</h1>
  <p>The path <code>${req.path}</code> does not exist on this API server.</p>
  <a href="/">&larr; Return to Nutty Girl API Dashboard</a>
</body>
</html>`);
  } else {
    res.status(404).json({
      error: 'Not Found',
      message: `Cannot ${req.method} ${req.path}`,
      availableEndpoints: ['/health', '/api/v1', '/api/v1/products', '/api/v1/categories']
    });
  }
});

// Global Error Handler
app.use(errorHandler);

export default app;
