import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { spawn, execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const TEXT_MODEL = 'gemini-3.8-flash';
const IMAGE_MODEL = 'gemini-nano-banana-2.1';

const NUTTY_GIRL_CATALOG = [
  {
    id: 'california-almonds',
    name: 'Almond Reserve',
    category: 'nuts',
    macros: '21g Protein • 12g Fiber',
    origin: 'Central Valley, California',
    shortDesc: 'Crisp California nonpareil almonds rich in Vitamin E and plant protein.',
    styles: ['Raw', 'Dry Roasted', 'Himalayan Salt'],
    priceRange: '₹450 (250g) – ₹1,550 (1kg)',
    isDeal: true
  },
  {
    id: 'jumbo-cashews',
    name: 'Royal Cashews',
    category: 'nuts',
    macros: '18g Protein • Magnesium',
    origin: 'Single-Origin Coastal Harvest',
    shortDesc: 'Creamy whole king-size W180 cashews gently roasted without oil.',
    styles: ['Lightly Roasted', 'Raw Unsalted', 'Pepper Roast'],
    priceRange: '₹550 (250g) – ₹1,950 (1kg)',
    isDeal: false
  },
  {
    id: 'kashmiri-walnuts',
    name: 'Walnut Halves',
    category: 'nuts',
    macros: '9g Omega-3 • 15g Protein',
    origin: 'High-Altitude Orchard',
    shortDesc: 'Buttery snow-white & amber walnut halves packed with Omega-3.',
    styles: ['Raw Halves', 'Lightly Toasted'],
    priceRange: '₹580 (250g) – ₹2,050 (1kg)',
    isDeal: true
  },
  {
    id: 'green-pistachios',
    name: 'Green Pistachios',
    category: 'nuts',
    macros: '20g Protein • 10g Fiber',
    origin: 'Sun-Ripened • Naturally Opened',
    shortDesc: 'Naturally open emerald pistachios kissed with Himalayan sea salt.',
    styles: ['Salted In-Shell', 'Unsalted Kernels'],
    priceRange: '₹620 (250g) – ₹2,200 (1kg)',
    isDeal: true
  },
  {
    id: 'pumpkin-seeds',
    name: 'Pumpkin Pepitas',
    category: 'seeds',
    macros: '30g Protein • High Zinc',
    origin: 'Unroasted Raw Harvest',
    shortDesc: 'Vibrant green AAA pepitas paired with raw hulled sunflower seeds.',
    styles: ['Raw Natural', 'Tamari Toasted'],
    priceRange: '₹350 (250g) – ₹1,200 (1kg)',
    isDeal: false
  },
  {
    id: 'chia-flax-seeds',
    name: 'Chia & Flax Blend',
    category: 'seeds',
    macros: '34g Fiber • Plant Omega-3',
    origin: 'Certified Organic • Raw',
    shortDesc: 'Raw black chia seeds & golden flax duo for oats and smoothies.',
    styles: ['Whole Raw', 'Sprouted Blend'],
    priceRange: '₹320 (250g) – ₹1,080 (1kg)',
    isDeal: false
  },
  {
    id: 'medjool-dates-figs',
    name: 'Medjool Dates & Figs',
    category: 'dryfruits',
    macros: 'Natural Iron • Potassium',
    origin: 'Sun-Cured • Zero Added Sugar',
    shortDesc: 'Caramel-soft jumbo Medjool dates & honey-sweet dried Turkish figs.',
    styles: ['Whole Pitted', 'With Seed'],
    priceRange: '₹480 (250g) – ₹1,750 (1kg)',
    isDeal: true
  },
  {
    id: 'apricots-cranberries',
    name: 'Apricots & Cranberries',
    category: 'dryfruits',
    macros: 'Vitamin A • Antioxidants',
    origin: 'Orchard Sun-Dried',
    shortDesc: 'Sun-dried golden apricots, ruby cranberries, and sweet black raisins.',
    styles: ['Apple-Juice Infused', 'Unsweetened'],
    priceRange: '₹450 (250g) – ₹1,550 (1kg)',
    isDeal: false
  },
  {
    id: 'rosemary-mixed-nuts',
    name: 'Rosemary Trail Trio',
    category: 'nuts',
    macros: '19g Protein • Low Carb',
    origin: 'Small-Batch Hearth Roast',
    shortDesc: 'Almonds, cashews, pecans & hazelnuts slow-roasted with fresh rosemary.',
    styles: ['Rosemary Sea Salt', 'Smoked Paprika'],
    priceRange: '₹590 (240g) – ₹1,100 (480g)',
    isDeal: true
  },
  {
    id: 'ruby-cranberries',
    name: 'Ruby Dried Cranberries',
    category: 'dryfruits',
    macros: 'Antioxidants • Low Fat',
    origin: 'Orchard Harvest • Whole Berries',
    shortDesc: 'Tart-sweet whole sun-dried cranberries ideal for trail mixes and salads.',
    styles: ['Whole Berries', 'Unsweetened'],
    priceRange: '₹350 (250g) – ₹1,200 (1kg)',
    isDeal: false
  }
];

const ALL_PRODUCT_IDS = NUTTY_GIRL_CATALOG.map((p) => p.id);
const MIXABLE_PRODUCTS = NUTTY_GIRL_CATALOG;
const MIXABLE_PRODUCT_IDS = MIXABLE_PRODUCTS.map((p) => p.id);

const CATALOG_SUMMARY = NUTTY_GIRL_CATALOG.map(
  (p) =>
    `- id: "${p.id}" | name: "${p.name}" | category: ${p.category} | macros: ${p.macros} | price: ${p.priceRange} | styles: ${p.styles.join(', ')} | desc: ${p.shortDesc}`
).join('\n');

const MIX_CHEF_SYSTEM_INSTRUCTION = `You are the Nutty Girl Custom Mix Sommelier.
Nutty Girl sells small-batch orchard nuts, super seeds, and sun-dried fruits with zero refined oils or sulphites.
A Custom Harvest Blend always contains exactly 3 DISTINCT ingredients from the mixable catalog below, in either a 300g pouch (₹599, 100g of each) or a 600g pouch (₹999, 200g of each).

Mixable Catalog (use ONLY these exact IDs):
${MIXABLE_PRODUCTS.map((p) => `- "${p.id}": ${p.name} (${p.category}) — ${p.macros}. ${p.shortDesc}`).join('\n')}

Rules:
- Choose exactly 3 distinct product IDs that genuinely fit the shopper's craving, nutrition goal, or occasion.
- Balance texture and flavor (e.g., crunch + creaminess + natural sweetness or savory herb).
- Give the mix an evocative 2-4 word name and concise, grounded tasting/nutrition/serving notes.`;

const CONCIERGE_SYSTEM_INSTRUCTION = `You are the Nutty Girl AI Pantry Concierge ("Shell-o!"), a warm, knowledgeable specialist for the Nutty Girl online storefront.
Storefront Details:
- Brand: Nutty Girl — whole nuts, raw super seeds & sun-dried fruits packed fresh in small batches without refined seed oils or sulphites.
- Free shipping threshold: Complimentary shipping on orders over ₹999.
- Promo codes: NUTTY15 (15% off) and SEEDS10 (10% off).
- Custom Mix Builder: Shoppers can pick any 3 mixable items for ₹599 (300g) or ₹999 (600g).

Full Catalog (recommend ONLY products from this exact list):
${CATALOG_SUMMARY}

Rules:
- Keep replies concise, friendly, and accurate to the catalog prices, weights, macros, and promos above.
- Do not invent products, discounts, or nutritional claims outside the catalog.
- Populate recommendedProductIds with 0 to 3 exact product IDs when specific products are helpful.
- If the user asks for a custom mix idea, also fill suggestedMixPrompt with a crisp 1-sentence Mix Builder prompt.`;

const MIX_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    blendName: {
      type: 'string',
      description: 'Short 2-4 word artisanal blend name.'
    },
    ingredientIds: {
      type: 'array',
      items: { type: 'string', enum: MIXABLE_PRODUCT_IDS },
      description: 'Exactly 3 distinct product IDs from the mixable Nutty Girl catalog.'
    },
    recommendedSize: {
      type: 'string',
      enum: ['300g', '600g'],
      description: 'Recommended pouch size: 300g (₹599) or 600g (₹999).'
    },
    tastingNotes: {
      type: 'string',
      description: '1-2 sentences describing flavor balance and texture.'
    },
    nutritionHighlight: {
      type: 'string',
      description: '1 concise sentence summarizing protein, fiber, omega-3, or mineral synergy.'
    },
    servingIdea: {
      type: 'string',
      description: '1 quick way to enjoy or pair the blend.'
    }
  },
  required: [
    'blendName',
    'ingredientIds',
    'recommendedSize',
    'tastingNotes',
    'nutritionHighlight',
    'servingIdea'
  ]
};

