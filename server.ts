import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { MENU_CATALOG } from './src/data/menuCatalog.ts';
import type { AppLanguage } from './src/data/menuCatalog.ts';

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';
const ALLOWED_LANGUAGES: ReadonlySet<AppLanguage> = new Set(['hinglish', 'en', 'hi']);
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BASE64_LEN = 7_000_000; // ~5MB binary

function parseLanguage(value: unknown): AppLanguage {
  if (typeof value === 'string' && ALLOWED_LANGUAGES.has(value as AppLanguage)) {
    return value as AppLanguage;
  }
  return 'hinglish';
}

function languageInstruction(lang: AppLanguage): string {
  if (lang === 'hi') {
    return 'Respond strictly in natural, friendly Hindi written in Devanagari script (हिंदी). Use ₹ for prices.';
  }
  if (lang === 'en') {
    return 'Respond in warm, natural Indian English. Use ₹ for prices.';
  }
  return 'Respond in natural, fun Hinglish (Hindi written in Roman English letters mixed with English, like "Bhai, ekdum mast combo hai!", "Aaj ke mood ke liye perfect!"). Never use Devanagari script in Hinglish mode. Use ₹ for prices.';
}

const VALID_DISH_IDS = new Set(MENU_CATALOG.map((d) => d.id));

function compactCatalogPrompt(): string {
  return MENU_CATALOG.filter((d) => d.available)
    .map(
      (d) =>
        `ID:${d.id} | Name:${d.name} | Rest:${d.restaurant} (${d.neighborhood}) | Cat:${d.category} | Price:₹${d.price} | Veg:${d.isVegetarian ? 'Yes' : 'No'} | Spicy:${d.isSpicy ? 'Yes' : 'No'} | Time:${d.prepMinutes}m | Rating:${d.rating}`
    )
    .join('\n');
}

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractGeminiError(err: unknown): { status: number; message: string; code: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 503,
      code: 'API_KEY_ERROR',
      message: 'Gemini API key is unavailable or invalid. Please check Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      message: 'AI kitchen is busy right now. Please try again in a few seconds.',
    };
  }
  return {
    status: 502,
    code: 'AI_ERROR',
    message: 'Could not reach Urban Bites AI right now. Please try again.',
  };
}

