import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  BRANCH_INFO,
  INITIAL_PRODUCTS,
  type ProductItem,
  type ReservationRecord,
} from './src/data/catalog.ts';
import {
  buildStoreAssistantInstruction,
  calculateReservationTotals,
  generateReservationCode,
  normalizeEgyptianPhone,
  validateReservationInput,
  type BasketEntry,
  type ReservationFormInput,
} from './src/utils/storeLogic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, 'data');
const RESERVATIONS_FILE = path.join(DATA_DIR, 'reservations.json');

const SEED_RESERVATIONS: ReservationRecord[] = [
  {
    code: 'RES-1042',
    customerName: 'كريم عبد الرحمن',
    customerPhone: '01098765432',
    deliveryMethod: 'pickup',
    pickupSlot: 'اليوم — الفترة المسائية (٥:٠٠ م - ٩:٠٠ م)',
    notes: 'استلام من شباك الحجز السريع بفرع النصر',
    items: [
      {
        productId: 'dairy-roumy-aged',
        nameAr: 'جبن رومي قديم بطارخ ممتاز',
        unitAr: '١ كجم',
        quantity: 1,
        unitPriceEgp: 340,
        lineTotalEgp: 340,
      },
      {
        productId: 'bakery-feteer',
        nameAr: 'فطير مشلتت بالسمن البلدي',
        unitAr: '٧٠٠ جم',
        quantity: 1,
        unitPriceEgp: 145,
        lineTotalEgp: 145,
      },
    ],
    subtotalEgp: 485,
    deliveryFeeEgp: 0,
    savingsEgp: 35,
    totalEgp: 485,
    status: 'ready',
    createdAt: '2026-12-09T09:15:00.000Z',
  },
];

function ensureDataStore(): ReservationRecord[] {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(RESERVATIONS_FILE)) {
    fs.writeFileSync(
      RESERVATIONS_FILE,
      JSON.stringify(SEED_RESERVATIONS, null, 2),
      'utf8'
    );
    return [...SEED_RESERVATIONS];
  }
  try {
    const raw = fs.readFileSync(RESERVATIONS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ReservationRecord[]) : [];
  } catch {
    return [...SEED_RESERVATIONS];
  }
}