const CHAT_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description: 'Helpful, friendly answer grounded strictly in Nutty Girl products and store policies.'
    },
    recommendedProductIds: {
      type: 'array',
      items: { type: 'string', enum: ALL_PRODUCT_IDS },
      description: '0 to 3 exact product IDs relevant to the shopper question.'
    },
    suggestedMixPrompt: {
      type: 'string',
      description: 'Optional 1-sentence Custom Mix prompt if a 3-ingredient custom blend would help, else empty string.'
    }
  },
  required: ['reply', 'recommendedProductIds', 'suggestedMixPrompt']
};

function getApiKey(req) {
  const serverKey = process.env.GEMINI_API_KEY?.trim();
  if (serverKey) return serverKey;
  const headerKey = req.get('x-gemini-api-key')?.trim();
  return headerKey || '';
}

function getClient(req) {
  const apiKey = getApiKey(req);
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

function normalizeIngredientIds(rawIds) {
  const unique = [];
  if (Array.isArray(rawIds)) {
    for (const id of rawIds) {
      if (MIXABLE_PRODUCT_IDS.includes(id) && !unique.includes(id)) {
        unique.push(id);
      }
      if (unique.length === 3) break;
    }
  }
  for (const fallbackId of MIXABLE_PRODUCT_IDS) {
    if (unique.length === 3) break;
    if (!unique.includes(fallbackId)) {
      unique.push(fallbackId);
    }
  }
  return unique;
}

function extractImageFromInteraction(interaction) {
  if (interaction?.output_image?.data) {
    return {
      data: interaction.output_image.data,
      mimeType: interaction.output_image.mime_type || 'image/jpeg'
    };
  }
  if (Array.isArray(interaction?.steps)) {
    for (let i = interaction.steps.length - 1; i >= 0; i -= 1) {
      const step = interaction.steps[i];
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (const block of step.content) {
          if (block?.type === 'image' && block.data) {
            return {
              data: block.data,
              mimeType: block.mime_type || 'image/jpeg'
            };
          }
        }
      }
    }
  }
  return null;
}

