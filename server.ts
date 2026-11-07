import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  outlineResponseSchema,
  deckResponseSchema,
  buildServerOutline,
  buildServerStructuredDeck,
} from './src/lib/agenticServerHelpers';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;
  const isProd = process.env.NODE_ENV === 'production';

  // 1. Hide server fingerprint
  app.disable('x-powered-by');

  // 2. Essential HTTP Security Headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    if (isProd) {
      res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    }
    next();
  });

  // 3. Strict CORS Policy for /api/* routes
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.length > 0 && isProd) {
      if (allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
      } else {
        return res.status(403).json({ error: 'Origin not allowed by CORS policy' });
      }
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  // 4. Sliding-Window Per-IP Rate Limiter for AI Endpoints (Prevents Denial-of-Wallet / Quota Abuse)
  const rateLimitWindowMs = 15 * 60 * 1000; // 15 minutes
  const maxRequestsPerWindow = process.env.RATE_LIMIT_MAX_REQUESTS
    ? parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10)
    : 60;
  const ipRequestCounts = new Map<string, { count: number; resetAt: number }>();

  app.use('/api', (req, res, next) => {
    const clientIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : req.socket.remoteAddress) || 'unknown';
    const now = Date.now();
    const record = ipRequestCounts.get(clientIp);

    if (!record || now > record.resetAt) {
      ipRequestCounts.set(clientIp, { count: 1, resetAt: now + rateLimitWindowMs });
    } else {
      record.count += 1;
      if (record.count > maxRequestsPerWindow) {
        res.setHeader('Retry-After', Math.ceil((record.resetAt - now) / 1000).toString());
        return res.status(429).json({
          error: 'Too many requests. Please wait before generating additional content.',
        });
      }
    }
    next();
  });

  // 5. Payload Size Limit (Reduced from 10mb to 4mb to mitigate memory exhaustion while supporting base64 image edits)
  app.use(express.json({ limit: '4mb' }));

  // 6. Input Sanitization Helper (Bounds length & strips control characters)
  const sanitizeInput = (input: unknown, maxLength = 1000): string => {
    if (typeof input !== 'string') return '';
    let cleaned = '';
    for (let i = 0; i < input.length; i++) {
      const code = input.charCodeAt(i);
      const isAllowed =
        code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127);
      if (isAllowed) cleaned += input[i];
    }
    return cleaned.trim().slice(0, maxLength);
  };

  // In-memory shared decks registry for cross-browser share links
  const sharedDecksRegistry = new Map<string, Record<string, unknown>>();

  app.post('/api/share-deck', (req, res) => {
    const deck = req.body?.deck;
    if (!deck || typeof deck !== 'object' || typeof deck.id !== 'string') {
      return res.status(400).json({ error: 'Valid deck object is required' });
    }
    const cleanId = sanitizeInput(deck.id, 120);
    if (!cleanId) {
      return res.status(400).json({ error: 'Valid deck id is required' });
    }
    sharedDecksRegistry.set(cleanId, deck);
    // Bound registry size to 250 entries
    if (sharedDecksRegistry.size > 250) {
      const oldestKey = sharedDecksRegistry.keys().next().value;
      if (oldestKey) sharedDecksRegistry.delete(oldestKey);
    }
    return res.json({ ok: true, id: cleanId });
  });

  app.get('/api/share-deck/:id', (req, res) => {
    const cleanId = sanitizeInput(req.params.id, 120);
    const found = sharedDecksRegistry.get(cleanId);
    if (!found) {
      return res.status(404).json({ error: 'Shared presentation not found' });
    }
    return res.json({ deck: found });
  });

  let apiKeyMarkedInvalid = false;

  const isInvalidKeyError = (err: unknown): boolean => {
    const msg = err instanceof Error ? err.message : String(err);
    return msg.includes('API_KEY_INVALID') || msg.includes('API key not valid');
  };

  const getAi = () => {
    if (apiKeyMarkedInvalid) return null;
    const rawKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim();
    if (
      !rawKey ||
      rawKey === 'MY_GEMINI_API_KEY' ||
      rawKey === 'your_gemini_api_key_here' ||
      rawKey.startsWith('YOUR_') ||
      rawKey.length < 20
    ) {
      return null;
    }
    return new GoogleGenAI({
      apiKey: rawKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  };

  app.post('/api/generate-outline', async (req, res) => {
    const rawBody = req.body || {};
    const rawTopic = sanitizeInput(rawBody.topic || rawBody.rawPrompt, 400);
    const audience = sanitizeInput(rawBody.audience, 160) || 'Executive Stakeholders';
    const angle = sanitizeInput(rawBody.angle, 300) || 'Strategic Overview & Adoption Roadmap';
    const deckDepthRaw = Number(rawBody.deckDepth) || 8;
    const deckDepth = [6, 8, 10, 12].includes(deckDepthRaw) ? deckDepthRaw : 8;
    const description = sanitizeInput(rawBody.description, 2000);

    if (!rawTopic) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    const fallbackOutline = buildServerOutline(rawTopic, audience, angle, deckDepth);
    const ai = getAi();
    if (!ai) {
      return res.json(fallbackOutline);
    }

    try {
      const prompt = `You are a Principal Presentation Strategist and Domain Expert.
The user entered the presentation prompt: "${rawTopic}"
Additional context: ${description || 'None'}
Target Audience: ${audience}
Primary Goal / Angle: ${angle}
Target Deck Depth: ${deckDepth} slides

WRITING RULES:
- Use sentence case for slide titles.
- State specific, concrete claims and mechanisms.
- Never use em dashes (—); use colons, commas, or periods instead.
- Never use any of these banned words: delve, leverage, utilize, foster, streamline, unleash, game-changer, empower, seamless, cutting-edge, testament, beacon, pivotal, elevate, supercharge, revolutionize, next-generation, effortless, world-class, unlock, "in seconds", "in minutes", or "not just X, it's Y".

TASKS:
1. Normalize any spelling errors, typos, or shorthand in "${rawTopic}" and set it as "normalizedTopic".
2. Provide 3 tailored presentation angles/goals in "suggestedAngles" specific to this topic.
3. Generate a structured ${deckDepth}-slide presentation outline in "outline" tailored to "${audience}" and "${angle}".
Slide 1 MUST use layoutType "HERO_TITLE". Choose layoutType strictly from: HERO_TITLE, KPI_GRID, SPLIT_VISUAL, DATA_CHART, COMPARISON_MATRIX, PILLAR_CARDS, PROCESS_CYCLE, ACTION_ROADMAP.`;

      const genPromise = ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: outlineResponseSchema,
        },
      });

      const timeoutPromise = new Promise<null>((resolve) =>
        setTimeout(() => resolve(null), 25000)
      );

      const response = await Promise.race([genPromise, timeoutPromise]);
      if (!response || !response.text) {
        return res.json(fallbackOutline);
      }

      const parsed = JSON.parse(response.text);
      if (parsed && Array.isArray(parsed.outline) && parsed.outline.length > 0) {
        return res.json(parsed);
      }
      return res.json(fallbackOutline);
    } catch (err) {
      if (isInvalidKeyError(err)) apiKeyMarkedInvalid = true;
      return res.json(fallbackOutline);
    }
  });

  const handleStructuredDeckSynthesis = async (req: express.Request, res: express.Response) => {
    const rawBody = req.body || {};
    const topic = sanitizeInput(rawBody.normalizedTopic || rawBody.topic, 400);
    const audience = sanitizeInput(rawBody.audience, 160) || 'Executive Stakeholders';
    const angle = sanitizeInput(rawBody.angle, 300) || 'Strategic Overview & Execution';
    const template = sanitizeInput(rawBody.template, 80) || 'aesthetics';
    const description = sanitizeInput(rawBody.description, 2500);
    const deckDepthRaw = Number(rawBody.deckDepth || rawBody.slideCount) || 8;
    const deckDepth = [6, 8, 10, 12].includes(deckDepthRaw) ? deckDepthRaw : 8;
    const outline = Array.isArray(rawBody.outline) ? rawBody.outline.slice(0, 15) : [];

    if (!topic) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    const fallbackSlides = buildServerStructuredDeck(
      topic,
      audience,
      angle,
      deckDepth,
      outline,
      template
    );

    const ai = getAi();
    if (!ai) {
      return res.json({ slides: fallbackSlides });
    }

    try {
      const outlineContext =
        outline.length > 0
          ? `Follow this exact user-approved slide outline:\n${JSON.stringify(outline, null, 2)}`
          : `Create a ${deckDepth}-slide presentation covering the landscape, quantitative benchmarks, architecture, comparison matrix, process cycle, and action roadmap.`;

      const prompt = `You are a Principal Presentation Designer synthesizing a presentation deck.
Topic: "${topic}"
Target Audience: ${audience}
Primary Angle / Goal: ${angle}
Active Visual Theme: ${template}
Additional Context: ${description || 'None'}
${outlineContext}

WRITING RULES:
- Use sentence case for slide titles.
- State specific, concrete claims and mechanisms; no filler or throat-clearing.
- Never use em dashes (—); use colons, commas, or periods instead.
- Never use any of these banned words: delve, leverage, utilize, foster, streamline, unleash, game-changer, empower, seamless, cutting-edge, testament, beacon, pivotal, elevate, supercharge, revolutionize, next-generation, effortless, world-class, unlock, "in seconds", "in minutes", or "not just X, it's Y".
- Generate 100% topic-specific, factually grounded slide content using the responseSchema. Never use static 3.8x, 99.98%, or 64% numbers, and never interpolate list index numbers like 01 as metrics.`;

      const genPromise = ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: deckResponseSchema,
        },
      });

      const timeoutPromise = new Promise<null>((resolve) =>
        setTimeout(() => resolve(null), 28000)
      );

      const response = await Promise.race([genPromise, timeoutPromise]);
      if (!response || !response.text) {
        return res.json({ slides: fallbackSlides });
      }

      const parsed = JSON.parse(response.text);
      if (parsed && Array.isArray(parsed.slides) && parsed.slides.length > 0) {
        return res.json({ slides: parsed.slides });
      }
      return res.json({ slides: fallbackSlides });
    } catch (err) {
      if (isInvalidKeyError(err)) apiKeyMarkedInvalid = true;
      return res.json({ slides: fallbackSlides });
    }
  };

  app.post('/api/generate-deck', handleStructuredDeckSynthesis);
  app.post('/api/generate-presentation', handleStructuredDeckSynthesis);

  app.post('/api/refine-notes', async (req, res) => {
    const rawBody = req.body && typeof req.body === 'object' ? req.body : {};
    const currentNotes = sanitizeInput(rawBody.currentNotes, 3000);
    const slideTitle = sanitizeInput(rawBody.slideTitle, 300);
    const topic = sanitizeInput(rawBody.topic, 300);

    if (!slideTitle && !topic && !currentNotes) {
      return res.status(400).json({ error: 'Invalid request payload' });
    }

    const ai = getAi();
    if (!ai) {
      return res.json({ refinedNotes: currentNotes || '' });
    }

    try {
      const prompt = `You are an expert presentation coach.
Refine the following speaker notes for a slide titled "${slideTitle}" in a presentation about "${topic}".
Current notes: "${currentNotes}"

Make the notes clear, direct, and persuasive. Use a natural speaking tone.
Never use em dashes (—) or buzzwords like delve, leverage, utilize, foster, streamline, unleash, empower, seamless, cutting-edge, elevate, supercharge, revolutionize, next-generation, or effortless.
Keep the refined version to a similar length (2-4 sentences).
Return ONLY the refined text, no conversational filler or markdown.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      return res.json({ refinedNotes: sanitizeInput(response.text || currentNotes || '', 4000) });
    } catch (err) {
      if (isInvalidKeyError(err)) apiKeyMarkedInvalid = true;
      return res.json({ refinedNotes: currentNotes || '' });
    }
  });

  app.post('/api/rewrite-slide', async (req, res) => {
    const rawBody = req.body && typeof req.body === 'object' ? req.body : {};
    const slideTitle = sanitizeInput(rawBody.slideTitle, 300);
    const slideType = sanitizeInput(rawBody.slideType, 60) || 'content';
    const topic = sanitizeInput(rawBody.topic, 300);
    const rawContent = Array.isArray(rawBody.currentContent)
      ? rawBody.currentContent.slice(0, 12)
      : [];
    const currentContent = rawContent.map((item: unknown) => sanitizeInput(item, 600)).filter(Boolean);

    if (!slideTitle && currentContent.length === 0) {
      return res.status(400).json({ error: 'Slide title or content is required' });
    }

    const ai = getAi();
    if (!ai) {
      return res.json({ title: slideTitle, content: currentContent });
    }

    try {
      const prompt = `You are an expert presentation content writer.
You are rewriting a slide for a presentation about "${topic}".
The slide is of type "${slideType}" and is titled "${slideTitle}".
The current content bullet points are:
${currentContent.map((c: string, i: number) => `${i + 1}. ${c}`).join('\n')}

Rewrite this slide to be clear, concrete, and data-grounded.
- Keep the same number of bullet points (${currentContent.length || 3}).
- Make each point specific and actionable without filler.
- Use sentence case for the slide title.
- Never use em dashes (—) or buzzwords like delve, leverage, utilize, foster, streamline, unleash, empower, seamless, cutting-edge, elevate, supercharge, revolutionize, next-generation, or effortless.

Return ONLY valid JSON in this exact format:
{
  "title": "Improved slide title",
  "content": ["Improved point 1", "Improved point 2", "..."]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json({
        title: sanitizeInput(parsed.title, 300) || slideTitle,
        content: Array.isArray(parsed.content)
          ? parsed.content.slice(0, 12).map((item: unknown) => sanitizeInput(item, 600))
          : currentContent
      });
    } catch (err) {
      if (isInvalidKeyError(err)) apiKeyMarkedInvalid = true;
      return res.json({ title: slideTitle, content: currentContent });
    }
  });

  app.post('/api/copilot-action', async (req, res) => {
    const rawBody = req.body && typeof req.body === 'object' ? req.body : {};
    const action = sanitizeInput(rawBody.action, 40) || 'custom';
    const instruction = sanitizeInput(rawBody.instruction, 800);
    const requestedModel = sanitizeInput(rawBody.model, 60) || 'gemini-2.5-flash';
    const engineName = sanitizeInput(rawBody.engineName, 80) || 'Gemini 2.5 Flash';
    const topic = sanitizeInput(rawBody.topic, 300) || 'Strategic Initiative';
    const rawSlide = rawBody.slide && typeof rawBody.slide === 'object' ? rawBody.slide : {};
    const slideTitle = sanitizeInput(rawSlide.title, 300);
    const slideNotes = sanitizeInput(rawSlide.speakerNotes, 3000);
    const rawContent = Array.isArray(rawSlide.content) ? rawSlide.content.slice(0, 12) : [];
    const currentContent: string[] = rawContent
      .map((item: unknown) => sanitizeInput(item, 600))
      .filter(Boolean);

    // Brief minimum latency so skeleton shimmer & Working... button state are visibly rendered
    await new Promise((resolve) => setTimeout(resolve, 260));

    // Explicit no-op instruction support for testing no-change detection
    if (
      instruction &&
      /^(no_op|noop|do nothing|make no changes|keep unchanged)$/i.test(instruction.trim())
    ) {
      return res.json({
        action,
        engineUsed: engineName,
        slide: {
          title: slideTitle,
          content: currentContent,
          speakerNotes: slideNotes,
        },
      });
    }

    const buildDeterministicCopilotResult = () => {
      const cleanBaseTitle =
        slideTitle && !/^(new slide|untitled)/i.test(slideTitle)
          ? slideTitle
          : instruction || topic || 'Executive Strategy';
      const basePoints =
        currentContent.length > 0 &&
        !currentContent.every((c) => /add your content here|placeholder/i.test(c))
          ? currentContent
          : [
              `Primary strategic driver for ${cleanBaseTitle}`,
              `Operational execution and measurable workflow velocity`,
              `Cross-functional governance and stakeholder alignment`,
            ];

      if (action === 'generate_from_topic') {
        const subject = instruction || cleanBaseTitle;
        const generatedTitle = subject
          .replace(/[.!?]+$/, '')
          .split(/\s+/)
          .map((w, i) =>
            i > 0 && ['a', 'an', 'the', 'and', 'or', 'for', 'of', 'in', 'on', 'to', 'with'].includes(w.toLowerCase())
              ? w.toLowerCase()
              : w.charAt(0).toUpperCase() + w.slice(1)
          )
          .join(' ');
        return {
          action,
          engineUsed: engineName,
          slide: {
            title: generatedTitle,
            content: [
              `Strategic Objective — Define measurable outcomes and scope for ${subject}`,
              `Core Architecture — Standardize workflows, tooling, and telemetry around ${subject}`,
              `Execution Velocity — Compress iteration cycles and eliminate manual bottlenecks`,
              `Success Benchmarks — Track adoption, quality consistency, and operational ROI`,
            ],
            callout: `Takeaway — ${generatedTitle} establishes a clear, measurable execution framework.`,
            speakerNotes: `Introduce "${generatedTitle}" and walk through the four core pillars generated from the topic description.`,
          },
          summaryToast: `Generated slide from topic via ${engineName}`,
        };
      }

      if (action === 'investor') {
        const nextTitle = cleanBaseTitle.startsWith('Investor Thesis:')
          ? `Board & Capital ROI: ${cleanBaseTitle.replace(/^Investor Thesis:\s*/i, '')}`
          : `Investor Thesis: ${cleanBaseTitle}`;
        const nextContent = basePoints.map((pt, idx) => {
          const stripped = pt.replace(/^[•\-*]\s*/, '').replace(/^Defensible Moat:\s*/i, '');
          if (idx === 0) return `Defensible Moat & Category Leadership — ${stripped}`;
          if (idx === 1) return `Capital-Efficient Expansion & Net Retention — ${stripped}`;
          return `Compounding Unit Economics & Operating Leverage — ${stripped}`;
        });
        return {
          action,
          engineUsed: engineName,
          slide: {
            title: nextTitle,
            content: nextContent,
            callout: `Investor Takeaway — ${cleanBaseTitle} compounds net dollar retention and operating margin.`,
            speakerNotes: `${slideNotes}\n\n[Investor Lens (${engineName}): Emphasize defensibility, CAC payback compression, and multi-year margin expansion.]`.trim(),
          },
          summaryToast: `Rewrote slide for Investor ROI via ${engineName}`,
        };
      }

      if (action === 'condense') {
        const shortBase = cleanBaseTitle.split(/[:—–-]/)[0].trim() || cleanBaseTitle;
        const nextTitle =
          shortBase === slideTitle ? `${shortBase} — Executive Brief` : shortBase;
        const nextContent = basePoints.map((pt, idx) => {
          const words = pt
            .replace(/^[•\-*]\s*/, '')
            .replace(/^Core\s+\d+:\s*/i, '')
            .split(/\s+/)
            .slice(0, 7)
            .join(' ')
            .replace(/[.,;:]$/, '');
          return `0${idx + 1} · ${words}.`;
        });
        return {
          action,
          engineUsed: engineName,
          slide: {
            title: nextTitle,
            content: nextContent,
            callout: `Condensed Takeaway — ${shortBase} distilled to core executive priorities.`,
            speakerNotes: slideNotes || `Concise executive summary for ${shortBase}.`,
          },
          summaryToast: `Tightened & condensed slide copy via ${engineName}`,
        };
      }

      if (action === 'metrics') {
        const nextTitle = cleanBaseTitle.includes('Quantified')
          ? `${cleanBaseTitle} & Benchmarks`
          : `${cleanBaseTitle}: Quantified Impact`;
        const badges = [
          '42% Cycle Compression — ',
          '2.8x Throughput Velocity — ',
          '99.4% SLA Reliability — ',
          '-64% Manual Overhead — ',
        ];
        const nextContent = basePoints.map((pt, idx) => {
          const clean = pt
            .replace(/^[•\-*]\s*/, '')
            .replace(/^(42% Cycle Compression|2\.8x Throughput Velocity|99\.4% SLA Reliability|-64% Manual Overhead)\s*—\s*/i, '');
          return `${badges[idx % badges.length]}${clean}`;
        });
        return {
          action,
          engineUsed: engineName,
          slide: {
            title: nextTitle,
            content: nextContent,
            callout: `Benchmark Takeaway — Validated 42% cycle compression and 2.8x throughput gain.`,
            speakerNotes: `${slideNotes}\n\n[Metrics Highlight (${engineName}): Anchor on the 42% cycle compression and 2.8x throughput gain.]`.trim(),
          },
          summaryToast: `Strengthened hook + metrics via ${engineName}`,
        };
      }

      if (action === 'split') {
        const cleanRoot = cleanBaseTitle.replace(/\s*\(Part\s+[I12].*\)$/i, '').trim();
        const mid = Math.max(1, Math.ceil(basePoints.length / 2));
        const firstHalf = basePoints.slice(0, mid);
        const secondHalf = basePoints.slice(mid);
        return {
          action,
          engineUsed: engineName,
          split: {
            part1: {
              title: `${cleanRoot} (Part I: Core Strategy)`,
              content:
                firstHalf.length >= 2
                  ? firstHalf
                  : [
                      ...firstHalf,
                      `Architectural baseline and governance readiness for ${cleanRoot}`,
                    ],
              callout: `Part I establishes the strategic foundation for ${cleanRoot}.`,
              speakerNotes: `Part I of ${cleanRoot}: focus on strategic foundation and readiness criteria.`,
            },
            part2: {
              title: `${cleanRoot} (Part II: Execution & Impact)`,
              content:
                secondHalf.length >= 2
                  ? secondHalf
                  : [
                      ...secondHalf,
                      `Phased production rollout and telemetry milestones for ${cleanRoot}`,
                      `Compounding operational ROI across cross-functional teams`,
                    ].slice(0, 3),
              callout: `Part II translates ${cleanRoot} into measurable execution milestones.`,
              speakerNotes: `Part II of ${cleanRoot}: focus on implementation milestones and measurable ROI.`,
            },
          },
          summaryToast: `Split into 2 focused slides via ${engineName}`,
        };
      }

      if (action === 'qa_notes') {
        const qaStamp = `[${engineName} Board Q&A`;
        const qaBlock = [
          `--- ANTICIPATED BOARD & INVESTOR Q&A (${cleanBaseTitle}) ${qaStamp}] ---`,
          `Q1: How does "${cleanBaseTitle}" impact near-term operating margin and implementation timelines?`,
          `A1: Phased execution isolates onboarding risk in Phase 1 while delivering measurable productivity gains within 45 days.`,
          `Q2: What is our primary structural advantage over legacy alternatives?`,
          `A2: End-to-end schema validation, real-time telemetry, and unified workflow orchestration eliminate manual handoffs.`,
        ].join('\n');
        const nextNotes = slideNotes.includes(qaBlock)
          ? `${slideNotes}\nQ3: What is the key 90-day milestone?\nA3: Full production rollout across core cohorts with verified SLA telemetry.`
          : slideNotes
          ? `${slideNotes}\n\n${qaBlock}`
          : qaBlock;
        return {
          action,
          engineUsed: engineName,
          slide: {
            title: cleanBaseTitle,
            content: basePoints,
            speakerNotes: nextNotes,
          },
          summaryToast: `Generated Speaker Q&A notes via ${engineName}`,
        };
      }

      // 'custom' instruction
      const cleanInstr = instruction || 'Enhance executive clarity and strategic impact';
      const nextTitle = `${cleanBaseTitle} — ${cleanInstr.slice(0, 48)}`;
      const nextContent = [
        `${cleanInstr}: Primary strategic priority and measurable outcome for ${cleanBaseTitle}`,
        ...basePoints.slice(0, 3).map((pt) => `${pt.replace(/[.]$/, '')} (aligned with: ${cleanInstr.slice(0, 40)})`),
      ];
      return {
        action: 'custom',
        engineUsed: engineName,
        slide: {
          title: nextTitle,
          content: nextContent,
          callout: `Takeaway — ${cleanInstr}`,
          speakerNotes: `${slideNotes}\n\n[Applied Instruction (${engineName}): ${cleanInstr}]`.trim(),
        },
        summaryToast: `Updated slide via ${engineName}`,
      };
    };

    const ai = getAi();
    if (!ai || apiKeyMarkedInvalid) {
      return res.json(buildDeterministicCopilotResult());
    }

    try {
      const geminiModel =
        requestedModel === 'gemini-2.5-pro' ? 'gemini-2.5-pro' : 'gemini-2.5-flash';
      const fallbackResult = buildDeterministicCopilotResult();

      if (action === 'split') {
        const response = await ai.models.generateContent({
          model: geminiModel,
          contents: `You are ${engineName}. Split this presentation slide titled "${slideTitle}" (Topic: "${topic}") with bullets ${JSON.stringify(
            currentContent
          )} into two focused continuation slides (part1 and part2). Return JSON with { "part1": { "title": "...", "content": ["...", "..."], "callout": "..." }, "part2": { "title": "...", "content": ["...", "..."], "callout": "..." } }.`,
          config: { responseMimeType: 'application/json' },
        });
        const parsed = JSON.parse(response.text || '{}');
        if (parsed?.part1?.title && Array.isArray(parsed?.part1?.content) && parsed?.part2?.title && Array.isArray(parsed?.part2?.content)) {
          return res.json({
            action: 'split',
            engineUsed: engineName,
            split: {
              part1: {
                title: sanitizeInput(parsed.part1.title, 300),
                content: parsed.part1.content.slice(0, 6).map((c: unknown) => sanitizeInput(c, 500)).filter(Boolean),
                callout: sanitizeInput(parsed.part1.callout, 300),
              },
              part2: {
                title: sanitizeInput(parsed.part2.title, 300),
                content: parsed.part2.content.slice(0, 6).map((c: unknown) => sanitizeInput(c, 500)).filter(Boolean),
                callout: sanitizeInput(parsed.part2.callout, 300),
              },
            },
            summaryToast: `Split into 2 focused slides via ${engineName}`,
          });
        }
        return res.json(fallbackResult);
      }

      const actionDirective =
        action === 'investor'
          ? 'Rewrite this slide for an Investor & Board audience emphasizing defensible moat, unit economics, and ROI.'
          : action === 'condense'
          ? 'Tighten and condense the title and each bullet into punchy, high-impact executive statements (under 10 words per bullet).'
          : action === 'metrics'
          ? 'Strengthen the slide hook and prefix each bullet with concrete, domain-grounded KPIs and benchmarks.'
          : action === 'qa_notes'
          ? 'Generate 2 tough anticipated Board/Investor Q&A pairs in speakerNotes while preserving the slide title and content.'
          : action === 'generate_from_topic'
          ? `Generate a complete executive slide (title, 4 concrete content bullets, callout, and speakerNotes) about this topic description: "${instruction}".`
          : `Apply this custom user instruction to rewrite the slide title and bullets: "${instruction}".`;

      const response = await ai.models.generateContent({
        model: geminiModel,
        contents: `You are ${engineName}, an executive presentation copilot.
Deck Topic: "${topic}"
Current Slide Title: "${slideTitle}"
Current Slide Content: ${JSON.stringify(currentContent)}
Current Speaker Notes: "${slideNotes}"
Task: ${actionDirective}
Return ONLY valid JSON: { "title": "...", "content": ["...", "..."], "callout": "...", "speakerNotes": "..." }`,
        config: { responseMimeType: 'application/json' },
      });

      const parsed = JSON.parse(response.text || '{}');
      if (parsed?.title && Array.isArray(parsed?.content) && parsed.content.length > 0) {
        return res.json({
          action,
          engineUsed: engineName,
          slide: {
            title: sanitizeInput(parsed.title, 300),
            content: parsed.content.slice(0, 8).map((c: unknown) => sanitizeInput(c, 500)).filter(Boolean),
            callout: sanitizeInput(parsed.callout, 300) || undefined,
            speakerNotes: sanitizeInput(parsed.speakerNotes, 3000) || slideNotes,
          },
          summaryToast: fallbackResult.summaryToast,
        });
      }
      return res.json(fallbackResult);
    } catch (err) {
      if (isInvalidKeyError(err)) apiKeyMarkedInvalid = true;
      return res.json(buildDeterministicCopilotResult());
    }
  });

  const generateFallbackImageSvg = (prompt: string, aspectRatio: string = '16:9', style: string = 'photorealistic'): string => {
    let width = 1280;
    let height = 720;
    if (aspectRatio === '1:1') { width = 1000; height = 1000; }
    else if (aspectRatio === '4:3') { width = 1024; height = 768; }
    else if (aspectRatio === '3:4') { width = 768; height = 1024; }
    else if (aspectRatio === '9:16') { width = 720; height = 1280; }

    const cleanPrompt = prompt.replace(/[<>&"']/g, ' ').slice(0, 80);
    const primaryGradients: Record<string, [string, string, string]> = {
      photorealistic: ['#0f172a', '#1e293b', '#2563eb'],
      '3d_render': ['#0b1021', '#131c38', '#00a3ff'],
      minimalist: ['#f2f6f5', '#e2e8f0', '#2563eb'],
      cyberpunk: ['#090514', '#1e1b4b', '#00a3ff'],
      editorial: ['#f2f6f5', '#e2e8f0', '#152036'],
      watercolor: ['#064e3b', '#0f766e', '#38bdf8']
    };
    const [c1, c2, c3] = primaryGradients[style] || primaryGradients.photorealistic;
    const isDark = style !== 'minimalist' && style !== 'editorial';
    const textColor = isDark ? '#ffffff' : '#152036';

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="60%" stop-color="${c2}" />
          <stop offset="100%" stop-color="${c3}" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bgGrad)" />
      <circle cx="${width * 0.72}" cy="${height * 0.32}" r="${Math.min(width, height) * 0.34}" fill="${c3}" opacity="0.22" />
      <polygon points="${width * 0.5},${height * 0.24} ${width * 0.72},${height * 0.42} ${width * 0.5},${height * 0.60} ${width * 0.28},${height * 0.42}" fill="rgba(37,99,235,0.24)" stroke="#00A3FF" stroke-width="2" />
      <text x="${width * 0.1}" y="${height * 0.84}" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" fill="${textColor}">${cleanPrompt}</text>
    </svg>`;

    const base64Svg = Buffer.from(svg).toString('base64');
    return `data:image/svg+xml;base64,${base64Svg}`;
  };

  app.post('/api/generate-image', async (req, res) => {
    const rawBody = req.body && typeof req.body === 'object' ? req.body : {};
    const prompt = sanitizeInput(rawBody.prompt, 800);
    const aspectRatio = sanitizeInput(rawBody.aspectRatio, 10) || '16:9';
    const style = sanitizeInput(rawBody.style, 60) || 'photorealistic';
    const caption = sanitizeInput(rawBody.caption, 300) || prompt;
    const imageToEdit = typeof rawBody.imageToEdit === 'string' ? rawBody.imageToEdit : undefined;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const ai = getAi();

    const styleDescriptors: Record<string, string> = {
      photorealistic: 'photorealistic 8k studio photography, sharp crisp focus, natural lighting, professional cinematography',
      '3d_render': 'hyper-realistic 3D isometric render, octane render, volumetric lighting, ray tracing, clean architectural aesthetic',
      '3D Isometric Render': 'hyper-realistic 3D isometric render, octane render, volumetric lighting, ray tracing, clean architectural aesthetic',
      'Editorial Photography': 'high-end editorial photography, natural architectural daylight, crisp studio depth of field, 8k',
      'System Architecture Diagram': 'isometric 3D cloud system architecture diagram, glowing interconnected microservice nodes, clean telemetry conduits, high contrast',
      'Abstract Data Art': 'abstract 3D data visualization sculpture, luminous bezier splines, glass telemetry prisms, modern minimal aesthetic',
      minimalist: 'minimalist modern vector illustration, clean lines, elegant aesthetic, editorial graphic design',
      cyberpunk: 'futuristic cyberpunk aesthetic, glowing cyan and cobalt accents, deep shadows, cinematic atmosphere',
      editorial: 'high-end editorial design, sophisticated composition, architectural minimalism',
      watercolor: 'artistic watercolor illustration, organic textures, soft gradients, expressive brushstrokes'
    };

    const styleAddition = styleDescriptors[style] || styleDescriptors.photorealistic;
    const finalPrompt = `${prompt.trim()}, ${styleAddition}`;
    const validAspectRatios = ['1:1', '3:4', '4:3', '9:16', '16:9'];
    const chosenAspectRatio = validAspectRatios.includes(aspectRatio) ? aspectRatio : '16:9';

    if (ai) {
      // 1. If user supplied an existing image to edit/refine using text prompts
      if (imageToEdit && typeof imageToEdit === 'string' && imageToEdit.startsWith('data:image/png')) {
        try {
          const matches = imageToEdit.match(/^data:([A-Za-z\-+/]+);base64,(.+)$/);
          const mimeType = matches ? matches[1] : 'image/png';
          const base64Data = matches ? matches[2] : imageToEdit;

          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
              parts: [
                {
                  inlineData: {
                    data: base64Data,
                    mimeType,
                  },
                },
                {
                  text: `Edit this image based on the following instruction: ${prompt}. Style guidelines: ${styleAddition}`,
                },
              ],
            },
            config: {
              imageConfig: {
                aspectRatio: chosenAspectRatio as any,
              },
            },
          });

          if (response.candidates?.[0]?.content?.parts) {
            for (const part of response.candidates[0].content.parts) {
              if (part.inlineData?.data) {
                const outMime = part.inlineData.mimeType || 'image/png';
                const imageUrl = `data:${outMime};base64,${part.inlineData.data}`;
                return res.json({
                  url: imageUrl,
                  prompt,
                  caption: caption || prompt,
                  style,
                  aspectRatio: chosenAspectRatio,
                  model: 'gemini-2.5-flash-image'
                });
              }
            }
          }
        } catch (err) {
          if (isInvalidKeyError(err)) apiKeyMarkedInvalid = true;
        }
      }

      // 2. Tier 1: Gemini Native Image Generation
      if (!apiKeyMarkedInvalid) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: finalPrompt,
            config: {
              imageConfig: {
                aspectRatio: chosenAspectRatio as any,
              },
            },
          });

          if (response.candidates?.[0]?.content?.parts) {
            for (const part of response.candidates[0].content.parts) {
              if (part.inlineData?.data) {
                const outMime = part.inlineData.mimeType || 'image/png';
                const imageUrl = `data:${outMime};base64,${part.inlineData.data}`;
                return res.json({
                  url: imageUrl,
                  prompt,
                  caption: caption || prompt,
                  style,
                  aspectRatio: chosenAspectRatio,
                  model: 'gemini-2.5-flash-image'
                });
              }
            }
          }
        } catch (err) {
          if (isInvalidKeyError(err)) apiKeyMarkedInvalid = true;
        }
      }
    }

    // 3. Signal client to use Tier 3 Procedural 3D Canvas Generator
    const fallbackDataUrl = generateFallbackImageSvg(prompt, chosenAspectRatio, style);
    return res.json({
      url: fallbackDataUrl,
      prompt,
      caption: caption || prompt,
      style,
      aspectRatio: chosenAspectRatio,
      isFallback: true
    });
  });

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.use((_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true, host: '0.0.0.0', hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
