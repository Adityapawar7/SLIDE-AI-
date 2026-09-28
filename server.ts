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

  app.use(express.json({ limit: '10mb' }));

  const getAi = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI();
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
    const { topic, description } = req.body || {};
    if (!topic || typeof topic !== 'string') {
      return res.status(400).json({ error: 'Topic is required' });
    }

    const ai = getAi();
    if (!ai) {
      console.log('No GEMINI_API_KEY detected, serving generated structured slides');
      return res.json({ slides: generateFallbackSlides(topic, description || '') });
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
      console.error('Gemini generate presentation error:', err);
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
      console.error('Refine notes error:', err);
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
      console.error('Rewrite slide error:', err);
      return res.json({ title: slideTitle, content: currentContent || [] });
    }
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