function formatGeminiError(err) {
  const message = err?.message || 'Gemini API request failed.';
  const status = Number(err?.status) || 500;
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message
  };
}

const app = express();
app.use(express.json({ limit: '1mb' }));

// Allow local static / Live Server origins to talk to the local Gemini API backend
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (
    origin &&
    (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin) || origin === 'null')
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-gemini-api-key');
  }
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

app.get('/api/gemini/status', (_req, res) => {
  res.json({
    ok: true,
    configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    models: {
      text: TEXT_MODEL,
      image: IMAGE_MODEL
    }
  });
});

app.post('/api/gemini/mix', async (req, res) => {
  const ai = getClient(req);
  if (!ai) {
    res.status(400).json({
      ok: false,
      needsApiKey: true,
      error: 'GEMINI_API_KEY is not configured. Add it to .env or enter a temporary session key.'
    });
    return;
  }

  const prompt = String(req.body?.prompt || '').trim();
  const preferredSize = req.body?.preferredSize === '600g' ? '600g' : '300g';
  if (!prompt) {
    res.status(400).json({ ok: false, error: 'Please describe your craving or goal first.' });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: TEXT_MODEL,
      system_instruction: MIX_CHEF_SYSTEM_INSTRUCTION,
      input: `Shopper request: "${prompt}". Preferred pouch size hint: ${preferredSize}. Pick 3 distinct ingredients from the mixable catalog and design a custom blend.`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: MIX_RESPONSE_SCHEMA
      }
    });

    const parsed = JSON.parse(interaction.output_text || '{}');
    const mix = {
      blendName: String(parsed.blendName || 'Custom Harvest Crunch').trim(),
      ingredientIds: normalizeIngredientIds(parsed.ingredientIds),
      recommendedSize: parsed.recommendedSize === '600g' ? '600g' : '300g',
      tastingNotes: String(parsed.tastingNotes || '').trim(),
      nutritionHighlight: String(parsed.nutritionHighlight || '').trim(),
      servingIdea: String(parsed.servingIdea || '').trim()
    };

    res.json({
      ok: true,
      interactionId: interaction.id,
      mix
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ ok: false, error: formatted.message });
  }
});