function saveReservations(records: ReservationRecord[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${RESERVATIONS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(records, null, 2), 'utf8');
  fs.renameSync(tmpFile, RESERVATIONS_FILE);
}

function getLiveProducts(reservations: ReservationRecord[]): ProductItem[] {
  const reservedCounts = new Map<string, number>();
  for (const res of reservations) {
    if (res.status === 'cancelled') continue;
    for (const item of res.items) {
      reservedCounts.set(
        item.productId,
        (reservedCounts.get(item.productId) ?? 0) + item.quantity
      );
    }
  }

  return INITIAL_PRODUCTS.map((product) => {
    const used = reservedCounts.get(product.id) ?? 0;
    return {
      ...product,
      stock: Math.max(0, product.stock - used),
    };
  });
}

let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/catalog', (_req, res) => {
    const reservations = ensureDataStore();
    const products = getLiveProducts(reservations);
    res.json({
      branch: BRANCH_INFO,
      products,
    });
  });

  app.get('/api/reservations', (req, res) => {
    const reservations = ensureDataStore();
    const codesParam = typeof req.query.codes === 'string' ? req.query.codes : '';
    const queryParam = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    if (queryParam) {
      const compactCode = queryParam.replace(/[\s-]/g, '').toUpperCase();
      const normalizedPhone = normalizeEgyptianPhone(queryParam);
      const matched = reservations.filter(
        (r) =>
          r.code.toUpperCase() === queryParam.toUpperCase() ||
          r.code.replace(/[\s-]/g, '').toUpperCase() === compactCode ||
          (normalizedPhone.length >= 6 &&
            normalizeEgyptianPhone(r.customerPhone) === normalizedPhone)
      );
      res.json({ reservations: matched });
      return;
    }

    if (codesParam) {
      const requestedCodes = new Set(
        codesParam
          .split(',')
          .map((c) => c.trim().toUpperCase())
          .filter(Boolean)
      );
      const matched = reservations.filter((r) =>
        requestedCodes.has(r.code.toUpperCase())
      );
      res.json({ reservations: matched });
      return;
    }

    res.json({ reservations: [] });
  });

  app.post('/api/reservations', (req, res) => {
    const body = req.body as Partial<ReservationFormInput> & {
      basket?: BasketEntry[];
    };

    const basket = Array.isArray(body.basket) ? body.basket : [];
    const formInput: ReservationFormInput = {
      customerName: typeof body.customerName === 'string' ? body.customerName.trim() : '',
      customerPhone: typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '',
      deliveryMethod: body.deliveryMethod === 'delivery' ? 'delivery' : 'pickup',
      pickupSlot:
        typeof body.pickupSlot === 'string' && body.pickupSlot.trim()
          ? body.pickupSlot.trim()
          : 'خلال ٤٥ دقيقة (تجهيز فوري)',
      deliveryAddress:
        typeof body.deliveryAddress === 'string' ? body.deliveryAddress.trim() : undefined,
      notes: typeof body.notes === 'string' ? body.notes.trim() : undefined,
    };

    const totalRequestedCount = basket.reduce(
      (sum, entry) => sum + (Number(entry.quantity) > 0 ? Number(entry.quantity) : 0),
      0
    );

    const validation = validateReservationInput(formInput, totalRequestedCount);
    if (!validation.valid) {
      res.status(400).json({
        error: 'بيانات الحجز غير مكتملة أو غير صحيحة.',
        fieldErrors: validation.errors,
      });
      return;
    }

    const reservations = ensureDataStore();
    const liveProducts = getLiveProducts(reservations);
    const liveMap = new Map(liveProducts.map((p) => [p.id, p]));

    for (const entry of basket) {
      const product = liveMap.get(entry.productId);
      if (!product) {
        res.status(400).json({ error: `المنتج غير موجود في الكتالوج (${entry.productId}).` });
        return;
      }
      if (entry.quantity > product.stock) {
        res.status(409).json({
          error: `الكمية المطلوبة من "${product.nameAr}" غير متوفرة حالياً (المتاح: ${product.stock}).`,
        });
        return;
      }
    }

    const totals = calculateReservationTotals(
      basket,
      liveProducts,
      formInput.deliveryMethod,
      BRANCH_INFO
    );

    if (totals.items.length === 0) {
      res.status(400).json({ error: 'السلة فارغة، يرجى اختيار منتجات للحجز.' });
      return;
    }

    const existingCodes = new Set(reservations.map((r) => r.code));
    const code = generateReservationCode(existingCodes);

    const created: ReservationRecord = {
      code,
      customerName: formInput.customerName,
      customerPhone: normalizeEgyptianPhone(formInput.customerPhone),
      deliveryMethod: formInput.deliveryMethod,
      pickupSlot: formInput.pickupSlot,
      deliveryAddress:
        formInput.deliveryMethod === 'delivery' ? formInput.deliveryAddress : undefined,
      notes: formInput.notes || undefined,
      items: totals.items,
      subtotalEgp: totals.subtotalEgp,
      deliveryFeeEgp: totals.deliveryFeeEgp,
      savingsEgp: totals.savingsEgp,
      totalEgp: totals.totalEgp,
      status: 'preparing',
      createdAt: new Date().toISOString(),
    };

    const updatedReservations = [created, ...reservations];
    saveReservations(updatedReservations);

    res.status(201).json({
      reservation: created,
      products: getLiveProducts(updatedReservations),
    });
  });

  app.patch('/api/reservations/:code/cancel', (req, res) => {
    const code = req.params.code.trim().toUpperCase();
    const reservations = ensureDataStore();
    const index = reservations.findIndex((r) => r.code.toUpperCase() === code);

    if (index === -1) {
      res.status(404).json({ error: 'لم يتم العثور على الحجز المطلوب.' });
      return;
    }

    const target = reservations[index];
    if (target.status === 'cancelled') {
      res.json({
        reservation: target,
        products: getLiveProducts(reservations),
      });
      return;
    }

    const updated: ReservationRecord = {
      ...target,
      status: 'cancelled',
    };
    reservations[index] = updated;
    saveReservations(reservations);

    res.json({
      reservation: updated,
      products: getLiveProducts(reservations),
    });
  });

  app.post('/api/assistant', async (req, res) => {
    const body = req.body as {
      message?: string;
      history?: ChatTurn[];
      basketSummary?: string;
    };

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) {
      res.status(400).json({ error: 'يرجى كتابة سؤالك للمساعد الذكي.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'خدمة المساعد الذكي غير مهيأة حالياً بمفتاح GEMINI_API_KEY في إعدادات الأسرار (Settings > Secrets).',
      });
      return;
    }

    try {
      const reservations = ensureDataStore();
      const liveProducts = getLiveProducts(reservations);
      const systemInstruction = buildStoreAssistantInstruction(
        liveProducts,
        BRANCH_INFO,
        typeof body.basketSummary === 'string' ? body.basketSummary : undefined
      );

      const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
      const contents = [
        ...history
          .filter((t) => t && typeof t.text === 'string' && t.text.trim())
          .map((t) => ({
            role: t.role === 'assistant' ? ('model' as const) : ('user' as const),
            parts: [{ text: t.text.trim() }],
          })),
        {
          role: 'user' as const,
          parts: [{ text: message }],
        },
      ];

      const attempts: Array<{
        model: string;
        thinkingLevel?: ThinkingLevel;
        delayMs: number;
      }> = [
        { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 0 },
        { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 650 },
        { model: 'gemini-3.5-flash-lite', delayMs: 400 },
      ];

      let reply: string | undefined;
      let lastError: unknown;

      for (const attempt of attempts) {
        if (attempt.delayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, attempt.delayMs));
        }
        try {
          const response = await ai.models.generateContent({
            model: attempt.model,
            contents,
            config: attempt.thinkingLevel
              ? {
                  systemInstruction,
                  thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
                }
              : {
                  systemInstruction,
                },
          });
          const candidateText = response.text?.trim();
          if (candidateText) {
            reply = candidateText;
            break;
          }
        } catch (err: unknown) {
          lastError = err;
          const errStr = err instanceof Error ? err.message : String(err);
          const isTransient =
            errStr.includes('503') ||
            errStr.includes('UNAVAILABLE') ||
            errStr.includes('high demand') ||
            errStr.includes('429');
          if (!isTransient) {
            throw err;
          }
        }
      }

      if (!reply) {
        console.error('Gemini assistant exhausted retries:', lastError);
        res.status(503).json({
          error:
            'خدمة المساعد الذكي تشهد ضغطاً مؤقتاً الآن، يرجى الضغط على "إعادة المحاولة" بعد لحظات.',
        });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ غير متوقع في المساعد الذكي.';
      console.error('Gemini assistant error:', err);
      res.status(500).json({
        error: `تعذر الحصول على رد من المساعد الذكي حالياً: ${msg}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Fathalla El-Nasr server listening on http://localhost:${port}`);
  });
}

startServer();