function sanitizeDishIds(ids: unknown, maxCount: number): string[] {
  if (!Array.isArray(ids)) return [];
  const unique: string[] = [];
  for (const item of ids) {
    if (typeof item === 'string' && VALID_DISH_IDS.has(item) && !unique.includes(item)) {
      unique.push(item);
      if (unique.length >= maxCount) break;
    }
  }
  return unique;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  // Health endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'urban-bites-api',
      geminiConfigured: Boolean(getGenAIClient()),
    });
  });

  // 1. AI Concierge: Recommend 3 actual menu dishes based on cravings and ₹ budget
  app.post('/api/ai/concierge', async (req: Request, res: Response) => {
    const craving = typeof req.body?.craving === 'string' ? req.body.craving.trim().slice(0, 300) : '';
    const budgetRaw = Number(req.body?.budget);
    const budget = Number.isFinite(budgetRaw) && budgetRaw >= 150 && budgetRaw <= 5000 ? Math.round(budgetRaw) : 500;
    const vegOnly = Boolean(req.body?.vegOnly);
    const language = parseLanguage(req.body?.language);

    if (!craving) {
      res.status(400).json({ error: 'Please tell us what you are craving.' });
      return;
    }

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `User craving: "${craving}"\nMax per-dish budget target: ₹${budget}\nVegetarian only: ${vegOnly ? 'YES (pick ONLY Veg:Yes dishes)' : 'No'}\n\nAvailable Urban Bites Menu:\n${compactCatalogPrompt()}\n\nPick exactly 3 real dish IDs from the menu above that best fit the craving and budget. Return JSON only.`,
        config: {
          systemInstruction: `You are Biti, the cheerful Indian foodie concierge for Urban Bites ("Khaana Mast, Mood Zabardast!"). ${languageInstruction(language)} Only recommend exact IDs from the provided menu.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              greeting: { type: Type.STRING, description: 'Short warm intro line in the requested language.' },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dishId: { type: Type.STRING },
                    reason: { type: Type.STRING, description: '1-2 playful sentences why this dish fits.' },
                  },
                  required: ['dishId', 'reason'],
                },
              },
            },
            required: ['greeting', 'recommendations'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        greeting?: string;
        recommendations?: Array<{ dishId?: string; reason?: string }>;
      };

      const validRecs = (parsed.recommendations ?? [])
        .filter((r): r is { dishId: string; reason: string } => {
          if (!r?.dishId || !VALID_DISH_IDS.has(r.dishId)) return false;
          if (vegOnly) {
            const dish = MENU_CATALOG.find((d) => d.id === r.dishId);
            if (!dish?.isVegetarian) return false;
          }
          return true;
        })
        .slice(0, 3);

      res.json({
        greeting: typeof parsed.greeting === 'string' ? parsed.greeting : '',
        recommendations: validRecs,
      });
    } catch (err) {
      const info = extractGeminiError(err);
      res.status(info.status).json({ code: info.code, error: info.message });
    }
  });

  // 2. Craving DNA: Personalized taste archetype & top menu matches
  app.post('/api/ai/craving-dna', async (req: Request, res: Response) => {
    const mood = typeof req.body?.mood === 'string' ? req.body.mood.slice(0, 40) : 'comfort';
    const texture = typeof req.body?.texture === 'string' ? req.body.texture.slice(0, 40) : 'crispy';
    const pace = typeof req.body?.pace === 'string' ? req.body.pace.slice(0, 40) : 'quick';
    const language = parseLanguage(req.body?.language);

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `User Craving DNA quiz answers:\n- Mood: ${mood}\n- Texture: ${texture}\n- Meal pace: ${pace}\n\nUrban Bites Menu:\n${compactCatalogPrompt()}\n\nCreate a fun Craving DNA persona title (2-4 words), a short foodie analysis, and pick the best primary dishId + 2 runner-up dishIds from the menu.`,
        config: {
          systemInstruction: `You are Biti, Urban Bites' Craving DNA specialist. ${languageInstruction(language)} Return valid JSON using only menu IDs provided.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              archetypeTitle: { type: Type.STRING },
              dnaSummary: { type: Type.STRING },
              primaryDishId: { type: Type.STRING },
              runnerUpIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              pairingTip: { type: Type.STRING },
            },
            required: ['archetypeTitle', 'dnaSummary', 'primaryDishId', 'runnerUpIds', 'pairingTip'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        archetypeTitle?: string;
        dnaSummary?: string;
        primaryDishId?: string;
        runnerUpIds?: string[];
        pairingTip?: string;
      };

      const primaryDishId =
        parsed.primaryDishId && VALID_DISH_IDS.has(parsed.primaryDishId)
          ? parsed.primaryDishId
          : MENU_CATALOG[0].id;
      const runnerUpIds = sanitizeDishIds(parsed.runnerUpIds, 2).filter((id) => id !== primaryDishId);

      res.json({
        archetypeTitle: parsed.archetypeTitle ?? 'Flavor Explorer',
        dnaSummary: parsed.dnaSummary ?? '',
        primaryDishId,
        runnerUpIds,
        pairingTip: parsed.pairingTip ?? '',
      });
    } catch (err) {
      const info = extractGeminiError(err);
      res.status(info.status).json({ code: info.code, error: info.message });
    }
  });

  // 3. Mystery Bite: Localized AI pitch for the randomly revealed available dish
  app.post('/api/ai/mystery-bite', async (req: Request, res: Response) => {
    const dishId = typeof req.body?.dishId === 'string' ? req.body.dishId : '';
    const language = parseLanguage(req.body?.language);
    const dish = MENU_CATALOG.find((d) => d.id === dishId && d.available);

    if (!dish) {
      res.status(400).json({ error: 'Selected dish is not available.' });
      return;
    }

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `The user just scratched open their Mystery Bite and revealed: ${dish.name} from ${dish.restaurant} (${dish.neighborhood}) for ₹${dish.price}. Perk: ${dish.mysteryPerk}. Write a punchy 2-sentence celebration note & serving tip.`,
        config: {
          systemInstruction: `You are Biti the Strawberry mascot for Urban Bites. ${languageInstruction(language)} Keep it energetic and concise.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              bitiNote: { type: Type.STRING },
            },
            required: ['bitiNote'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as { bitiNote?: string };
      res.json({ bitiNote: parsed.bitiNote ?? '' });
    } catch (err) {
      const info = extractGeminiError(err);
      res.status(info.status).json({ code: info.code, error: info.message });
    }
  });

  // 4. Smart Meal Planner: Budget-friendly combo with Add All to Cart
  app.post('/api/ai/meal-planner', async (req: Request, res: Response) => {
    const budgetRaw = Number(req.body?.budget);
    const peopleRaw = Number(req.body?.people);
    const budget = Number.isFinite(budgetRaw) && budgetRaw >= 200 && budgetRaw <= 5000 ? Math.round(budgetRaw) : 700;
    const people = Number.isFinite(peopleRaw) && peopleRaw >= 1 && peopleRaw <= 8 ? Math.round(peopleRaw) : 2;
    const vegOnly = Boolean(req.body?.vegOnly);
    const mood = typeof req.body?.mood === 'string' ? req.body.mood.trim().slice(0, 120) : 'balanced';
    const language = parseLanguage(req.body?.language);

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Plan a delicious value-for-money Indian meal combo for ${people} people with a total food budget around ₹${budget}. Mood/notes: "${mood}". Vegetarian only: ${vegOnly ? 'YES (ONLY Veg:Yes dishes)' : 'No'}.\n\nUrban Bites Menu:\n${compactCatalogPrompt()}\n\nPick 2 to 4 real dish IDs whose combined price stays close to or under ₹${budget}. Explain the combo vibe.`,
        config: {
          systemInstruction: `You are Biti, Urban Bites' Smart Meal Planner. ${languageInstruction(language)} Return valid JSON using only exact menu IDs.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              comboTitle: { type: Type.STRING },
              comboPitch: { type: Type.STRING },
              dishIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              savingsTip: { type: Type.STRING },
            },
            required: ['comboTitle', 'comboPitch', 'dishIds', 'savingsTip'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        comboTitle?: string;
        comboPitch?: string;
        dishIds?: string[];
        savingsTip?: string;
      };

      const validIds = sanitizeDishIds(parsed.dishIds, 4).filter((id) => {
        if (!vegOnly) return true;
        return Boolean(MENU_CATALOG.find((d) => d.id === id)?.isVegetarian);
      });

      res.json({
        comboTitle: parsed.comboTitle ?? 'Smart Combo',
        comboPitch: parsed.comboPitch ?? '',
        dishIds: validIds,
        savingsTip: parsed.savingsTip ?? '',
      });
    } catch (err) {
      const info = extractGeminiError(err);
      res.status(info.status).json({ code: info.code, error: info.message });
    }
  });

  // 5. Snap & Find: Identify uploaded food photo and match menu dishes
  app.post('/api/ai/snap-find', async (req: Request, res: Response) => {
    const imageBase64 = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64.trim() : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim() : '';
    const language = parseLanguage(req.body?.language);

    if (!imageBase64 || !ALLOWED_IMAGE_MIMES.has(mimeType)) {
      res.status(400).json({ error: 'Please upload a valid JPEG, PNG, or WebP food photo.' });
      return;
    }
    if (imageBase64.length > MAX_IMAGE_BASE64_LEN) {
      res.status(400).json({ error: 'Image is too large. Please upload a photo under 5MB.' });
      return;
    }

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
            {
              text: `Identify the food or dish in this photo and match it to the 2 or 3 closest available dishes on our Urban Bites menu:\n${compactCatalogPrompt()}\n\nReturn JSON with what you identified, a friendly flavor note, and matched dishIds.`,
            },
          ],
        },
        config: {
          systemInstruction: `You are Biti, Urban Bites' Snap & Find visual food expert. ${languageInstruction(language)} Only return valid dish IDs from the provided menu.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              identifiedFood: { type: Type.STRING },
              description: { type: Type.STRING },
              matchedDishIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['identifiedFood', 'description', 'matchedDishIds'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        identifiedFood?: string;
        description?: string;
        matchedDishIds?: string[];
      };

      res.json({
        identifiedFood: parsed.identifiedFood ?? 'Tasty Dish',
        description: parsed.description ?? '',
        matchedDishIds: sanitizeDishIds(parsed.matchedDishIds, 3),
      });
    } catch (err) {
      const info = extractGeminiError(err);
      res.status(info.status).json({ code: info.code, error: info.message });
    }
  });

  // Mount Vite middleware in dev or serve built dist/ in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Urban Bites server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Urban Bites server:', err);
  process.exit(1);
});
