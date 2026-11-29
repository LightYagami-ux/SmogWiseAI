import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

interface ChatRequestBody {
  question?: string;
  zone?: {
    name?: string;
    zip?: string;
    aqi?: number;
    pm25?: number;
    status?: string;
    inversionNote?: string;
  };
  household?: {
    summary?: string;
    kidsCount?: number;
    sensitivity?: string;
  };
  activeRoutineTitles?: string[];
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
}

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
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

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/airwise/chat', async (req, res) => {
  try {
    const body = (req.body ?? {}) as ChatRequestBody;
    const question = typeof body.question === 'string' ? body.question.trim() : '';
    if (!question) {
      res.status(400).json({ error: 'Please enter a question for Airwise.' });
      return;
    }

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Check your Settings > Secrets panel.',
      });
      return;
    }

    const zoneName = body.zone?.name || 'Salt Lake Valley';
    const zoneZip = body.zone?.zip || '84102';
    const aqi = body.zone?.aqi ?? 168;
    const pm25 = body.zone?.pm25 ?? 142;
    const inversionNote = body.zone?.inversionNote || 'Cold inversion holds until 3:00 PM';
    const householdSummary = body.household?.summary || '2 Kids · Asthma sensitive';
    const activeRoutines = Array.isArray(body.activeRoutineTitles)
      ? body.activeRoutineTitles.join(', ')
      : 'None yet';

    const historyText = Array.isArray(body.history)
      ? body.history
          .slice(-4)
          .map((m) => `${m.role === 'user' ? 'Resident' : 'Airwise'}: ${m.text}`)
          .join('\n')
      : '';

    const prompt = [
      `Location: ${zoneName} (${zoneZip})`,
      `Current Conditions: AQI ${aqi}, PM2.5 ${pm25} µg/m³, ${inversionNote}`,
      `Household Profile: ${householdSummary}`,
      `Already Active Routines Today: ${activeRoutines}`,
      historyText ? `Recent Thread:\n${historyText}` : '',
      `Resident Question: ${question}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You are Airwise, a calm, science-grounded daily smog and household routine assistant for residents dealing with winter valley inversions and elevated PM2.5. Give concise, practical, actionable guidance tailored to the resident’s location, AQI, and household sensitivity. Include concrete numbers (µg/m³ PM2.5, ppb NO2, kg CO2e, or time windows). Keep the main answer to 2-3 crisp sentences with zero fluff. Whenever helpful, also propose one concrete routine card the resident can add directly to today’s plan.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: 'Concise 2-3 sentence actionable answer tailored to local smog conditions.',
            },
            badgeLabel: {
              type: Type.STRING,
              description: 'Short 2-4 word status or metric tag such as "Verified local" or "3:15 PM window".',
            },
            suggestedAction: {
              type: Type.OBJECT,
              description: 'Optional concrete routine card the user can add to their daily plan.',
              properties: {
                title: { type: Type.STRING, description: 'Short routine title (3-6 words).' },
                timeLabel: { type: Type.STRING, description: 'Time and category label e.g. "3:15 PM · Air out window".' },
                category: {
                  type: Type.STRING,
                  description: 'Must be one of: commute, indoor, evening',
                },
                impactBadge: { type: Type.STRING, description: 'Short impact badge e.g. "-34 µg/m³".' },
                metricText: { type: Type.STRING, description: 'Footer metric e.g. "-0.4 kg CO₂e" or "20 min window".' },
                summary: { type: Type.STRING, description: 'One-sentence practical instruction.' },
                explanation: { type: Type.STRING, description: 'One-sentence direct physical/air-quality impact.' },
                co2Saved: { type: Type.NUMBER, description: 'Estimated kg CO2e saved (0.0 to 3.0).' },
                pmReduction: { type: Type.INTEGER, description: 'Estimated % exposure reduction (5 to 45).' },
              },
              required: [
                'title',
                'timeLabel',
                'category',
                'impactBadge',
                'metricText',
                'summary',
                'explanation',
                'co2Saved',
                'pmReduction',
              ],
            },
          },
          required: ['answer', 'badgeLabel'],
        },
      },
    });

    const raw = (response.text ?? '').trim();
    if (!raw) {
      res.status(502).json({ error: 'Airwise returned an empty response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(raw);
    res.json(parsed);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach Airwise assistant right now.';
    const status = message.includes('PERMISSION_DENIED') || message.includes('403')
      ? 403
      : message.includes('RESOURCE_EXHAUSTED') || message.includes('429')
        ? 429
        : 500;
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const port = Number(process.env.PORT || 3000);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Airwise server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start Airwise server:', error);
  process.exit(1);
});