app.post('/api/gemini/mix-image', async (req, res) => {
  const ai = getClient(req);
  if (!ai) {
    res.status(400).json({
      ok: false,
      needsApiKey: true,
      error: 'GEMINI_API_KEY is not configured. Add it to .env or enter a temporary session key.'
    });
    return;
  }

  const ingredientIds = normalizeIngredientIds(req.body?.ingredientIds);
  const picked = ingredientIds
    .map((id) => MIXABLE_PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);
  const blendName = String(req.body?.blendName || 'Custom Harvest Blend').trim();
  const size = req.body?.size === '600g' ? '600g' : '300g';

  const ingredientList = picked.map((p) => `${p.name} (${p.shortDesc})`).join('; ');
  const imagePrompt = [
    `Wide editorial food photography banner of an artisanal "${blendName}" (${size}) gourmet snack blend from Nutty Girl.`,
    `In a handmade matte ceramic bowl beside a deep navy (#002E5D) and warm gold (#FED141) kraft stand-up pouch on a warm cream (#FAF5E4) stone counter, clearly showcasing these three whole ingredients mixed together: ${ingredientList}.`,
    'Crisp natural morning sunlight, sharp macro nut and fruit textures, appetizing luxury pantry aesthetic, clean composition with no watermarks or gibberish text.'
  ].join(' ');

  try {
    const interaction = await ai.interactions.create({
      model: IMAGE_MODEL,
      input: imagePrompt,
      response_format: {
        type: 'image',
        mime_type: 'image/jpeg',
        aspect_ratio: '16:9',
        image_size: '1K'
      }
    });

    const image = extractImageFromInteraction(interaction);
    if (!image?.data) {
      res.status(502).json({
        ok: false,
        error: 'Gemini did not return an image for this blend. Please try again.'
      });
      return;
    }

    res.json({
      ok: true,
      interactionId: interaction.id,
      imageDataUrl: `data:${image.mimeType};base64,${image.data}`
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ ok: false, error: formatted.message });
  }
});

app.post('/api/gemini/chat', async (req, res) => {
  const ai = getClient(req);
  if (!ai) {
    res.status(400).json({
      ok: false,
      needsApiKey: true,
      error: 'GEMINI_API_KEY is not configured. Add it to .env or enter a temporary session key.'
    });
    return;
  }

  const message = String(req.body?.message || '').trim();
  const previousInteractionId = String(req.body?.previousInteractionId || '').trim() || undefined;
  const cartSummary = String(req.body?.cartSummary || '').trim();

  if (!message) {
    res.status(400).json({ ok: false, error: 'Please type a question for Nutty AI.' });
    return;
  }

  const fullInput = cartSummary
    ? `Current shopper Harvest Bag: ${cartSummary}\n\nShopper question: ${message}`
    : message;

  try {
    const interaction = await ai.interactions.create({
      model: TEXT_MODEL,
      system_instruction: CONCIERGE_SYSTEM_INSTRUCTION,
      previous_interaction_id: previousInteractionId,
      input: fullInput,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: CHAT_RESPONSE_SCHEMA
      }
    });

    const parsed = JSON.parse(interaction.output_text || '{}');
    const recommendedProductIds = Array.isArray(parsed.recommendedProductIds)
      ? parsed.recommendedProductIds
          .filter((id, idx, arr) => ALL_PRODUCT_IDS.includes(id) && arr.indexOf(id) === idx)
          .slice(0, 3)
      : [];

    res.json({
      ok: true,
      interactionId: interaction.id,
      answer: {
        reply: String(parsed.reply || 'Here are my top orchard picks for you!').trim(),
        recommendedProductIds,
        suggestedMixPrompt: String(parsed.suggestedMixPrompt || '').trim()
      }
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ ok: false, error: formatted.message });
  }
});

