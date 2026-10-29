import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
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
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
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

  const generateFallbackSlides = (topic: string, description: string) => {
    const cleanTopic = topic.trim() || 'Modern Technology';
    const benefits = description
      ? description.split(/\s+/).slice(0, 4).join(' ')
      : 'Accelerated innovation, reduced operational overhead, scalable infrastructure, seamless integration';

    return [
      {
        id: 1,
        title: cleanTopic.toLowerCase(),
        content: ['A modern approach to automation & intelligence', 'Powered by cutting-edge generative models'],
        type: 'title',
        layout: 'center',
        imagePrompt: `Cinematic wide-angle photograph representing ${cleanTopic}, volumetric lighting, moody dark background with gold accents, ultra-realistic, 8K`,
        stockKeywords: 'technology futuristic abstract dark',
        speakerNotes: `Welcome everyone to this presentation on ${cleanTopic}. Today we'll cover key insights, real-world impact, and future opportunities.`
      },
      {
        id: 2,
        title: 'Executive Summary & Core Pillars',
        content: [
          'Deconstructing core industry challenges and strategic imperatives',
          'Accelerating development velocity while maintaining high reliability',
          'Leveraging automated workflows for 10x team efficiency',
          'Defining success metrics and target deliverables for this quarter'
        ],
        type: 'bullet',
        layout: 'left',
        stockKeywords: 'business strategy growth',
        speakerNotes: `Let's start with our executive summary. These pillars define our strategic roadmap.`
      },
      {
        id: 3,
        title: 'System Architecture & Flow',
        content: [
          'Interconnected data pipelines allow real-time stream processing with sub-second latency.',
          'Distributed microservices automatically balance workload spikes across clusters.'
        ],
        type: 'image',
        layout: 'split',
        imagePrompt: `Hyper-realistic 3D render of interconnected cloud infrastructure for ${cleanTopic}, glowing data nodes, cinematic volumetric fog, unreal engine, 8K`,
        stockKeywords: 'network server technology infrastructure',
        speakerNotes: `Here is the architectural overview showing decoupled components operating in harmony.`
      },
      {
        id: 4,
        title: 'Adoption Metrics & Performance',
        content: [
          'Year-over-year user adoption grew over 180% across global markets',
          'Processing efficiency increased by 65% following modern optimization',
          'Projected saturation expected to reach peak enterprise footprint by 2028'
        ],
        type: 'chart',
        layout: 'left',
        chartData: [
          { label: 'North America', value: 45 },
          { label: 'Europe', value: 70 },
          { label: 'Asia Pacific', value: 125 },
          { label: 'Latin America', value: 50 },
          { label: 'Middle East', value: 35 }
        ],
        stockKeywords: 'analytics chart business finance',
        speakerNotes: `Looking at our adoption metrics, growth trajectory has been consistently strong across all segments.`
      },
      {
        id: 5,
        title: 'Knowledge Check & Alignment',
        content: [
          'Which operational area demonstrated the highest efficiency gain this quarter?',
          'Automated deployment pipelines',
          'Client-side asset caching',
          'Predictive query routing',
          'Real-time metrics streaming'
        ],
        type: 'quiz',
        layout: 'center',
        correctAnswer: 1,
        stockKeywords: 'quiz question idea',
        speakerNotes: `Let's take a quick poll to test our collective alignment on these core themes.`
      },
      {
        id: 6,
        title: 'Strategic Advantages',
        content: [
          'Immediate reduction in cognitive load across engineering and product teams',
          'Significantly accelerated time-to-market for critical feature iterations',
          `Key value driver: ${benefits}`,
          'Sustainable competitive moat reinforced by proprietary domain models'
        ],
        type: 'bullet',
        layout: 'left',
        stockKeywords: 'success victory strategy',
        speakerNotes: `These strategic advantages provide immediate tangible returns and long-term defensibility.`
      },
      {
        id: 7,
        title: 'Phased Implementation Roadmap',
        content: [
          'Phase 1: Discovery & System Audit - Evaluating prerequisites and establishing baseline KPIs',
          'Phase 2: Pilot Deployment - Rolling out to beta user cohorts with real-time telemetry monitoring',
          'Phase 3: Global Production Rollout - Enterprise scale rollout and ongoing operational optimization'
        ],
        type: 'process',
        layout: 'center',
        stockKeywords: 'workflow process roadmap project',
        speakerNotes: `Our rollout follows a structured 3-phase methodology to minimize operational friction.`
      },
      {
        id: 8,
        title: 'Conclusion & Next Steps',
        content: [
          'Immediate action items will begin rollout in the upcoming sprint',
          'Collaborative workspaces and documentation are accessible for all teams',
          'Thank you for your engagement - open for Q&A and feedback'
        ],
        type: 'conclusion',
        layout: 'center',
        stockKeywords: 'finish celebration completion target',
        speakerNotes: `Thank you everyone for your time. Let's move forward and begin our execution plan.`
      }
    ];
  };

  app.post('/api/generate-presentation', async (req, res) => {
    const rawBody = req.body || {};
    const topic = sanitizeInput(rawBody.topic, 300);
    const description = sanitizeInput(rawBody.description, 2000);
    if (!topic) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    const ai = getAi();
    if (!ai) {
      console.log('No GEMINI_API_KEY detected, serving generated structured slides');
      return res.json({ slides: generateFallbackSlides(topic, description) });
    }

    try {
      const prompt = `You are an expert presentation designer and AI content generator. 

First, enhance this presentation topic: "${topic}" into a professional, compelling presentation title.
Additional details: ${description || 'None'}

Determine the exact number of slides needed to thoroughly cover this topic (between 6 and 10 slides depending on complexity).

Generate a JSON object with this EXACT structure:
{
  "slides": [
    {
      "id": 1,
      "title": "[enhanced presentation title in all lowercase]",
      "content": ["High-level engaging hook", "Core purpose of this presentation"],
      "type": "title",
      "layout": "center",
      "imagePrompt": "Cinematic wide-angle photograph of [topic subject], volumetric lighting, moody dark background with warm gold accent lights, ultra-realistic, 8K",
      "stockKeywords": "technology digital abstract",
      "speakerNotes": "Welcome everyone to our presentation today..."
    },
    {
      "id": 2,
      "title": "Concept Overview",
      "content": ["Detailed explanation point 1", "Detailed explanation point 2", "Detailed explanation point 3", "Detailed explanation point 4"],
      "type": "bullet",
      "layout": "left",
      "stockKeywords": "business strategy growth",
      "speakerNotes": "Let's dive into the core concepts..."
    },
    {
      "id": 3,
      "title": "Visual Concept & Flow",
      "content": ["Explanation sentence 1", "Explanation sentence 2"],
      "type": "image",
      "layout": "split",
      "imagePrompt": "Hyper-realistic 3D render of [visual], cinematic lighting with volumetric fog, 8K detail",
      "stockKeywords": "network server technology",
      "speakerNotes": "As shown in this visual..."
    },
    {
      "id": 4,
      "title": "Data & Performance Metrics",
      "content": ["Insight into what this data reveals", "Trend analysis and implications", "Future trajectory"],
      "type": "chart",
      "layout": "left",
      "chartData": [{"label": "Metric A", "value": 45}, {"label": "Metric B", "value": 85}, {"label": "Metric C", "value": 130}],
      "stockKeywords": "analytics chart business",
      "speakerNotes": "Examining these figures..."
    },
    {
      "id": 5,
      "title": "Interactive Checkpoint",
      "content": ["Multiple choice question about the topic?", "Option A", "Option B", "Option C", "Option D"],
      "type": "quiz",
      "layout": "center",
      "correctAnswer": 2,
      "stockKeywords": "quiz question",
      "speakerNotes": "Let's test our understanding..."
    },
    {
      "id": 6,
      "title": "Implementation Process",
      "content": ["Phase 1: Planning and scope definition", "Phase 2: Execution and telemetry tracking", "Phase 3: Review and optimization"],
      "type": "process",
      "layout": "center",
      "stockKeywords": "process workflow",
      "speakerNotes": "Here is the implementation roadmap..."
    },
    {
      "id": 7,
      "title": "Strategic Takeaways & Next Steps",
      "content": ["Key summary insight 1", "Actionable takeaway 2", "Immediate next milestone"],
      "type": "conclusion",
      "layout": "center",
      "stockKeywords": "finish success target",
      "speakerNotes": "In conclusion, thank you for your attention."
    }
  ]
}

CRITICAL RULES:
1. Available slide types: "title", "bullet", "content", "chart", "image", "timeline", "comparison", "process", "quiz", "conclusion".
2. "title" SLIDES MUST BE IN ALL LOWERCASE. ALL OTHER SLIDES MUST HAVE PROPER TITLE CASING.
3. NEVER USE PLACEHOLDERS LIKE "Benefit 1" OR "Point 1". WRITE ACTUAL, REAL, IN-DEPTH TOPIC CONTENT.
4. "chart" slides MUST include valid 3-5 chartData items with realistic topic-specific labels and numerical values.
5. "quiz" slides MUST have question as content[0] and options as content[1..4], with 1-based correctAnswer integer.
6. Every slide must have title, content array, type, layout, stockKeywords, and speakerNotes.
7. Return ONLY valid JSON.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });

      const responseText = response.text || '';
      const parsed = JSON.parse(responseText);
      if (parsed.slides && Array.isArray(parsed.slides) && parsed.slides.length > 0) {
        return res.json({ slides: parsed.slides });
      }
      return res.json({ slides: generateFallbackSlides(topic, description || '') });
    } catch (err) {
      if (isInvalidKeyError(err)) apiKeyMarkedInvalid = true;
      return res.json({ slides: generateFallbackSlides(topic, description || '') });
    }
  });

  app.post('/api/refine-notes', async (req, res) => {
    const { currentNotes, slideTitle, topic } = req.body || {};
    const ai = getAi();
    if (!ai) {
      return res.json({ refinedNotes: currentNotes || '' });
    }

    try {
      const prompt = `You are an expert presentation coach.
Refine the following speaker notes for a slide titled "${slideTitle}" in a presentation about "${topic}".
Current notes: "${currentNotes}"

Make the notes more professional, engaging, and persuasive. Use a natural speaking tone.
Keep the refined version to a similar length (2-4 sentences).
Return ONLY the refined text, no conversational filler or markdown.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
      });

      return res.json({ refinedNotes: (response.text || currentNotes || '').trim() });
    } catch (err) {
      if (isInvalidKeyError(err)) apiKeyMarkedInvalid = true;
      return res.json({ refinedNotes: currentNotes || '' });
    }
  });

  app.post('/api/rewrite-slide', async (req, res) => {
    const { currentContent, slideTitle, slideType, topic } = req.body || {};
    const ai = getAi();
    if (!ai) {
      return res.json({ title: slideTitle, content: currentContent || [] });
    }

    try {
      const prompt = `You are an expert presentation content writer.
You are rewriting a slide for a presentation about "${topic}".
The slide is of type "${slideType}" and is titled "${slideTitle}".
The current content bullet points are:
${(Array.isArray(currentContent) ? currentContent : []).map((c: string, i: number) => `${i + 1}. ${c}`).join('\n')}

Rewrite this slide to be more professional, engaging, and data-rich.
- Keep the same number of bullet points (${Array.isArray(currentContent) ? currentContent.length : 3}).
- Make each point more specific, insightful, and actionable.
- If titles can be improved, suggest a better title too.

Return ONLY valid JSON in this exact format:
{
  "title": "Improved Slide Title",
  "content": ["Improved point 1", "Improved point 2", "..."]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json({
        title: parsed.title || slideTitle,
        content: Array.isArray(parsed.content) ? parsed.content : currentContent
      });
    } catch (err) {
      if (isInvalidKeyError(err)) apiKeyMarkedInvalid = true;
      return res.json({ title: slideTitle, content: currentContent || [] });
    }
  });

  const generateFallbackImageSvg = (prompt: string, aspectRatio: string = '16:9', style: string = 'photorealistic'): string => {
    let width = 1280;
    let height = 720;
    if (aspectRatio === '1:1') { width = 1000; height = 1000; }
    else if (aspectRatio === '4:3') { width = 1024; height = 768; }
    else if (aspectRatio === '3:4') { width = 768; height = 1024; }
    else if (aspectRatio === '9:16') { width = 720; height = 1280; }

    const cleanPrompt = prompt.replace(/[<>&"]/g, ' ').slice(0, 80);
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
    const { prompt, aspectRatio = '16:9', style = 'photorealistic', imageToEdit, caption } = req.body || {};
    if (!prompt || typeof prompt !== 'string') {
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
            model: 'gemini-3.1-flash-lite-image',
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
                  model: 'gemini-3.1-flash-lite-image'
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
            model: 'gemini-3.1-flash-lite-image',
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
                  model: 'gemini-3.1-flash-lite-image'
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
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true, host: '0.0.0.0' },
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