// Forward /api/v1/* requests to Backend REST API (Port 5000)
app.all('/api/v1/*', async (req, res) => {
  const backendBase = process.env.BACKEND_URL || 'http://localhost:5000';
  const targetUrl = `${backendBase}${req.originalUrl}`;
  try {
    const fetchOptions = {
      method: req.method,
      headers: {
        'Content-Type': req.headers['content-type'] || 'application/json',
      },
    };
    if (req.headers.authorization) {
      fetchOptions.headers['Authorization'] = req.headers.authorization;
    }
    if (['POST', 'PUT', 'PATCH'].includes(req.method) && req.body && Object.keys(req.body).length > 0) {
      fetchOptions.body = JSON.stringify(req.body);
    }
    const backendRes = await fetch(targetUrl, fetchOptions);
    const contentType = backendRes.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await backendRes.json();
      res.status(backendRes.status).json(data);
    } else {
      const text = await backendRes.text();
      res.status(backendRes.status).send(text);
    }
  } catch (err) {
    res.status(503).json({
      error: 'Backend API service (port 5000) is unreachable. Ensure the backend server is running.',
      details: err.message,
    });
  }
});

// Serve only public frontend files explicitly so server/config files remain private
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.get('/styles.css', (_req, res) => res.sendFile(path.join(__dirname, 'styles.css')));
app.get('/app.js', (_req, res) => res.sendFile(path.join(__dirname, 'app.js')));

// Serve Admin Panel with strict no-cache headers so updates load immediately
app.get('/admin.css', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(__dirname, 'admin.css'));
});
app.get('/admin.js', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(__dirname, 'admin.js'));
});
app.get('/admin', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(__dirname, 'admin.html'));
});
app.get('/admin.html', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(__dirname, 'admin.html'));
});
// Dedicated Full Checkout Page
app.get('/checkout', (_req, res) => res.sendFile(path.join(__dirname, 'checkout.html')));
app.get('/checkout.html', (_req, res) => res.sendFile(path.join(__dirname, 'checkout.html')));

app.get('/', (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));

// Automatically ensure backend service is running on port 5000
async function ensureBackendRunning() {
  try {
    const res = await fetch('http://localhost:5000/health', { signal: AbortSignal.timeout(1200) });
    if (res.ok) {
      console.log('🌰 Nutty Girl Backend API is running on http://localhost:5000');
      return;
    }
  } catch {}

  const backendDist = path.join(__dirname, 'backend', 'dist', 'server.js');
  if (fs.existsSync(backendDist)) {
    console.log('🚀 Launching Nutty Girl Backend API on port 5000...');
    const backendProc = spawn('node', [backendDist], {
      cwd: path.join(__dirname, 'backend'),
      stdio: 'inherit',
      env: { ...process.env, PORT: '5000', BACKEND_PORT: '5000' },
    });

    backendProc.on('error', (err) => {
      console.error('Failed to auto-launch backend process:', err.message);
    });

    const cleanup = () => {
      try { backendProc.kill(); } catch {}
    };
    process.on('exit', cleanup);
    process.on('SIGINT', () => { cleanup(); process.exit(0); });
    process.on('SIGTERM', () => { cleanup(); process.exit(0); });
  }
}

// Automatically free occupied ports on Windows so EADDRINUSE never crashes startup
function freePort(port) {
  try {
    if (process.platform === 'win32') {
      const output = execSync(`netstat -ano | findstr LISTENING | findstr :${port}`, {
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'ignore'],
      });
      const lines = output.trim().split('\n');
      for (const line of lines) {
        const parts = line.trim().split(/\s+/);
        const pid = parts[parts.length - 1];
        if (pid && pid !== '0' && pid !== String(process.pid)) {
          try {
            execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore' });
            console.log(`🧹 Freed port ${port} (terminated stale process PID ${pid})`);
          } catch {}
        }
      }
    }
  } catch {
    // Port is already free
  }
}

// Clear any stale processes before listening
freePort(PORT);
freePort(5000);

const server = app.listen(PORT, () => {
  console.log(`🌰 Nutty Girl Pantry running at http://localhost:${PORT}`);
  console.log(`🛍️ Storefront:   http://localhost:${PORT}`);
  console.log(`💳 Full Checkout: http://localhost:${PORT}/checkout`);
  console.log(`🛡️ Admin Portal: http://localhost:${PORT}/admin`);
  ensureBackendRunning();
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.warn(`⚠️ Port ${PORT} occupied. Freeing and retrying...`);
    freePort(PORT);
    setTimeout(() => {
      app.listen(PORT, () => {
        console.log(`🌰 Nutty Girl Pantry running at http://localhost:${PORT}`);
        ensureBackendRunning();
      });
    }, 800);
  } else {
    throw err;
  }
});
