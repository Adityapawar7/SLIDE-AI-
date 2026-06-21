# Slide AI Codebase Bundle
Generated on: 2026-03-23T16:16:41.326Z


--- FILE: package.json ---
```json
{
  "name": "my-app",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "main": "electron/main.js",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "electron:start": "cross-env NODE_ENV=development electron .",
    "electron:build": "cross-env WIN_CSC_LINK= CSC_LINK= CSC_IDENTITY_AUTO_DISCOVERY=false vite build && electron-builder",
    "dev:electron": "concurrently -n \"VITE,ELECTRON\" -c \"magenta,blue\" \"npm run dev\" \"npm run electron:start\""
  },
  "dependencies": {
    "@dnd-kit/core": "^6.3.1",
    "@dnd-kit/sortable": "^10.0.0",
    "@dnd-kit/utilities": "^3.2.2",
    "@google/generative-ai": "^0.24.1",
    "@hookform/resolvers": "^5.2.2",
    "@radix-ui/react-accordion": "^1.2.12",
    "@radix-ui/react-alert-dialog": "^1.1.15",
    "@radix-ui/react-aspect-ratio": "^1.1.8",
    "@radix-ui/react-avatar": "^1.1.11",
    "@radix-ui/react-checkbox": "^1.3.3",
    "@radix-ui/react-collapsible": "^1.1.12",
    "@radix-ui/react-context-menu": "^2.2.16",
    "@radix-ui/react-dialog": "^1.1.15",
    "@radix-ui/react-dropdown-menu": "^2.1.16",
    "@radix-ui/react-hover-card": "^1.1.15",
    "@radix-ui/react-label": "^2.1.8",
    "@radix-ui/react-menubar": "^1.1.16",
    "@radix-ui/react-navigation-menu": "^1.2.14",
    "@radix-ui/react-popover": "^1.1.15",
    "@radix-ui/react-progress": "^1.1.8",
    "@radix-ui/react-radio-group": "^1.3.8",
    "@radix-ui/react-scroll-area": "^1.2.10",
    "@radix-ui/react-select": "^2.2.6",
    "@radix-ui/react-separator": "^1.1.8",
    "@radix-ui/react-slider": "^1.3.6",
    "@radix-ui/react-slot": "^1.2.4",
    "@radix-ui/react-switch": "^1.2.6",
    "@radix-ui/react-tabs": "^1.1.13",
    "@radix-ui/react-toggle": "^1.1.10",
    "@radix-ui/react-toggle-group": "^1.1.11",
    "@radix-ui/react-tooltip": "^1.2.8",
    "@react-oauth/google": "^0.13.4",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "cmdk": "^1.1.1",
    "date-fns": "^4.1.0",
    "embla-carousel-react": "^8.6.0",
    "framer-motion": "^12.35.2",
    "html2pdf.js": "^0.14.0",
    "input-otp": "^1.4.2",
    "jwt-decode": "^4.0.0",
    "lucide-react": "^0.562.0",
    "next-themes": "^0.4.6",
    "pptxgenjs": "^4.0.1",
    "react": "^19.2.0",
    "react-day-picker": "^9.13.0",
    "react-dom": "^19.2.0",
    "react-hook-form": "^7.70.0",
    "react-resizable-panels": "^4.2.2",
    "recharts": "^2.15.4",
    "sonner": "^2.0.7",
    "tailwind-merge": "^3.4.0",
    "vaul": "^1.1.2",
    "zod": "^4.3.5",
    "zustand": "^5.0.11"
  },
  "devDependencies": {
    "@electron-forge/cli": "^7.11.1",
    "@eslint/js": "^9.39.1",
    "@types/node": "^24.10.1",
    "@types/react": "^19.2.5",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^5.1.1",
    "autoprefixer": "^10.4.23",
    "concurrently": "^9.2.1",
    "cross-env": "^10.1.0",
    "electron": "^40.8.0",
    "electron-builder": "^26.8.1",
    "electron-packager": "^17.1.2",
    "eslint": "^9.39.1",
    "eslint-plugin-react-hooks": "^7.0.1",
    "eslint-plugin-react-refresh": "^0.4.24",
    "globals": "^16.5.0",
    "kimi-plugin-inspect-react": "^1.0.3",
    "postcss": "^8.5.6",
    "tailwindcss": "^3.4.19",
    "tailwindcss-animate": "^1.0.7",
    "tw-animate-css": "^1.4.0",
    "typescript": "~5.9.3",
    "typescript-eslint": "^8.46.4",
    "vite": "^7.2.4"
  },
  "build": {
    "appId": "com.slideai.app",
    "productName": "Slide AI",
    "directories": {
      "output": "dist-electron"
    },
    "win": {
      "target": [
        "dir",
        "zip"
      ]
    },
    "mac": {
      "target": null
    },
    "linux": {
      "target": null
    },
    "files": [
      "dist/**/*",
      "electron/**/*"
    ]
  }
}

```

--- FILE: vite.config.ts ---
```ts
import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { inspectAttr } from 'kimi-plugin-inspect-react'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [inspectAttr(), react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom') || id.includes('/react/')) return 'vendor-react';
            if (id.includes('framer-motion')) return 'vendor-motion';
            if (id.includes('@radix-ui')) return 'vendor-radix';
            if (id.includes('@dnd-kit')) return 'vendor-dnd';
            if (id.includes('recharts')) return 'vendor-charts';
            if (id.includes('pptxgenjs')) return 'vendor-pptx';
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('@google/generative-ai')) return 'vendor-ai';
            return 'vendor-misc';
          }
        },
      },
    },
  },
});

```

--- FILE: tailwind.config.js ---
```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xs: "calc(var(--radius) - 6px)",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
```

--- FILE: tsconfig.json ---
```json
{
  "files": [],
  "references": [
    {
      "path": "./tsconfig.app.json"
    },
    {
      "path": "./tsconfig.node.json"
    }
  ],
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

--- FILE: index.html ---
```html
<!doctype html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SlideAI - AI Presentation Generator</title>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,600;0,700;1,300&family=Bebas+Neue&family=Syne:wght@400;600;700;800&family=DM+Mono:wght@300;400;500&family=Outfit:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,700;0,900;1,400&family=Crimson+Pro:ital,wght@0,400;0,700;1,300&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
</head>

<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>

</html>
```

--- FILE: netlify.toml ---
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

```

--- FILE: postcss.config.js ---
```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}

```

--- FILE: src\api\generate.ts ---
```ts
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/display-name */
// Gemini API integration - using Gemini 2.5 Flash
export async function generatePresentation(topic: string, description: string, _template: string) {
  try {
    console.log('⚡ Generating with Groq...');

    const prompt = `You are an expert presentation designer and AI content generator. 

First, act as an AI Prompt Enhancer. Take the user's topic: "${topic}" and enhance it into a professional, compelling presentation title.
Additional details provided by user: ${description || 'None'}

Second, act as a Presentation Architect. Determine the exact number of slides needed to thoroughly cover this enhanced topic (between 5 and 12 slides depending on complexity).

Third, generate a JSON array of slides with this EXACT structure (only output valid JSON):
{
  "slides": [
    {
      "id": 1,
      "title": "[enhanced presentation title in all lowercase]",
      "content": ["High-level engaging hook", "Core purpose of this presentation"],
      "type": "title",
      "layout": "center",
      "imagePrompt": "Cinematic wide-angle photograph of [topic-specific subject], dramatic volumetric lighting, moody dark background with warm gold accent lights, ultra-realistic, 8K, shallow depth of field, professional studio quality",
      "stockKeywords": "technology digital abstract",
      "speakerNotes": "Welcome everyone to our presentation today. We will be discussing..."
    },
    {
      "id": 2,
      "title": "[Concept Overview]",
      "content": ["Detailed explanation point 1", "Detailed explanation point 2", "Detailed explanation point 3", "Detailed explanation point 4"],
      "type": "bullet",
      "layout": "left",
      "stockKeywords": "business strategy growth",
      "speakerNotes": "Let's dive right into the core concepts..."
    },
    {
      "id": 3,
      "title": "[System Architecture or Visual Concept]",
      "content": ["Write a full sentence explaining this visual", "Write a second sentence providing context"],
      "type": "image",
      "layout": "split",
      "imagePrompt": "Hyper-realistic 3D render of [specific visual for slide topic], cinematic studio lighting with volumetric fog, dark moody background with subtle colored accent lights, unreal engine quality, 8K detail, professional product photography style",
      "stockKeywords": "network server technology",
      "speakerNotes": "As you can see in this diagram..."
    },
    {
      "id": 4,
      "title": "[Data or Comparison]",
      "content": ["Explain what this data tells us", "Insight into why this trend matters", "Projected outcome based on metrics"],
      "type": "chart",
      "layout": "left",
      "chartData": [{"label": "Ad Revenue", "value": 50}, {"label": "Subscriptions", "value": 80}, {"label": "Enterprise", "value": 120}],
      "stockKeywords": "analytics chart business",
      "speakerNotes": "Looking at the numbers..."
    }
,
    {
      "id": 5,
      "title": "[Interactive Knowledge Check]",
      "content": ["Multiple choice question related to the topic?", "Option A", "Option B", "Option C", "Option D"],
      "type": "quiz",
      "layout": "center",
      "correctAnswer": 2,
      "speakerNotes": "Let's pause and see what you think about this..."
    }
  ]
}

CRITICAL INSTRUCTIONS:
1. Available slide types: "title", "bullet", "content", "chart", "image", "timeline", "comparison", "process", "quiz", "conclusion".
2. "title" SLIDES MUST BE IN ALL LOWERCASE. ALL OTHER SLIDES MUST HAVE PROPER TITLE CASING.
3. NEVER USE PLACEHOLDERS LIKE "Benefit 1" OR "Detailed point 1". YOU MUST WRITE ACTUAL, RESEARCHED, THOROUGH CONTENT FOR EVERY BULLET POINT.
4. "process" TYPE SLIDES MUST EXPLAIN EACH PHASE (e.g., "Phase 1: Planning - We must identify user requirements first.")
5. "image" TYPE SLIDES MUST INCLUDE A REAL DESCRIPTION IN THE 'content' ARRAY ALONG WITH A HIGHLY DESCRIPTIVE 'imagePrompt'. The imagePrompt MUST be written like a professional AI art prompt with these elements:
   - SPECIFIC SUBJECT: Describe exactly what should be in the image (e.g., "a humanoid robot hand holding a glowing origami crane")
   - ART STYLE: Specify the style (e.g., "cinematic photograph", "hyper-realistic 3D render", "editorial product photography")
   - LIGHTING: Always include lighting description (e.g., "dramatic volumetric lighting", "warm golden hour light", "moody neon accent lights")
   - MOOD/COLORS: Include color grading (e.g., "dark moody background with warm gold accents", "deep blue and teal color palette")
   - QUALITY: Always end with "8K, ultra-detailed, professional quality"
   EXAMPLE GOOD PROMPTS:
   - "Cinematic close-up photograph of a robotic arm assembling microchips on a circuit board, dramatic blue LED lighting, dark background, shallow depth of field, 8K ultra-detailed"
   - "Hyper-realistic 3D render of a futuristic city skyline with holographic data displays, volumetric fog, neon purple and cyan accents, unreal engine quality, 8K"
   - "Editorial photograph of a diverse team collaborating around a holographic display table, warm golden lighting, modern glass office, professional quality, 8K"
   NEVER USE GENERIC PROMPTS LIKE "professional photography of technology" — BE SPECIFIC AND CINEMATIC.
6. EVERY slide MUST include "stockKeywords" containing 3-4 professional keywords (e.g., "technology code futuristic") that would return high-quality results in an Unsplash search.
7. "chart" TYPE SLIDES MUST INCLUDE SYNTHESIZED DATA IN 'chartData'. The 'label' MUST BE HIGHLY SPECIFIC TO THE TOPIC (e.g. "Q1 Sales", "Mobile Users") and NEVER generic things like "Data 1", "Data 2". Include 4-6 data points. Provide real text explaining the numbers in 'content'.
8. "quiz" TYPE SLIDES MUST INCLUDE a question as content[0], and 3-4 possible answers as the remaining content array items. 'correctAnswer' must be the index (1-based from the options) of the right answer.
9. AVOID ABRUPT ENDINGS OR DUPLICATE CONCLUSION TEXT. Provide a final wrap-up thought instead of just repeating "Conclusion".
10. EVERY SLIDE MUST INCLUDE A DESCRIPTIVE "title". DO NOT LEAVE THE TITLE BLANK.
11. EVERY slide MUST include "speakerNotes" with a natural-sounding script.
12. Return ONLY valid JSON, no markdown blocks around it, no conversational text.`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile', // Fast, powerful model
        messages: [
          { role: 'system', content: 'You are an elite presentation creator similar to Gamma AI. You only reply with perfect, raw JSON. Never include markdown blocks.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 6000
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Groq API error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    // Extract JSON from response (even if strictly application/json, it never hurts to be safe)
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid JSON response');

    const parsed = JSON.parse(jsonMatch[0]);
    console.log('✅ Groq generation successful!');
    
    // Check if the slides exist in the structure
    if (!parsed.slides || !Array.isArray(parsed.slides)) {
      throw new Error("JSON response did not contain the 'slides' array property.");
    }
    
    return parsed.slides;

  } catch (error) {
    console.error('❌ Groq Error:', error);
    // Fallback to mock data - pass description to the function
    return generateMockSlides(topic, description);
  }
}

// Mock data function (fallback) - NOW WITH description PARAMETER
function generateMockSlides(topic: string, description: string) {
  // Use description if available, otherwise use default benefits
  const benefits = description
    ? description.split(' ').slice(0, 4)
    : ['Reduced cognitive load for designers and engineers', 'Faster iteration cycles allows for 10x output', 'Seamlessly integrates with your current workflow stack', 'Significantly lower cost per asset generated'];

  return [
    {
      id: 1,
      title: topic.toLowerCase(),
      content: ['A modern approach to automation', 'Powered by the next generation of generative AI models'],
      type: 'title',
      layout: 'center',
      imagePrompt: `Cinematic wide-angle photograph of a futuristic workspace representing ${topic}, dramatic volumetric lighting with warm gold and cool blue accents, dark moody background, shallow depth of field, ultra-realistic, 8K, professional studio quality`,
      stockKeywords: 'technology futuristic abstract dark',
      speakerNotes: `Welcome everyone to this presentation on ${topic}. Today we'll cover its impact, applications, and what the future holds for this technology.`
    },
    {
      id: 2,
      title: 'Introduction & Core Concepts',
      content: [
        'Breaking down the fundamental pillars of this technology',
        'Understanding how contextual syntax processing really works under the hood',
        'Why current industry leaders are rapidly adopting these systems',
        'Defining the strict scope and objectives for Q3 implementation'
      ],
      type: 'bullet',
      layout: 'left',
      stockKeywords: 'technology light bulb brain',
      speakerNotes: `Let's start by defining our core concepts. Understanding these fundamentals is crucial for grasping the broader implications.`
    },
    {
      id: 3,
      title: 'Visual Architecture & Flow',
      content: ['This diagram illustrates the interconnected neural pathways required to process the data effectively in real-time.', 'Notice how the load balancers actively distribute queries to prevent bottlenecking the core generation module.'],
      type: 'image',
      layout: 'split',
      imagePrompt: `Hyper-realistic 3D render of glowing interconnected neural network nodes representing ${topic}, cinematic studio lighting with volumetric fog, dark moody background with subtle neon blue accent lights, unreal engine quality, 8K detail`,
      stockKeywords: 'technology network infrastructure futuristic',
      speakerNotes: `As you can see in this visualization, the architecture is designed to be highly interconnected without creating any single points of failure.`
    },
    {
      id: 4,
      title: 'Exponential Growth & Adoption',
      content: ['Enterprise adoption rates have doubled every 6 months', 'Global market expansion is currently exceeding previous analyst expectations', 'Long-term forecasting predicts market saturation by 2028'],
      type: 'chart',
      layout: 'left',
      chartData: [
        { label: "North America", value: 35 },
        { label: "Europe", value: 65 },
        { label: "Asia Pacific", value: 110 },
        { label: "Latin America", value: 45 },
        { label: "Middle East", value: 25 }
      ],
      stockKeywords: 'chart growth data',
      speakerNotes: `The numbers speak for themselves. We've seen massive, exponential growth over the last three years across all key demographics.`
    },
    {
      id: 5,
      title: 'Interactive Knowledge Check',
      content: [
        'Which region saw the highest exponential growth metric in Q1 2023?',
        'North America',
        'Europe',
        'Asia Pacific',
        'Latin America'
      ],
      type: 'quiz',
      layout: 'center',
      correctAnswer: 3,
      stockKeywords: 'question quiz mark',
      speakerNotes: `Before we move onto strategic advantages, let's see who's been paying attention to the data.`
    },
    {
      id: 6,
      title: 'Strategic Advantages',
      content: benefits,
      type: 'bullet',
      layout: 'left',
      stockKeywords: 'success strategy business',
      speakerNotes: `Implementing these strategies yields several immediate, measurable benefits for both your short-term sprint goals and long-term OKRs.`
    },
    {
      id: 7,
      title: 'Implementation Workflow',
      content: [
        'Phase 1: Discovery - Auditing existing systems and assigning initial resources',
        'Phase 2: Integration - Connecting the new APIs alongside legacy codebases safely',
        'Phase 3: Deployment - Slowly rolling out the feature flag to 10% of users'
      ],
      type: 'process',
      layout: 'center',
      stockKeywords: 'workflow process project',
      speakerNotes: `This clearly defined three-phase workflow ensures that absolutely nothing falls through the cracks during the transition.`
    },
    {
      id: 8,
      title: 'Final Thoughts & Next Steps',
      content: ['We must act now to secure our competitive moat', 'Initial team training begins next Monday', 'Please drop any questions in the Slack channel'],
      type: 'conclusion',
      layout: 'center',
      stockKeywords: 'finish end success',
      speakerNotes: `To summarize, the future looks extremely bright if we execute correctly. Thank you for your time and attention today, I look forward to working with all of you on this.`
    }
  ];
}

export async function refineSpeakerNotes(currentNotes: string, slideTitle: string, topic: string) {
  try {
    const prompt = `You are an expert presentation coach. 
Refine the following speaker notes for a slide titled "${slideTitle}" in a presentation about "${topic}".
Current notes: "${currentNotes}"

Make the notes more professional, engaging, and persuasive. Use a natural speaking tone. 
Keep the refined version to a similar length (2-4 sentences).
Return ONLY the refined text, no conversational filler or markdown.`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: 'You are a professional presentation coach. You only reply with the refined text.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 500
      })
    });

    if (!response.ok) throw new Error('API request failed');

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error('Refine error:', error);
    return currentNotes; // Fallback to original
  }
}

export async function rewriteSlideContent(
  currentContent: string[],
  slideTitle: string,
  slideType: string,
  topic: string
): Promise<{ title: string; content: string[] }> {
  try {
    const prompt = `You are an expert presentation content writer.
You are rewriting a slide for a presentation about "${topic}".
The slide is of type "${slideType}" and is titled "${slideTitle}".
The current content bullet points are:
${currentContent.map((c, i) => `${i + 1}. ${c}`).join('\n')}

Rewrite this slide to be more professional, engaging, and data-rich. 
- Keep the same number of bullet points (${currentContent.length}).
- Make each point more specific, insightful, and actionable.
- If the slide type is "chart", also suggest better chart labels.
- If titles can be improved, suggest a better title too.

Return ONLY valid JSON in this exact format, no markdown:
{
  "title": "Improved Slide Title",
  "content": ["Improved point 1", "Improved point 2", "..."]
}`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: 'You are a professional presentation writer. You only reply with raw JSON.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 1500
      })
    });

    if (!response.ok) throw new Error('API request failed');

    const data = await response.json();
    const raw = data.choices[0].message.content.trim();
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid JSON response');

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      title: parsed.title || slideTitle,
      content: Array.isArray(parsed.content) ? parsed.content : currentContent
    };
  } catch (error) {
    console.error('Rewrite error:', error);
    return { title: slideTitle, content: currentContent };
  }
}
```

--- FILE: src\App.css ---
```css
/* App-specific styles */

/* Smooth transitions for all interactive elements */
button, a, input, textarea {
  transition: all 0.2s ease-in-out;
}

/* Custom focus styles */
input:focus, textarea:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(167, 139, 250, 0.3);
}

/* Card hover effects */
.glass:hover {
  background: rgba(255, 255, 255, 0.08);
}

/* Animation for gradient background */
@keyframes gradient-shift {
  0%, 100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

.animate-gradient {
  background-size: 200% 200%;
  animation: gradient-shift 8s ease infinite;
}

/* Slide transition animations */
.slide-enter {
  opacity: 0;
  transform: translateX(20px);
}

.slide-enter-active {
  opacity: 1;
  transform: translateX(0);
  transition: opacity 0.3s, transform 0.3s;
}

.slide-exit {
  opacity: 1;
  transform: translateX(0);
}

.slide-exit-active {
  opacity: 0;
  transform: translateX(-20px);
  transition: opacity 0.3s, transform 0.3s;
}

/* Progress bar styling */
[data-slot="progress-indicator"] {
  background: linear-gradient(90deg, #a78bfa 0%, #c084fc 50%, #e879f9 100%) !important;
}

/* Tab styling */
[data-state="active"][role="tab"] {
  color: white !important;
}

/* Badge styling enhancements */
.badge-glow {
  box-shadow: 0 0 20px rgba(167, 139, 250, 0.3);
}

/* Template card selection animation */
@keyframes select-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(167, 139, 250, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(167, 139, 250, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(167, 139, 250, 0);
  }
}

.template-selected {
  animation: select-pulse 0.5s ease-out;
}

/* Chart bar animation */
@keyframes bar-grow {
  from {
    transform: scaleY(0);
  }
  to {
    transform: scaleY(1);
  }
}

.chart-bar {
  transform-origin: bottom;
  animation: bar-grow 0.5s ease-out forwards;
}

/* Loading shimmer effect */
.shimmer {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.05) 50%,
    rgba(255, 255, 255, 0) 100%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

/* Responsive adjustments */
@media (max-width: 640px) {
  .gradient-text {
    font-size: 0.9em;
  }
}

/* Print styles for presentations */
@media print {
  .no-print {
    display: none !important;
  }
  
  .slide {
    page-break-after: always;
    break-after: page;
  }
}

/* ============================== */
/* Landing Page 3D / Parallax CSS */
/* ============================== */

/* Floating animation for hero cards */
@keyframes hero-float {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(var(--float-rotate, -15deg)); }
  50% { transform: translate3d(0, -24px, 0) rotate(calc(var(--float-rotate, -15deg) + 3deg)); }
}
@keyframes hero-float-alt {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(var(--float-rotate, 25deg)); }
  50% { transform: translate3d(0, 20px, 0) rotate(calc(var(--float-rotate, 25deg) - 4deg)); }
}

.animate-hero-float {
  animation: hero-float 6s ease-in-out infinite;
  will-change: transform;
}
.animate-hero-float-alt {
  animation: hero-float-alt 7s ease-in-out infinite;
  will-change: transform;
}

/* Slow pulse glow (replaces missing animate-pulse-slow) */
@keyframes glow-pulse {
  0%, 100% { opacity: 0.18; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(1.08); }
}
.animate-pulse-slow {
  animation: glow-pulse 5s ease-in-out infinite;
  will-change: opacity, transform;
}

.shimmer {
  will-change: background-position;
}

/* Sparkle / twinkling particles */
@keyframes sparkle {
  0%, 100% { opacity: 0; transform: scale(0.5); }
  50% { opacity: 1; transform: scale(1); }
}
.animate-sparkle {
  animation: sparkle var(--sparkle-duration, 3s) ease-in-out infinite;
  animation-delay: var(--sparkle-delay, 0s);
}

/* Orbital motion for decorative circles */
@keyframes orbit {
  0% { transform: rotate(0deg) translateX(var(--orbit-radius, 60px)) rotate(0deg); }
  100% { transform: rotate(360deg) translateX(var(--orbit-radius, 60px)) rotate(-360deg); }
}
.animate-orbit {
  animation: orbit var(--orbit-duration, 20s) linear infinite;
}

/* 3D Tilt on hover for feature cards */
.card-3d-tilt {
  perspective: 800px;
  transform-style: preserve-3d;
}
.card-3d-tilt > * {
  transition: transform 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}
.card-3d-tilt:hover > * {
  transform: rotateY(-4deg) rotateX(3deg) scale(1.03);
  box-shadow: 8px 16px 40px -12px rgba(139, 92, 246, 0.25);
}

/* Gradient ring halo */
@keyframes halo-spin {
  0% { transform: translate(-50%, -50%) rotate(0deg); }
  100% { transform: translate(-50%, -50%) rotate(360deg); }
}
.hero-halo {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 700px;
  height: 700px;
  border-radius: 50%;
  background: conic-gradient(from 0deg, transparent, rgba(139,92,246,0.12), transparent, rgba(168,85,247,0.08), transparent);
  animation: halo-spin 30s linear infinite;
  pointer-events: none;
  z-index: 0;
}

/* How-It-Works connector line */
@keyframes draw-line {
  from { height: 0; }
  to { height: 100%; }
}
.hiw-line {
  animation: draw-line 1.2s ease-out forwards;
}

/* Smooth scroll reveal helper */
@keyframes rise-in {
  0% { opacity: 0; transform: translateY(40px) scale(0.97); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

/* Morphing blob for hero background */
@keyframes morph-blob {
  0%, 100% { border-radius: 42% 58% 70% 30% / 45% 55% 45% 55%; }
  25% { border-radius: 55% 45% 35% 65% / 60% 40% 60% 40%; }
  50% { border-radius: 38% 62% 55% 45% / 50% 50% 35% 65%; }
  75% { border-radius: 65% 35% 45% 55% / 40% 60% 55% 45%; }
}
.animate-morph-blob {
  animation: morph-blob 12s ease-in-out infinite;
}

```

--- FILE: src\App.tsx ---
```tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, lazy, Suspense } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { generatePresentation, refineSpeakerNotes, rewriteSlideContent } from './api/generate';
import {
  Sparkles,
  Wand2,
  FileText,
  Download,
  Palette,
  Zap,
  Clock,
  Star,
  ChevronRight,
  Check,
  Loader2,
  Layout,
  Type,
  BarChart3,
  Quote,
  Play,
  Pause,
  RotateCcw,
  Share2,
  Menu,
  Info,
  LayoutDashboard,
  Trash2,
  User,
  LogOut,
  ArrowLeft,
  Copy,
  Pencil,
  Twitter,
  Linkedin,
  MessageCircle,
  QrCode,
  X,
  Plus,
  Layers,
  Image,
  ListChecks,
  PanelTop,
  Columns,
  RefreshCw,
  ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { ThemeSwitcher } from './components/ThemeSwitcher';
// import { AIImage } from '@/components/AIImage'; // Unused here, handled by SlideRenderer
import { InteractiveDots } from '@/components/InteractiveDots';
import { useSlideStore, type Slide as StoreSlide } from './store/slideStore';
import { SlideRenderer } from './components/SlideRenderer';

// Lazy-loaded views (only fetched when navigated to)
const Dashboard = lazy(() => import('./components/Dashboard').then(m => ({ default: m.Dashboard })));
const Profile = lazy(() => import('./components/Profile').then(m => ({ default: m.Profile })));
const Pricing = lazy(() => import('./components/Pricing').then(m => ({ default: m.Pricing })));
const SignIn = lazy(() => import('./components/SignIn').then(m => ({ default: m.SignIn })));
const PresenterMode = lazy(() => import('./components/PresenterMode').then(m => ({ default: m.PresenterMode })));
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import './App.css';

import { SlideWrapper } from './components/SlideWrapper';
import { SortableThumbnail } from './components/SortableThumbnail';
import { MobileNav } from './components/MobileNav';
import { templates, testimonials } from './constants';

function App() {
  const {
    view,
    setView,
    user,
    setUser,
    slides,
    currentSlide,
    topic,
    description,
    selectedTemplate,
    setSlides,
    setCurrentSlide,
    setTopic,
    setDescription,
    setSelectedTemplate,
    moveSlide,
    reset,
    savePresentation,
    logout,
    currentPresentationId,
    isPresenterMode,
    setPresenterMode,
    updateSlideType,
    updateSlideTitle,
    updateSlideContent,
    addSlide,
    deleteSlide,
    duplicateSlide
  } = useSlideStore();

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Remove currentPage local state as we'll use 'view' or handle signin overlay separately
  const [isSignInOpen, setIsSignInOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const scrollToGenerator = () => {
    setView('landing');
    setTimeout(() => {
      const element = document.getElementById('generator-section');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const handleCreatePrompt = () => {
    if (user) {
      scrollToGenerator();
    } else {
      setIsSignInOpen(true);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = slides.findIndex((s) => s.id === active.id);
      const newIndex = slides.findIndex((s) => s.id === over.id);
      moveSlide(oldIndex, newIndex);
    }
  };

  // Parallax Values
  const { scrollYProgress } = useScroll();
  const heroBackgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);
  const heroBackground2Y = useTransform(scrollYProgress, [0, 1], ['0%', '-15%']);
  const heroContentY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const heroLogoY = useTransform(scrollYProgress, [0, 1], ['0%', '80%']); 
  const heroLogoRotate = useTransform(scrollYProgress, [0, 1], [0, 45]);
  const heroLogoOpacity = useTransform(scrollYProgress, [0, 1], [0.3, 0]);

  // Floating Slides
  const float1Y = useTransform(scrollYProgress, [0, 1], ['0%', '100%']); 
  const float2Y = useTransform(scrollYProgress, [0, 1], ['0%', '-80%']); 
  const float3Y = useTransform(scrollYProgress, [0, 1], ['0%', '60%']); 

  // Dashboard state
  const [savedPresentations, setSavedPresentations] = useState<{ id: string, topic: string, date: string, slideCount: number, slidesData: StoreSlide[] }[]>([]);

  // Auto-advance slides during presentation mode
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isPlaying && slides.length > 0) {
      interval = setInterval(() => {
        setCurrentSlide((currentSlide + 1) % slides.length);
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, slides.length, currentSlide, setCurrentSlide]);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast.error('Please enter a presentation topic');
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(0);
    setView('landing');

    // Real progress simulation
    const progressInterval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return 95;
        }
        return prev + Math.random() * 5;
      });
    }, 500);

    try {
      const generatedSlides = await generatePresentation(topic, description, selectedTemplate);
      clearInterval(progressInterval);
      setGenerationProgress(100);
      setSlides(generatedSlides);
      setView('editor'); // Switch to editor view
      setCurrentSlide(0);
      savePresentation(); // Save for the first time
      toast.success(`Presentation generated with ${generatedSlides.length} slides!`);
    } catch (error) {
      clearInterval(progressInterval);
      setGenerationProgress(0);
      toast.error('Failed to generate presentation. Please check your API key and try again.');
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (slides.length === 0) return;
    setIsGenerating(true);
    toast.info('Preparing your presentation for download...');
    try {
      const { exportPresentationToPptx } = await import('./lib/exportPptx');
      await exportPresentationToPptx(slides, topic, selectedTemplate);
      toast.success('Presentation downloaded successfully!');
    } catch (error) {
       console.error(error);
       toast.error('Failed to generate PPTX. Please try again.');
    } finally {
       setIsGenerating(false);
    }
  };

  const handleRefineScript = async () => {
    const current = slides[currentSlide];
    if (!current) return;

    setIsGenerating(true);
    toast.info('AI is refining your script...');
    
    try {
      const refined = await refineSpeakerNotes(current.speakerNotes || '', current.title, topic);
      const newSlides = [...slides];
      newSlides[currentSlide] = { ...current, speakerNotes: refined };
      setSlides(newSlides);
      toast.success('Script refined successfully!');
    } catch (error) {
      toast.error('Failed to refine script.');
    } finally {
      setIsGenerating(false);
    }
  };


  const autoSaveIndicator = (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 glass px-4 py-2 rounded-full border border-white/10 opacity-60 hover:opacity-100 transition-opacity pointer-events-none">
       <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
       <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">All Changes Saved</span>
    </div>
  );

  const handleShare = (id?: string) => {
    const targetId = typeof id === 'string' ? id : (currentPresentationId || 'new');
    const url = `${window.location.origin}${window.location.pathname}?id=${targetId}`;
    setShareUrl(url);
    setIsShareModalOpen(true);
    navigator.clipboard.writeText(url);
    toast.success('Share link copied to clipboard!');
  };

  const loadPresentation = (presentationData: any) => {
    setTopic(presentationData.topic);
    setSlides(presentationData.slidesData);
    setCurrentSlide(0);
    setView('editor');
    toast.info('Presentation loaded from history.');
  };

  const deleteSavedPresentation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedHistory = savedPresentations.filter(p => p.id !== id);
    setSavedPresentations(updatedHistory);
    localStorage.setItem('slideai_history', JSON.stringify(updatedHistory));
    toast.success('Presentation removed from history.');
  };

  const resetGenerator = () => {
    reset();
    setView('landing');
  };

  const handleSignIn = (userData: { name: string; email: string }) => {
    setUser(userData);
    setIsSignInOpen(false);
    toast.success(`Welcome back, ${userData.name}!`);
  };

  const handleSignOut = () => {
    logout();
    setView('landing');
    toast.success('Signed out successfully.');
  };

  const renderSlideContent = (slide: StoreSlide) => {
    return <SlideRenderer slide={slide} />;
  };

  // Loading fallback for lazy components
  const LazyFallback = () => (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
        <span className="text-sm text-muted-foreground font-medium">Loading...</span>
      </div>
    </div>
  );

  if (isSignInOpen) {
    return <Suspense fallback={<LazyFallback />}><SignIn onBack={() => setIsSignInOpen(false)} onSignIn={handleSignIn} /></Suspense>;
  }

  if (view === 'dashboard' && user) {
    return (
      <Suspense fallback={<LazyFallback />}>
        <Dashboard onShare={handleShare} />
        <MobileNav view={view} setView={setView} />
        <ShareModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} url={shareUrl} />
        <Toaster />
      </Suspense>
    );
  }

  if (view === 'profile' && user) {
    return (
      <Suspense fallback={<LazyFallback />}>
        <Profile onBack={() => setView('dashboard')} />
        <MobileNav view={view} setView={setView} />
        <ShareModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} url={shareUrl} />
        <Toaster />
      </Suspense>
    );
  }

  if (view === 'editor') {
    return (
      <div className="min-h-screen bg-background overflow-hidden flex flex-col pt-16">
        {/* Navigation Bar for Editor */}
        <div className="fixed top-0 left-0 right-0 h-16 border-b border-white/5 bg-black/40 backdrop-blur-xl z-[60] flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
             <Button variant="ghost" size="icon" onClick={resetGenerator}>
               <ArrowLeft className="w-5 h-5" />
             </Button>
             <div className="flex items-center gap-2">
                <Layout className="w-5 h-5 text-violet-400" />
                <span className="font-bold truncate max-w-[200px]">{topic || 'Untitled Presentation'}</span>
             </div>
          </div>
          <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  setPresenterMode(true);
                  if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(() => {});
                  }
                }}
                className="border-violet-500/30 text-violet-400 hover:bg-violet-500/10 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-violet-500/10"
              >
                <Play className="w-4 h-4 mr-2" />
                Present
              </Button>
              <ThemeSwitcher />
              <Button onClick={handleDownload} className="bg-violet-600 hover:bg-violet-500">
                <Download className="w-4 h-4 mr-2" />
                Download PPTX
              </Button>
          </div>
        </div>
        
        {isPresenterMode && <Suspense fallback={<LazyFallback />}><PresenterMode /></Suspense>}
        
        <div className="flex flex-1 overflow-hidden">
          {/* Editor Content Area */}
          <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center">
             <div className="max-w-4xl w-full space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold">{topic}</h3>
                    <p className="text-sm text-muted-foreground">{slides.length} slides</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setShowNotes(!showNotes)} className={showNotes ? "bg-violet-500/20 text-violet-400 border-violet-500/50" : ""}>
                      <FileText className="w-4 h-4 mr-1.5" />
                      Notes
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleShare()}>
                      <Share2 className="w-4 h-4 mr-1.5" />
                      Share
                    </Button>
                  </div>
                </div>

                {/* === EDITOR TOOLBAR === */}
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between gap-3 p-3 glass rounded-2xl border border-white/10 shadow-xl"
                >
                  {/* Left: Slide Management */}
                  <div className="flex items-center gap-1.5">
                    <Button 
                      variant="ghost" size="sm"
                      onClick={() => addSlide(currentSlide)}
                      className="h-9 px-3 text-xs font-bold text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300 transition-all"
                    >
                      <Plus className="w-4 h-4 mr-1.5" /> Add
                    </Button>
                    <Button 
                      variant="ghost" size="sm"
                      onClick={() => duplicateSlide(currentSlide)}
                      className="h-9 px-3 text-xs font-bold text-sky-400 hover:bg-sky-500/10 hover:text-sky-300 transition-all"
                    >
                      <Copy className="w-4 h-4 mr-1.5" /> Duplicate
                    </Button>
                    <Button 
                      variant="ghost" size="sm"
                      onClick={() => { deleteSlide(currentSlide); toast.success('Slide deleted'); }}
                      disabled={slides.length <= 1}
                      className="h-9 px-3 text-xs font-bold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all disabled:opacity-30"
                    >
                      <Trash2 className="w-4 h-4 mr-1.5" /> Delete
                    </Button>

                    <div className="w-px h-6 bg-white/10 mx-1" />

                    {/* Layout / Type Selector */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="h-9 px-3 text-xs font-bold border-white/10 hover:border-violet-500/30 transition-all gap-2">
                          <Layers className="w-4 h-4 text-violet-400" />
                          <span className="capitalize">{slides[currentSlide]?.type || 'content'}</span>
                          <ChevronDown className="w-3 h-3 opacity-50" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-56 glass bg-black/95 border-white/10 backdrop-blur-xl">
                        <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-violet-400">Change Slide Layout</DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-white/10" />
                        {[
                          { type: 'title' as const, icon: <PanelTop className="w-4 h-4" />, label: 'Title Slide' },
                          { type: 'bullet' as const, icon: <ListChecks className="w-4 h-4" />, label: 'Bullet Points' },
                          { type: 'content' as const, icon: <Layout className="w-4 h-4" />, label: 'Content Cards' },
                          { type: 'image' as const, icon: <Image className="w-4 h-4" />, label: 'Image + Text' },
                          { type: 'chart' as const, icon: <BarChart3 className="w-4 h-4" />, label: 'Chart / Data' },
                          { type: 'process' as const, icon: <RefreshCw className="w-4 h-4" />, label: 'Process Flow' },
                          { type: 'timeline' as const, icon: <Clock className="w-4 h-4" />, label: 'Timeline' },
                          { type: 'comparison' as const, icon: <Columns className="w-4 h-4" />, label: 'Comparison' },
                          { type: 'perspective' as const, icon: <Sparkles className="w-4 h-4" />, label: '3D Perspective' },
                          { type: 'quiz' as const, icon: <Zap className="w-4 h-4" />, label: 'Interactive Quiz' },
                          { type: 'conclusion' as const, icon: <Check className="w-4 h-4" />, label: 'Conclusion' },
                        ].map(item => (
                          <DropdownMenuItem 
                            key={item.type}
                            className={`cursor-pointer gap-3 text-sm ${
                              slides[currentSlide]?.type === item.type 
                                ? 'bg-violet-500/20 text-violet-300' 
                                : 'text-white hover:bg-white/5 focus:bg-white/5'
                            }`}
                            onClick={() => {
                              const slide = slides[currentSlide];
                              if (slide) {
                                updateSlideType(slide.id, item.type);
                                toast.success(`Layout changed to ${item.label}`);
                              }
                            }}
                          >
                            <span className="text-violet-400">{item.icon}</span>
                            {item.label}
                            {slides[currentSlide]?.type === item.type && <Check className="w-3.5 h-3.5 ml-auto text-violet-400" />}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Right: AI Magic Rewrite */}
                  <Button 
                    variant="outline"
                    size="sm"
                    disabled={isGenerating || !slides[currentSlide]}
                    onClick={async () => {
                      const slide = slides[currentSlide];
                      if (!slide) return;
                      setIsGenerating(true);
                      toast.info('✨ AI is rewriting this slide...');
                      try {
                        const result = await rewriteSlideContent(
                          slide.content, slide.title, slide.type, topic
                        );
                        updateSlideTitle(slide.id, result.title);
                        updateSlideContent(slide.id, result.content);
                        savePresentation();
                        toast.success('Slide rewritten by AI!');
                      } catch {
                        toast.error('Failed to rewrite slide.');
                      } finally {
                        setIsGenerating(false);
                      }
                    }}
                    className="h-9 px-4 text-xs font-black uppercase tracking-widest border-violet-500/30 text-violet-400 hover:bg-violet-500/10 hover:text-violet-300 hover:border-violet-500/50 shadow-lg shadow-violet-500/5 transition-all hover:scale-105 active:scale-95"
                  >
                    {isGenerating ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Rewriting...</>
                    ) : (
                      <><Wand2 className="w-4 h-4 mr-2" /> Magic Rewrite</>
                    )}
                  </Button>
                </motion.div>

                <div id="slide-preview-container" className="relative aspect-video bg-card rounded-xl overflow-hidden border border-white/10 group/preview shadow-2xl">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={slides[currentSlide]?.id || 'empty'}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.02 }}
                      transition={{ duration: 0.3 }}
                      className="w-full h-full"
                    >
                      {slides.length > 0 && (
                        <SlideWrapper>
                          {renderSlideContent(slides[currentSlide])}
                        </SlideWrapper>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  <div className="absolute inset-0 flex items-center justify-between px-4 opacity-0 group-hover/preview:opacity-100 transition-opacity pointer-events-none">
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-12 h-12 rounded-full bg-black/40 border-white/20 backdrop-blur-md pointer-events-auto transition-all disabled:opacity-30"
                      onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
                      disabled={currentSlide === 0}
                    >
                      <ChevronRight className="w-6 h-6 rotate-180" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-12 h-12 rounded-full bg-black/40 border-white/20 backdrop-blur-md pointer-events-auto transition-all disabled:opacity-30"
                      onClick={() => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1))}
                      disabled={currentSlide === slides.length - 1}
                    >
                      <ChevronRight className="w-6 h-6" />
                    </Button>
                  </div>

                  {/* Slide counter badge */}
                  <div className="absolute bottom-4 left-4 glass px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-violet-300 border-violet-500/20 backdrop-blur-md pointer-events-none">
                    {slides[currentSlide]?.type} · {currentSlide + 1}/{slides.length}
                  </div>
                </div>

                {showNotes && slides[currentSlide]?.speakerNotes && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative mt-8 group"
                  >
                    {/* Premium Ambient Glow behind the script */}
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-600/20 to-indigo-600/20 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
                    
                    <div className="relative glass rounded-2xl p-8 border border-white/10 shadow-2xl overflow-hidden">
                      {/* Decorative elements */}
                      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Quote className="w-24 h-24 rotate-12" />
                      </div>

                      <div className="flex items-center gap-4 mb-6 relative">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600/20 to-indigo-600/20 flex items-center justify-center border border-violet-500/30 shadow-inner">
                          <FileText className="w-6 h-6 text-violet-400" />
                        </div>
                        <div>
                          <h4 className="font-black text-xs uppercase tracking-[0.3em] text-violet-400 mb-1">Speaker Script</h4>
                          <div className="flex items-center gap-2">
                             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                             <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest leading-none">AI Generated Insights</span>
                          </div>
                        </div>
                      </div>

                      <div className="relative">
                        <Quote className="absolute -top-2 -left-2 w-8 h-8 text-violet-500/10" />
                        <Textarea
                          value={slides[currentSlide].speakerNotes || ''}
                          onChange={(e) => {
                            const newSlides = [...slides];
                            newSlides[currentSlide] = {
                              ...newSlides[currentSlide],
                              speakerNotes: e.target.value
                            };
                            setSlides(newSlides);
                          }}
                          placeholder="Write your speaker script here..."
                          className="w-full min-h-[120px] bg-transparent border-none text-xl sm:text-2xl leading-relaxed text-white/90 font-medium italic tracking-tight pl-6 border-l-4 border-violet-500/50 py-2 focus-visible:ring-0 focus-visible:ring-offset-0 resize-none hover:bg-white/5 transition-colors"
                        />
                      </div>

                      {/* Feedback/Edit nudge */}
                      <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between">
                         <div className="flex -space-x-2">
                            {[1,2,3].map(i => (
                              <div key={i} className="w-6 h-6 rounded-full border-2 border-black bg-white/5 flex items-center justify-center overflow-hidden">
                                <User className="w-3 h-3 text-white/20" />
                              </div>
                            ))}
                         </div>
                         <div className="flex items-center gap-2">
                           <Button 
                             variant="ghost" 
                             size="sm" 
                             onClick={() => {
                               navigator.clipboard.writeText(slides[currentSlide].speakerNotes || '');
                               toast.success('Script copied to clipboard!');
                             }}
                             className="h-8 text-[10px] font-bold uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                           >
                             <Copy className="w-3.5 h-3.5 mr-2" /> Copy Script
                           </Button>
                           <Button 
                             variant="ghost" 
                             size="sm" 
                             onClick={handleRefineScript}
                             disabled={isGenerating}
                             className="h-8 text-[10px] font-bold uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                           >
                             Refine Script <Sparkles className="w-3 h-3 ml-2 text-violet-400" />
                           </Button>
                         </div>
                      </div>
                    </div>
                  </motion.div>
                )}
             </div>
          </div>

          {/* Sidebar / Thumbnails */}
          <div className="w-64 border-l border-white/5 bg-black/20 flex flex-col p-4 overflow-y-auto">
             <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Slides</span>
                <span className="text-[10px] text-muted-foreground/60">{slides.length} slides</span>
             </div>
             <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={slides.map(s => s.id)} strategy={verticalListSortingStrategy}>
                   <div className="flex flex-col gap-3">
                      {slides.map((slide, index) => (
                        <SortableThumbnail
                          key={slide.id}
                          slide={slide}
                          index={index}
                          isActive={currentSlide === index}
                          onClick={() => setCurrentSlide(index)}
                        />
                      ))}
                   </div>
                </SortableContext>
             </DndContext>
          </div>
        </div>
        {/* Footer / Mobile Nav */}
      <MobileNav view={view} setView={setView} />
      
      <ShareModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} url={shareUrl} />
      <Toaster />
    </div>
    );
  }

  if (view === 'pricing') {
    return (
      <Suspense fallback={<LazyFallback />}>
        <Pricing onBack={() => setView('landing')} onSignUp={() => setIsSignInOpen(true)} />
        <MobileNav view={view} setView={setView} />
        <Toaster />
      </Suspense>
    );
  }


  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <InteractiveDots />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">SlideAI</span>
            </div>

            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</a>
              <a href="#templates" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Templates</a>
              <a href="#testimonials" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Testimonials</a>
              <a href="#about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">About</a>
              {user && (
                <button 
                  onClick={() => setView('dashboard')} 
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Dashboard
                </button>
              )}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full border border-violet-500/30 overflow-hidden">
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-500/20 to-purple-600/20 text-violet-300 font-bold">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 glass bg-black/90 border-white/10 backdrop-blur-xl">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none text-white">{user.name}</p>
                        <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem 
                      className="focus:bg-white/5 cursor-pointer text-white"
                      onClick={() => setView('profile')}
                    >
                      <User className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="focus:bg-white/5 cursor-pointer text-white"
                      onClick={() => setView('dashboard')}
                    >
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      <span>Dashboard</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem 
                      className="text-red-400 focus:bg-red-500/10 focus:text-red-300 cursor-pointer"
                      onClick={handleSignOut}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Button variant="ghost" size="sm" onClick={() => setIsSignInOpen(true)}>Sign In</Button>
                  <Button 
                    size="sm" 
                    onClick={handleCreatePrompt}
                    className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700"
                  >
                    Get Started
                  </Button>
                </>
              )}
            </div>

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 bg-card">
                <div className="flex flex-col gap-4 mt-8">
                  <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-lg text-muted-foreground hover:text-foreground transition-colors">Features</a>
                  <a href="#templates" onClick={() => setMobileMenuOpen(false)} className="text-lg text-muted-foreground hover:text-foreground transition-colors">Templates</a>
                  <a href="#testimonials" onClick={() => setMobileMenuOpen(false)} className="text-lg text-muted-foreground hover:text-foreground transition-colors">Testimonials</a>
                  <a href="#about" onClick={() => setMobileMenuOpen(false)} className="text-lg text-muted-foreground hover:text-foreground transition-colors">About</a>
                  <Separator className="my-4" />
                  {user ? (
                    <>
                      <div className="flex flex-col gap-2 mb-4">
                        <Button 
                          variant="ghost" 
                          className="justify-start text-white hover:bg-white/5" 
                          onClick={() => { setMobileMenuOpen(false); setView('dashboard'); }}
                        >
                          <LayoutDashboard className="mr-2 h-4 w-4 text-violet-400" />
                          Dashboard
                        </Button>
                        <Button 
                          variant="ghost" 
                          className="justify-start text-white hover:bg-white/5" 
                          onClick={() => { setMobileMenuOpen(false); setView('profile'); }}
                        >
                          <User className="mr-2 h-4 w-4 text-violet-400" />
                          Profile
                        </Button>
                      </div>
                      <Button variant="outline" className="w-full text-red-400 border-red-500/20 hover:bg-red-500/10 hover:text-red-300" onClick={() => { setMobileMenuOpen(false); handleSignOut(); }}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Sign Out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" className="w-full" onClick={() => { setMobileMenuOpen(false); setIsSignInOpen(true); }}>Sign In</Button>
                      <Button 
                        className="w-full bg-gradient-to-r from-violet-500 to-purple-600"
                        onClick={() => { setMobileMenuOpen(false); handleCreatePrompt(); }}
                      >
                        Get Started
                      </Button>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none flex items-center justify-center">
          {/* Spinning Halo Ring */}
          <div className="hero-halo" />

          {/* Morphing Gradient Blobs */}
          <motion.div style={{ y: heroBackgroundY }} className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-violet-500/20 animate-morph-blob blur-[100px] animate-pulse-slow z-0" />
          <motion.div style={{ y: heroBackground2Y, animationDelay: '4s' }} className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-purple-500/20 animate-morph-blob blur-[100px] z-0" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-violet-500/10 to-transparent rounded-full z-0" />

          {/* Sparkle Particles */}
          {[
            { top: '15%', left: '20%', size: 'w-1.5 h-1.5', dur: '2.5s', delay: '0s' },
            { top: '25%', right: '25%', size: 'w-2 h-2', dur: '3.5s', delay: '0.8s' },
            { top: '60%', left: '12%', size: 'w-1 h-1', dur: '4s', delay: '1.5s' },
            { top: '70%', right: '18%', size: 'w-1.5 h-1.5', dur: '3s', delay: '2.2s' },
            { top: '40%', left: '80%', size: 'w-2 h-2', dur: '2.8s', delay: '0.5s' },
            { top: '10%', left: '60%', size: 'w-1 h-1', dur: '3.2s', delay: '1.2s' },
            { top: '80%', left: '45%', size: 'w-1.5 h-1.5', dur: '4.5s', delay: '1.8s' },
            { top: '50%', right: '8%', size: 'w-1 h-1', dur: '2.6s', delay: '2.8s' },
          ].map((p, i) => (
            <div
              key={`sparkle-${i}`}
              className={`absolute ${p.size} rounded-full bg-violet-400 animate-sparkle z-0`}
              style={{
                top: p.top,
                left: p.left,
                right: p.right,
                '--sparkle-duration': p.dur,
                '--sparkle-delay': p.delay,
              } as React.CSSProperties}
            />
          ))}

          {/* Massive Background Logo */}
          <motion.div
            style={{
              y: heroLogoY,
              rotate: heroLogoRotate,
              opacity: heroLogoOpacity
            }}
            className="absolute z-0 flex items-center justify-center text-violet-500"
          >
            <Sparkles className="w-[400px] h-[400px] sm:w-[500px] sm:h-[500px] drop-shadow-[0_0_80px_rgba(139,92,246,0.6)]" />
          </motion.div>

          {/* Floating 3D Slide Card 1 — top-right */}
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.8 }}
            animate={{ opacity: 0.7, y: 0, scale: 1.1 }}
            transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }}
            style={{ y: float1Y, '--float-rotate': '-15deg' } as any}
            className="absolute top-20 right-[10%] xl:right-[15%] w-72 h-48 glass rounded-2xl border border-white/20 shadow-[0_30px_60px_-15px_rgba(139,92,246,0.5)] flex flex-col p-6 z-0 backdrop-blur-md animate-hero-float"
          >
            <div className="w-12 h-12 rounded-lg bg-violet-500/30 mb-4 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-violet-300" />
            </div>
            <div className="w-2/3 h-4 bg-white/20 rounded mb-3"></div>
            <div className="w-full h-2 bg-white/10 rounded mb-2"></div>
            <div className="w-4/5 h-2 bg-white/10 rounded"></div>
          </motion.div>

          {/* Floating 3D Slide Card 2 — bottom-left */}
          <motion.div
            initial={{ opacity: 0, y: -60, scale: 0.8 }}
            animate={{ opacity: 0.6, y: 0, scale: 0.9 }}
            transition={{ duration: 1.2, delay: 0.6, ease: 'easeOut' }}
            style={{ y: float2Y, '--float-rotate': '25deg' } as any}
            className="absolute bottom-10 left-[5%] xl:left-[10%] w-56 h-72 glass rounded-2xl border border-violet-500/30 shadow-[0_30px_60px_-15px_rgba(139,92,246,0.3)] flex flex-col p-6 z-0 backdrop-blur-md animate-hero-float-alt"
          >
            <div className="w-full h-32 rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-600/20 mb-4 flex items-center justify-center">
              <BarChart3 className="w-10 h-10 text-violet-400/50" />
            </div>
            <div className="w-full h-2 bg-white/10 rounded mb-2"></div>
            <div className="w-3/4 h-2 bg-white/10 rounded"></div>
            <div className="w-full h-2 bg-white/10 rounded mt-auto"></div>
          </motion.div>

          {/* Orbital Decorative Circle — mid-left */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 0.5, scale: 1 }}
            transition={{ duration: 1, delay: 0.9 }}
            style={{ y: float3Y, '--orbit-radius': '20px', '--orbit-duration': '18s' } as any}
            className="absolute top-60 left-[15%] xl:left-[20%] w-32 h-32 glass rounded-full border border-purple-500/30 shadow-[0_0_40px_rgba(168,85,247,0.3)] flex items-center justify-center z-0 backdrop-blur-md animate-orbit"
          >
            <Layout className="w-12 h-12 text-purple-400/50" />
          </motion.div>

          {/* Extra floating accent dot — small */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ duration: 1.5, delay: 1.2 }}
            className="absolute top-[35%] right-[5%] w-16 h-16 rounded-full bg-gradient-to-br from-violet-500/40 to-fuchsia-500/30 blur-sm animate-hero-float z-0"
            style={{ '--float-rotate': '0deg', animationDelay: '2s' } as any}
          />
        </div>

        <motion.div style={{ y: heroContentY }} className="relative max-w-7xl mx-auto z-10">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm bg-violet-500/10 text-violet-300 border-violet-500/20">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              AI-Powered Presentation Generator
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-balance">
              Create Stunning Presentations
              <span className="block gradient-text mt-2">in Minutes, Not Hours</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Transform your ideas into professional, visually captivating presentations with the power of AI.
              Perfect for students, educators, and professionals.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Button 
                size="lg" 
                onClick={() => {
                  if (user) {
                    setView('dashboard');
                  } else {
                    setIsSignInOpen(true);
                  }
                }}
                className="h-14 px-10 text-lg font-bold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-[0_0_30px_rgba(139,92,246,0.3)] hover:shadow-[0_0_50px_rgba(139,92,246,0.5)] transition-all hover:scale-[1.05] active:scale-[0.95] rounded-2xl"
              >
                {user ? (
                  <>
                    Open Dashboard
                    <LayoutDashboard className="w-5 h-5 ml-2" />
                  </>
                ) : (
                  <>
                    Get Started
                    <Sparkles className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Generator Interface */}
          <Card id="generator-section" className="max-w-4xl mx-auto glass glow border-white/10">
            <CardContent className="p-6 sm:p-8">
              {view === 'landing' ? (
                <div className="space-y-6">
                  {/* Topic Input */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Presentation Topic</label>
                    <div className="relative">
                      <Type className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        placeholder="e.g., The Future of Artificial Intelligence in Education"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="pl-10 h-12 bg-white/5 border-white/10 focus:border-violet-500/50"
                      />
                    </div>
                  </div>

                  {/* Description Input */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Additional Details (Optional)</label>
                    <Textarea
                      placeholder="Add specific points, key concepts, or requirements for your presentation..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="min-h-[100px] bg-white/5 border-white/10 focus:border-violet-500/50 resize-none"
                    />
                  </div>

                  {/* Template Selection */}
                  <div>
                    <label className="block text-sm font-medium mb-4">Choose a Luxurious Template</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {templates.map((template, index) => {
                        const tClass = `t${index + 1}`;
                        return (
                          <div
                            key={template.id}
                            onClick={() => setSelectedTemplate(template.id)}
                            className={`theme-card ${tClass} ${selectedTemplate === template.id ? 'selected' : ''}`}
                          >
                            {/* Theme Specific Decorative Elements */}
                            {template.id === 'aurora' && <div className="aurora-bg" />}
                            {template.id === 'royale' && <div className="gold-line" />}
                            {template.id === 'editorial' && (
                              <div className="ed-left">
                                <div className="rotate-270 text-[10px] whitespace-nowrap opacity-20 font-serif">SLIDE AI EDITORIAL v1.0</div>
                              </div>
                            )}
                            {template.id === 'paper' && <div className="stack-paper" />}
                            
                            {/* Theme UI Overlay */}
                            <div className={
                              template.id === 'aurora' ? 'glass-ui' :
                              template.id === 'royale' ? 'obsidian-card' :
                              template.id === 'editorial' ? 'ed-content' :
                              template.id === 'ocean' ? 'ocean-ui' :
                              template.id === 'holo' ? 'holo-ui' :
                              template.id === 'cinema' ? 'cinema-ui' :
                              template.id === 'arctic' ? 'arctic-ui' :
                              template.id === 'dusk' ? 'dusk-ui' : 'glass-ui'
                            }>
                              <div className="theme-badge">PREMIUM TEMPLATE</div>
                              <div className="theme-title" style={{ fontFamily: template.font }}>{template.name}</div>
                              <div className="theme-desc">{template.description}</div>
                              
                              <div className="preview-box">
                                <div style={{ height: '4px', width: '30%', backgroundColor: template.id === 'royale' ? '#d4a843' : template.id === 'editorial' ? '#1a1a1a' : template.id === 'arctic' ? '#0055cc' : '#7b2ff7', marginBottom: '8px' }}></div>
                                <div style={{ height: '2px', width: '100%', backgroundColor: 'rgba(255,255,255,0.05)', marginBottom: '4px' }}></div>
                                <div style={{ height: '2px', width: '80%', backgroundColor: 'rgba(255,255,255,0.02)' }}></div>
                              </div>
                            </div>

                            {selectedTemplate === template.id && (
                              <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-violet-500 flex items-center justify-center z-30 shadow-lg">
                                <Check className="w-4 h-4 text-white" />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Generate Button */}
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 transition-all duration-300"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Generating Presentation...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-5 h-5 mr-2" />
                        Generate Presentation
                      </>
                    )}
                  </Button>

                  {/* Progress */}
                  {isGenerating && (
                    <div className="space-y-2">
                      <Progress value={generationProgress} className="h-2" />
                      <p className="text-center text-sm text-muted-foreground">
                        {generationProgress < 30 && 'Analyzing topic and researching content...'}
                        {generationProgress >= 30 && generationProgress < 60 && 'Generating slide structure and content...'}
                        {generationProgress >= 60 && generationProgress < 90 && 'Applying design and formatting...'}
                        {generationProgress >= 90 && 'Finalizing presentation...'}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Preview Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold">{topic}</h3>
                      <p className="text-sm text-muted-foreground">{slides.length} slides generated</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={resetGenerator}>
                        <RotateCcw className="w-4 h-4 mr-1.5" />
                        New
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setView('editor')}>
                        <Pencil className="w-4 h-4 mr-1.5" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setShowNotes(!showNotes)} className={showNotes ? "bg-violet-500/20 text-violet-400 border-violet-500/50" : ""}>
                        <FileText className="w-4 h-4 mr-1.5" />
                        Notes
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleShare()}>
                        <Share2 className="w-4 h-4 mr-1.5" />
                        Share
                      </Button>
                      <Button size="sm" onClick={handleDownload} className="bg-gradient-to-r from-violet-500 to-purple-600">
                        <Download className="w-4 h-4 mr-1.5" />
                        PPTX
                      </Button>
                    </div>
                  </div>

                  {/* Slide Preview */}
                  <div id="slide-preview-container" className="relative aspect-video bg-card rounded-xl overflow-hidden border border-white/10 group/preview">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={slides[currentSlide]?.id || 'empty'}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="w-full h-full"
                      >
                        {slides.length > 0 && renderSlideContent(slides[currentSlide])}
                      </motion.div>
                    </AnimatePresence>

                    {/* Slide Navigation Overlay (visible on hover) */}
                    <div className="absolute inset-0 flex items-center justify-between px-4 opacity-0 group-hover/preview:opacity-100 transition-opacity pointer-events-none">
                      <Button
                        variant="outline"
                        size="icon"
                        className="w-12 h-12 rounded-full bg-black/40 border-white/20 backdrop-blur-md pointer-events-auto hover:scale-110 transition-transform disabled:opacity-30"
                        onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
                        disabled={currentSlide === 0}
                      >
                        <ChevronRight className="w-6 h-6 rotate-180" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="w-12 h-12 rounded-full bg-black/40 border-white/20 backdrop-blur-md pointer-events-auto hover:scale-110 transition-transform disabled:opacity-30"
                        onClick={() => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1))}
                        disabled={currentSlide === slides.length - 1}
                      >
                        <ChevronRight className="w-6 h-6" />
                      </Button>
                    </div>

                    {/* Bottom Status Bar */}
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                       <div className="glass px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-violet-300 border-violet-500/20 backdrop-blur-md">
                         {slides[currentSlide]?.type} slide
                       </div>
                       
                       <div className="flex items-center gap-2 pointer-events-auto">
                        <div className="glass px-3 py-1 rounded-full text-xs text-muted-foreground border-white/10 backdrop-blur-md">
                          {currentSlide + 1} / {slides.length}
                        </div>
                        <Button
                          variant="outline"
                          size="icon"
                          className="w-8 h-8 rounded-full bg-black/40 border-white/20 backdrop-blur-md hover:scale-110 transition-transform active:scale-95"
                          onClick={() => setIsPlaying(!isPlaying)}
                        >
                          {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                        </Button>
                       </div>
                    </div>
                  </div>

                  {/* Speaker Notes */}
                  {showNotes && slides[currentSlide]?.speakerNotes && (
                    <div className="glass rounded-xl p-6 border border-white/10 mt-4 animate-in fade-in slide-in-from-top-4">
                      <div className="flex items-center gap-2 mb-3">
                        <FileText className="w-5 h-5 text-violet-400" />
                        <h4 className="font-semibold text-lg">Auto-Generated Speaker Script</h4>
                      </div>
                      <p className="text-muted-foreground leading-relaxed italic border-l-2 border-violet-500/50 pl-4 py-1">
                        "{slides[currentSlide].speakerNotes}"
                      </p>
                    </div>
                  )}

                  {/* Slide Thumbnails with Drag & Drop */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Slides</span>
                      <span className="text-[10px] text-muted-foreground/60">Drag to reorder</span>
                    </div>
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleDragEnd}
                    >
                      <SortableContext
                        items={slides.map(s => s.id)}
                        strategy={horizontalListSortingStrategy}
                      >
                        <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                          {slides.map((slide, index) => (
                            <SortableThumbnail
                              key={slide.id}
                              slide={slide}
                              index={index}
                              isActive={currentSlide === index}
                              onClick={() => setCurrentSlide(index)}
                            />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {savedPresentations.length > 0 && (
            <div className="mt-12">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <LayoutDashboard className="w-6 h-6 text-violet-400" />
                  <h3 className="text-2xl font-bold">Your Dashboard</h3>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedPresentations.map((pres) => (
                  <Card
                    key={pres.id}
                    className="glass border-white/10 hover:border-violet-500/50 transition-all cursor-pointer group"
                    onClick={() => loadPresentation(pres)}
                  >
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <h4 className="text-lg font-bold line-clamp-2 pr-4">{pres.topic}</h4>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-red-400 hover:bg-red-400/10 opacity-0 group-hover:opacity-100 transition-opacity -mt-2 -mr-2"
                          onClick={(e) => deleteSavedPresentation(pres.id, e)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4" />
                          {pres.date}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Layout className="w-4 h-4" />
                          {pres.slideCount} slides
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </section>

      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="absolute top-1/2 left-0 w-64 h-64 bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-1/4 right-0 w-64 h-64 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm bg-violet-500/10 text-violet-300 border-violet-500/20">
              <Zap className="w-3.5 h-3.5 mr-1.5" />
              Powerful Features
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything You Need</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Create professional presentations with our comprehensive suite of AI-powered tools
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: <Wand2 className="w-6 h-6" />,
                title: 'AI Content Generation',
                description: 'Automatically generate well-researched, structured content tailored to your topic and audience.'
              },
              {
                icon: <Palette className="w-6 h-6" />,
                title: 'Beautiful Templates',
                description: 'Choose from dozens of professionally designed templates for any occasion or subject.'
              },
              {
                icon: <Clock className="w-6 h-6" />,
                title: 'Save Hours of Work',
                description: 'What used to take days now takes minutes. Focus on delivering, not designing.'
              },
              {
                icon: <Layout className="w-6 h-6" />,
                title: 'Smart Layouts',
                description: 'AI automatically selects the best layout for each slide based on content type.'
              },
              {
                icon: <BarChart3 className="w-6 h-6" />,
                title: 'Data Visualizations',
                description: 'Transform boring data into stunning charts and graphs automatically.'
              },
              {
                icon: <Download className="w-6 h-6" />,
                title: 'Easy Export',
                description: 'Download in multiple formats including PPTX and Google Slides.'
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="card-3d-tilt"
              >
                <Card className="glass border-white/10 hover:border-violet-500/30 transition-all duration-300 group h-full">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-600/20 flex items-center justify-center mb-4 group-hover:from-violet-500/30 group-hover:to-purple-600/30 transition-all group-hover:scale-110 group-hover:-rotate-3">
                      <div className="text-violet-400">{feature.icon}</div>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works — Animated 3-Step Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm bg-violet-500/10 text-violet-300 border-violet-500/20">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              Simple Process
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Three simple steps to create a stunning presentation
            </p>
          </motion.div>

          <div className="relative">
            {/* Vertical connector line (desktop) */}
            <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-violet-500/40 via-purple-500/20 to-transparent -translate-x-1/2 z-0" />

            {[
              {
                step: '01',
                title: 'Enter Your Topic',
                desc: 'Type your presentation topic and any key points. Our AI understands context, structure, and audience.',
                icon: <Type className="w-7 h-7" />,
              },
              {
                step: '02',
                title: 'AI Creates Your Slides',
                desc: 'Watch as AI generates beautiful slides with smart layouts, relevant visuals, and structured content.',
                icon: <Wand2 className="w-7 h-7" />,
              },
              {
                step: '03',
                title: 'Download & Present',
                desc: 'Export your polished presentation as PPTX. Edit, share, or present immediately.',
                icon: <Download className="w-7 h-7" />,
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -60 : 60 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: i * 0.2 }}
                className={`relative flex items-center gap-8 mb-12 last:mb-0 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} flex-col md:text-left text-center`}
              >
                {/* Step number circle */}
                <div className="relative z-10 flex-shrink-0">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-[0_0_40px_rgba(139,92,246,0.4)] ring-4 ring-violet-500/10">
                    <span className="text-2xl font-black text-white">{item.step}</span>
                  </div>
                </div>
                {/* Content */}
                <div className={`flex-1 glass rounded-2xl p-6 border border-white/10 hover:border-violet-500/20 transition-all max-w-md ${i % 2 === 0 ? 'md:mr-auto' : 'md:ml-auto'}`}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400">
                      {item.icon}
                    </div>
                    <h3 className="text-xl font-bold">{item.title}</h3>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Templates Showcase */}
      <section id="templates" className="py-20 px-4 sm:px-6 lg:px-8 bg-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-violet-500/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm bg-violet-500/10 text-violet-300 border-violet-500/20">
              <Layout className="w-3.5 h-3.5 mr-1.5" />
              Professional Templates
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Designed for Every Occasion</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From academic presentations to business pitches, find the perfect template for your needs
            </p>
          </motion.div>

          <Tabs defaultValue="modern" className="w-full">
            <TabsList className="w-full max-w-2xl mx-auto mb-8 flex flex-wrap justify-center gap-2 bg-white/5 p-2">
              {templates.map((template) => (
                <TabsTrigger
                  key={template.id}
                  value={template.id}
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-purple-600"
                >
                  {template.name}
                </TabsTrigger>
              ))}
            </TabsList>
            {templates.map((template) => (
              <TabsContent key={template.id} value={template.id}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                  <div className={`aspect-video rounded-2xl ${template.preview} border border-white/10 flex items-center justify-center`}>
                    <div className="text-center">
                      <div className={`w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${template.color} flex items-center justify-center mb-4`}>
                        {template.icon}
                      </div>
                      <p className="text-xl font-semibold">{template.name}</p>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-2xl font-bold mb-2">{template.name}</h3>
                      <p className="text-muted-foreground">{template.description}</p>
                    </div>
                    <ul className="space-y-3">
                      {[
                        'Professionally designed layouts',
                        'Consistent color scheme and typography',
                        'Optimized for readability and impact',
                        'Fully customizable elements'
                      ].map((item, i) => (
                        <li key={i} className="flex items-center gap-3">
                          <Check className="w-5 h-5 text-violet-400" />
                          <span className="text-muted-foreground">{item}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      onClick={() => {
                        setSelectedTemplate(template.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="bg-gradient-to-r from-violet-500 to-purple-600"
                    >
                      Use This Template
                      <ChevronRight className="w-4 h-4 ml-1.5" />
                    </Button>
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { value: '50K+', label: 'Presentations Created' },
              { value: '10M+', label: 'Slides Generated' },
              { value: '4.9', label: 'Average Rating' },
              { value: '2min', label: 'Average Creation Time' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <p className="text-4xl sm:text-5xl font-bold gradient-text mb-2">{stat.value}</p>
                <p className="text-muted-foreground">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 px-4 sm:px-6 lg:px-8 bg-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm bg-violet-500/10 text-violet-300 border-violet-500/20">
              <Quote className="w-3.5 h-3.5 mr-1.5" />
              Student Success Stories
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Loved by Students Worldwide</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              See how SlideAI is helping students create better presentations in less time
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.id} className="glass border-white/10">
                <CardContent className="p-6">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6">"{testimonial.content}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-sm font-semibold">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm bg-violet-500/10 text-violet-300 border-violet-500/20">
              <Info className="w-3.5 h-3.5 mr-1.5" />
              About Us
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Our Mission at SlideAI</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We started SlideAI with a simple goal: to democratize great design and effective communication for everyone.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <h3 className="text-2xl font-bold">Why We Built SlideAI</h3>
              <p className="text-muted-foreground leading-relaxed">
                Presentations are powerful tools for sharing ideas, but creating them takes time away from what really matters—the content itself. We found that students and professionals were spending hours adjusting layouts and searching for stock photos instead of refining their message.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                By leveraging advanced AI models, SlideAI automates the tedious parts of presentation creation. It structures your narrative, designs your slides, and generates relevant visuals instantly.
              </p>
              <div className="flex gap-4 pt-4">
                <div className="glass p-4 rounded-xl border border-white/10 text-center flex-1 transition-transform hover:scale-105">
                  <p className="text-3xl font-bold gradient-text">100%</p>
                  <p className="text-sm text-muted-foreground mt-1">Automated Design</p>
                </div>
                <div className="glass p-4 rounded-xl border border-white/10 text-center flex-1 transition-transform hover:scale-105">
                  <p className="text-3xl font-bold gradient-text">24/7</p>
                  <p className="text-sm text-muted-foreground mt-1">AI Availability</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative aspect-square md:aspect-[4/3] rounded-2xl overflow-hidden glass border border-white/10 p-2 group"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-violet-500/20 to-purple-600/20 z-10 mix-blend-color opacity-50 group-hover:opacity-0 transition-opacity duration-500" />
              <img
                src="/Gemini_Generated_Image_rrwnehrrwnehrrwn.png"
                alt="SlideAI Tech"
                className="w-full h-full object-cover rounded-xl transition-transform duration-700 group-hover:scale-105"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Card className="glass glow-strong border-white/10 overflow-hidden relative">
            <div className={`absolute inset-0 bg-gradient-to-br from-violet-500/10 to-purple-600/10`} />
            <CardContent className="relative p-8 sm:p-12 text-center">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Transform Your Presentations?</h2>
              <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
                Join thousands of students who are saving time and creating better presentations with SlideAI
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button
                  size="lg"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-lg px-8"
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  Start Creating Free
                </Button>
                <Button variant="outline" size="lg" className="text-lg px-8" onClick={() => setView('pricing')}>
                  View Pricing
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-4">No credit card required. Free plan available.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-white/10 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 mb-8 text-center">
            <div className="flex flex-col items-center justify-center">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">SlideAI</span>
              </div>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                AI-powered presentation generator for students and professionals.
              </p>
            </div>
          </div>
          <Separator className="mb-8" />
          <div className="flex flex-col items-center justify-center gap-4">
            <p className="text-sm text-muted-foreground">
              © 2026 SlideAI. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                <span className="sr-only">Twitter</span>
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" /></svg>
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                <span className="sr-only">GitHub</span>
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" /></svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
      {autoSaveIndicator}
      {isShareModalOpen && (
        <ShareModal 
          isOpen={isShareModalOpen} 
          onClose={() => setIsShareModalOpen(false)} 
          url={shareUrl} 
        />
      )}
      <Toaster />
    </div>
  );
}

// Fixed ShareModal outside of App
function ShareModal({ isOpen, onClose, url }: { isOpen: boolean; onClose: () => void; url: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Link copied!');
  };

  const shareLinks = [
    { 
      icon: <Twitter className="w-5 h-5" />, 
      label: 'Twitter', 
      color: 'bg-[#1DA1F2]', 
      href: `https://twitter.com/intent/tweet?text=Check out my presentation on SlideAI!&url=${encodeURIComponent(url)}` 
    },
    { 
      icon: <Linkedin className="w-5 h-5" />, 
      label: 'LinkedIn', 
      color: 'bg-[#0077B5]', 
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` 
    },
    { 
      icon: <MessageCircle className="w-5 h-5" />, 
      label: 'WhatsApp', 
      color: 'bg-[#25D366]', 
      href: `https://wa.me/?text=${encodeURIComponent('Check out my SlideAI presentation: ' + url)}` 
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg glass bg-[#0a0a0a]/95 border border-white/10 rounded-[2.5rem] p-8 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-600/20 flex items-center justify-center border border-violet-500/30">
                  <Share2 className="w-6 h-6 text-violet-400" />
                </div>
                <h3 className="text-2xl font-bold text-white">Share Presentation</h3>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-white/10 text-white/60">
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="space-y-8">
              {/* Link Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between ml-1">
                  <p className="text-sm font-bold text-white/60">Presentation Share Link</p>
                  <span className="text-[10px] items-center gap-1 flex text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 uppercase font-bold tracking-widest">
                    <Check className="w-3 h-3" /> Ready to share
                  </span>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-sm text-white/50 font-mono truncate shadow-inner">
                    {url}
                  </div>
                  <Button 
                    onClick={handleCopy}
                    className={`h-14 rounded-2xl px-6 font-bold transition-all shadow-lg ${copied ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-violet-600 hover:bg-violet-500 shadow-violet-500/20'}`}
                  >
                    {copied ? (
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4" />
                        <span>Copied</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                         <Copy className="w-4 h-4" />
                         <span>Copy</span>
                      </div>
                    )}
                  </Button>
                </div>
              </div>

              {/* Social Share grid */}
              <div className="grid grid-cols-3 gap-4">
                {shareLinks.map((share) => (
                  <a 
                    key={share.label} 
                    href={share.href} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-2 group"
                  >
                    <div className={`w-14 h-14 rounded-2xl ${share.color} flex items-center justify-center transition-all group-hover:scale-110 group-hover:rotate-3 shadow-lg shadow-black/20 text-white`}>
                      {share.icon}
                    </div>
                    <span className="text-xs font-bold text-white/40 uppercase tracking-widest group-hover:text-white transition-colors">{share.label}</span>
                  </a>
                ))}
              </div>

              {/* QR Code section */}
              <div className="glass border border-white/5 rounded-3xl p-6 flex items-center gap-6 bg-white/5">
                <div className="w-20 h-20 bg-white rounded-2xl p-2 flex items-center justify-center shrink-0">
                  <QrCode className="w-full h-full text-black" />
                </div>
                <div>
                  <h4 className="font-bold mb-1 text-white">Download QR Code</h4>
                  <p className="text-xs text-white/40 leading-relaxed">Recipients can instantly view your presentation on their mobile devices.</p>
                </div>
              </div>
            </div>
            
            <p className="text-center text-[10px] uppercase font-bold tracking-[0.2em] text-white/20 mt-8">
              Share your creativity with the world
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default App;

```

--- FILE: src\components\AIImage.tsx ---
```tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef } from 'react';
import { Image as ImageIcon, Loader2, RefreshCw } from 'lucide-react';

interface AIImageProps {
    prompt: string;
    stockKeywords?: string;
    onImageGenerated?: (base64: string) => void;
    className?: string;
}

// Curated high-quality Unsplash images by category for beautiful fallbacks
const CURATED_FALLBACKS: Record<string, string[]> = {
    technology: [
        'photo-1518770660439-4636190af475',
        'photo-1488590528505-98d2b595844a',
        'photo-1550751827-4bd374c3f58b',
        'photo-1526374965328-7f61d4dc18c5',
    ],
    business: [
        'photo-1486406146926-c627a92ad1ab',
        'photo-1507679799987-c7377f5da5b2',
        'photo-1504384308090-c894fdcc538d',
    ],
    science: [
        'photo-1451187580459-43490279c0fa',
        'photo-1507413245164-6160d8298b31',
        'photo-1532187863486-abf9dbad1b69',
    ],
    abstract: [
        'photo-1557683316-973673baf926',
        'photo-1579546929518-9e396f3cc809',
        'photo-1550684376-efcbd6e3f031',
    ],
    robot: [
        'photo-1485827404703-89b55fcc595e',
        'photo-1677442136019-21780ecad995',
    ],
    default: [
        'photo-1518770660439-4636190af475',
        'photo-1451187580459-43490279c0fa',
        'photo-1557683316-973673baf926',
    ]
};

function getCuratedFallbackUrl(prompt: string): string {
    const lowerPrompt = prompt.toLowerCase();
    let category = 'default';
    
    if (lowerPrompt.includes('robot') || lowerPrompt.includes('humanoid') || lowerPrompt.includes('android')) category = 'robot';
    else if (lowerPrompt.includes('tech') || lowerPrompt.includes('code') || lowerPrompt.includes('digital') || lowerPrompt.includes('cyber') || lowerPrompt.includes('network')) category = 'technology';
    else if (lowerPrompt.includes('business') || lowerPrompt.includes('corporate') || lowerPrompt.includes('office') || lowerPrompt.includes('meeting')) category = 'business';
    else if (lowerPrompt.includes('science') || lowerPrompt.includes('lab') || lowerPrompt.includes('molecule') || lowerPrompt.includes('space')) category = 'science';
    else if (lowerPrompt.includes('abstract') || lowerPrompt.includes('gradient') || lowerPrompt.includes('neon')) category = 'abstract';
    
    const images = CURATED_FALLBACKS[category] || CURATED_FALLBACKS.default;
    const randomImage = images[Math.floor(Math.random() * images.length)];
    return `https://images.unsplash.com/${randomImage}?auto=format&fit=crop&q=80&w=1200&h=800`;
}

/**
 * GEMINI IMAGE GENERATION via direct REST API
 * Uses Imagen 3 via the generativelanguage.googleapis.com endpoint
 */
async function generateGeminiImage(prompt: string, stockKeywords?: string): Promise<string | null> {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_ACTUAL_GEMINI_API_KEY_HERE") {
        console.warn('Gemini API Key missing. Using curated Unsplash fallback.');
        return getCuratedFallbackUrl(stockKeywords || prompt);
    }

    // Try Imagen 3 first
    try {
        console.log('🎨 Trying Imagen 3...');
        const imagenResponse = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:predict?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    instances: [{ prompt: prompt }],
                    parameters: { sampleCount: 1 }
                })
            }
        );

        if (imagenResponse.ok) {
            const imagenData = await imagenResponse.json();
            const base64 = imagenData?.predictions?.[0]?.bytesBase64Encoded;
            if (base64) {
                console.log('✅ Imagen 3 generated successfully!');
                return `data:image/png;base64,${base64}`;
            }
        }

        // If Imagen 3 fails (e.g. region restriction), try Gemini 2.0 Flash
        console.warn('⚠️ Imagen 3 unavailable, trying Gemini 2.0 Flash...');
        const geminiResponse = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: `Generate an image: ${prompt}` }] }],
                    generationConfig: {
                        responseModalities: ["IMAGE", "TEXT"]
                    }
                })
            }
        );

        if (geminiResponse.ok) {
            const geminiData = await geminiResponse.json();
            const parts = geminiData?.candidates?.[0]?.content?.parts || [];
            for (const part of parts) {
                if (part.inlineData?.data) {
                    const mimeType = part.inlineData.mimeType || 'image/png';
                    console.log('✅ Gemini 2.0 Flash generated image successfully!');
                    return `data:${mimeType};base64,${part.inlineData.data}`;
                }
            }
        }

        throw new Error('Both Imagen 3 and Gemini 2.0 Flash failed');
    } catch (err) {
        console.error('❌ Gemini image generation failed:', err);
        return getCuratedFallbackUrl(stockKeywords || prompt);
    }
}

export function AIImage({ prompt, stockKeywords, onImageGenerated, className = '' }: AIImageProps) {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const loadedPromptRef = useRef<string | null>(null);
    const savedRef = useRef(false);

    const loadImage = async (forceNew = false) => {
        if (!prompt) {
            setError('No prompt provided');
            setLoading(false);
            return;
        }

        if (!forceNew && loadedPromptRef.current === prompt && imageUrl) return;

        setLoading(true);
        setError(null);
        savedRef.current = false;

        try {
            const url = await generateGeminiImage(prompt, stockKeywords);
            if (url) {
                loadedPromptRef.current = prompt;
                setImageUrl(url);
                // If it's a base64 image, mark as loaded immediately
                if (url.startsWith('data:')) {
                    setLoading(false);
                    if (onImageGenerated && !savedRef.current) {
                        savedRef.current = true;
                        onImageGenerated(url);
                    }
                }
            } else {
                setError('Could not generate image');
                setLoading(false);
            }
        } catch (err: any) {
            setError('API Error');
            setLoading(false);
        }
    };

    useEffect(() => {
        loadImage();
    }, [prompt]);

    const handleLoad = () => {
        setLoading(false);
        if (imageUrl && onImageGenerated && !savedRef.current) {
            savedRef.current = true;
            onImageGenerated(imageUrl);
        }
    };

    const regenerate = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        loadedPromptRef.current = null;
        loadImage(true);
    };

    if (error) {
        return (
            <div className={`flex flex-col items-center justify-center bg-zinc-900 rounded-md border border-white/10 ${className}`}>
                <ImageIcon className="w-12 h-12 text-white/20 mb-2" />
                <button
                    onClick={regenerate}
                    className="flex items-center gap-2 px-4 py-2 bg-violet-600 rounded-lg text-white text-sm font-bold hover:bg-violet-500 transition-all"
                >
                    <RefreshCw className="w-4 h-4" /> Retry AI
                </button>
            </div>
        );
    }

    return (
        <div className={`relative group ${className}`}>
            {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm rounded-md z-10">
                    <Loader2 className="w-10 h-10 animate-spin text-violet-500 mb-2" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-violet-200">
                        Generating with AI...
                    </span>
                </div>
            )}
            {imageUrl && (
                <img
                    src={imageUrl}
                    alt="AI Generated"
                    crossOrigin="anonymous"
                    onLoad={handleLoad}
                    className={`w-full h-full object-cover rounded-md shadow-2xl transition-opacity duration-700 ${loading ? 'opacity-0' : 'opacity-100'}`}
                />
            )}
            {!loading && (
                <button
                    onClick={regenerate}
                    className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-violet-600 rounded-full opacity-0 group-hover:opacity-100 transition-all text-white border border-white/10 z-30"
                >
                    <RefreshCw className="w-5 h-5" />
                </button>
            )}
        </div>
    );
}

```

--- FILE: src\components\ChartEditor.tsx ---
```tsx
import { useSlideStore } from '@/store/slideStore';

interface ChartEditorProps {
  slideId: number;
  data?: { label: string, value: number }[];
  gradientClass: string;
}

export function ChartEditor({ slideId, data = [], gradientClass }: ChartEditorProps) {
  const { updateChartData } = useSlideStore();
  const heights = data.map(d => d.value);
  const maxVal = Math.max(...heights, 100);

  const updateLabel = (index: number, label: string) => {
    const newData = [...data];
    newData[index].label = label;
    updateChartData(slideId, newData);
  };

  const updateValue = (index: number, value: number) => {
    const newData = [...data];
    newData[index].value = value;
    updateChartData(slideId, newData);
  };

  if (data.length === 0) {
    return (
        <div className="flex items-center justify-center h-64 bg-white/5 rounded-lg border border-dashed border-white/20 text-muted-foreground">
            No chart data available
        </div>
    );
  }

  return (
    <div className="relative flex items-end justify-around h-64 gap-4 px-2 pt-10">
      {data.map((point, i) => (
        <div key={i} className="flex flex-col items-center gap-2 group w-full relative">
          {/* Editable Value */}
          <input
            type="number"
            value={point.value}
            onChange={(e) => updateValue(i, parseInt(e.target.value) || 0)}
            className="w-14 bg-black/60 text-center outline-none text-xs text-white opacity-0 group-hover:opacity-100 transition-all duration-300 focus:opacity-100 border border-white/10 rounded absolute -top-8 backdrop-blur z-20 hover:scale-110"
          />
          <div
            className={`w-full max-w-[48px] bg-gradient-to-t ${gradientClass} rounded-t-lg transition-all duration-500 group-hover:brightness-125 shadow-lg relative overflow-hidden`}
            style={{ height: `${Math.max((point.value / maxVal) * 200, 6)}px` }}
          >
             <div className="absolute inset-0 bg-white/10 w-full h-full opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          {/* Editable Label */}
          <input
            value={point.label}
            onChange={(e) => updateLabel(i, e.target.value)}
            className="w-full bg-transparent text-center outline-none text-xs text-muted-foreground hover:bg-white/5 focus:bg-white/5 rounded px-1 border border-transparent focus:border-violet-500/30 line-clamp-1 transition-colors"
          />
        </div>
      ))}
    </div>
  );
}

```

--- FILE: src\components\Dashboard.tsx ---
```tsx
import { useState } from 'react';
import { Plus, Search, MoreVertical, Layout, Clock, Trash2, Edit2, Share2 } from 'lucide-react';
import { useSlideStore } from '@/store/slideStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { InteractiveDots } from '@/components/InteractiveDots';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  show: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: {
      type: "spring",
      stiffness: 260,
      damping: 20
    } as const
  }
};

export function Dashboard({ onShare }: { onShare?: (id: string) => void }) {
  const { presentations, loadPresentation, deletePresentation, user, setView } = useSlideStore();
  const [search, setSearch] = useState('');

  const filteredPresentations = presentations.filter(p => 
    p.topic.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-12 px-6 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.02]">
          <InteractiveDots />
        </div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div className="text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-3 tracking-tight">
              Welcome back, <span className="gradient-text-gold">{user?.name.split(' ')[0]}</span>
            </h1>
            <p className="text-muted-foreground text-base md:text-lg font-medium opacity-60">
              Your creative studio is ready. What will you build today?
            </p>
          </div>
          <Button 
            onClick={() => setView('landing')}
            className="hidden md:flex h-14 px-10 bg-gradient-to-r from-primary/80 to-primary text-primary-foreground font-bold rounded-2xl shadow-[0_10px_40px_rgba(212,168,67,0.2)] border border-primary/30 transition-all hover:scale-[1.05] active:scale-[0.98] group"
          >
            <Plus className="w-6 h-6 mr-2 transition-transform group-hover:rotate-90" />
            Create Presentation
          </Button>

          {/* Mobile FAB */}
          <motion.div 
            whileTap={{ scale: 0.9 }}
            onClick={() => setView('landing')}
            className="mobile-fab"
          >
            <Plus className="w-8 h-8" />
          </motion.div>
        </motion.div>

        {/* Toolbar */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap items-center gap-4 mb-10 pb-8 border-b border-white/5"
        >
          <div className="relative flex-1 min-w-[300px] max-w-md group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-colors group-focus-within:text-violet-400" />
            <Input 
              placeholder="Search your presentations..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-14 bg-white/[0.03] border-white/10 rounded-2xl focus:border-violet-500/50 focus:ring-violet-500/10 backdrop-blur-md transition-all text-base"
            />
          </div>
          
          <div className="flex items-center gap-2 glass p-1.5 rounded-2xl border border-white/5">
            <Button variant="ghost" className="h-11 px-6 rounded-xl bg-white/5 hover:bg-white/10 text-sm font-bold">
              Recent
            </Button>
            <Button variant="ghost" className="h-11 px-6 rounded-xl hover:bg-white/5 text-sm font-bold text-muted-foreground">
              A-Z
            </Button>
          </div>
        </motion.div>

        {/* Grid */}
        <AnimatePresence mode="popLayout">
          {filteredPresentations.length > 0 ? (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
            >
              {filteredPresentations.map((p) => (
                <motion.div
                  key={p.id}
                  variants={itemVariants}
                  layout
                  className="group relative bg-[#0a0a0a] border border-white/10 rounded-[2rem] overflow-hidden hover:border-violet-500/40 transition-all duration-500 shadow-xl hover:shadow-violet-500/10"
                >
                  {/* Preview Thumbnail */}
                  <div 
                    className="aspect-[16/10] bg-zinc-900 flex items-center justify-center relative overflow-hidden cursor-pointer"
                    onClick={() => {
                      loadPresentation(p.id);
                      setView('editor');
                    }}
                  >
                    {/* Animated background lines */}
                    <div className="absolute inset-0 opacity-10">
                       <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:16px_16px]" />
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black via-black/40 to-transparent">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-black text-primary uppercase tracking-widest mb-2">
                        <Layout className="w-3 h-3" />
                        {p.slides.length} slides
                      </div>
                      <div className="text-lg font-bold truncate group-hover:text-primary transition-colors">{p.topic}</div>
                    </div>
                    
                    <motion.div 
                      className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]"
                      whileHover={{ scale: 1.05 }}
                    >
                      <Button 
                        size="lg" 
                        className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl font-bold shadow-2xl scale-95 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-300"
                        onClick={(e) => {
                          e.stopPropagation();
                          loadPresentation(p.id);
                          setView('editor');
                        }}
                      >
                        <Edit2 className="w-5 h-5 mr-2" />
                        Edit
                      </Button>
                    </motion.div>
                  </div>

                  {/* Info Footer */}
                  <div className="px-6 py-5 flex items-center justify-between border-t border-white/5 bg-black/40">
                    <div className="flex items-center gap-2.5 text-[11px] font-black text-muted-foreground uppercase tracking-wider">
                      <Clock className="w-4 h-4 text-primary" />
                      {formatDistanceToNow(p.updatedAt, { addSuffix: true })}
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 rounded-xl hover:bg-white/10 text-muted-foreground hover:text-white"
                        onClick={() => onShare?.(p.id)}
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-white/10 transition-colors">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-[#0f0f0f] border-white/10 text-white p-2 rounded-2xl min-w-[160px] shadow-2xl backdrop-blur-xl">
                          <DropdownMenuItem className="rounded-xl h-11 px-4 focus:bg-white/5 gap-3 cursor-pointer" onClick={() => {
                            loadPresentation(p.id);
                            setView('editor');
                          }}>
                            <Edit2 className="w-4 h-4 text-violet-400" /> 
                            <span className="font-semibold">Edit Project</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem className="rounded-xl h-11 px-4 focus:bg-white/5 gap-3 cursor-pointer" onClick={() => onShare?.(p.id)}>
                            <Share2 className="w-4 h-4 text-emerald-400" />
                            <span className="font-semibold">Share Link</span>
                          </DropdownMenuItem>
                          <div className="h-px bg-white/5 my-1 mx-2" />
                          <DropdownMenuItem className="rounded-xl h-11 px-4 focus:bg-red-500/10 text-red-400 focus:text-red-400 gap-3 cursor-pointer" onClick={() => deletePresentation(p.id)}>
                            <Trash2 className="w-4 h-4" /> 
                            <span className="font-semibold">Move to Trash</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-40 text-center"
            >
              <div className="relative w-32 h-32 rounded-[2.5rem] bg-gradient-to-br from-violet-500/10 to-indigo-500/10 border border-violet-500/20 flex items-center justify-center mb-8">
                <Layout className="w-14 h-14 text-violet-400/30" />
                <div className="absolute inset-0 animate-pulse-slow bg-violet-500/5 rounded-full blur-2xl" />
              </div>
              <h3 className="text-3xl font-bold mb-3 tracking-tight text-white/90">Your collection is empty</h3>
              <p className="text-muted-foreground max-w-sm mb-10 text-lg opacity-60 font-medium">
                Unleash your creativity. Generate your first AI presentation and it will appear here.
              </p>
              <Button 
                onClick={() => {
                  setView('landing');
                  setTimeout(() => {
                    document.getElementById('generator-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 100);
                }}
                className="h-14 px-10 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-2xl shadow-xl transition-all hover:scale-[1.05]"
              >
                Get Started Now
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

```

--- FILE: src\components\EditableImage.tsx ---
```tsx
import { useState } from 'react';
import { Upload, Search } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { AIImage } from './AIImage';
import { useSlideStore } from '@/store/slideStore';
import { StockMediaSearch } from './StockMediaSearch';

interface EditableImageProps {
  slideId: number;
  imagePrompt?: string;
  image?: string;
  icon?: string;
  className?: string;
}

export function EditableImage({ slideId, imagePrompt, image, icon, className = '' }: EditableImageProps) {
  const { slides, updateSlideImage, updateSlideIcon } = useSlideStore();
  const [showStockSearch, setShowStockSearch] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          updateSlideImage(slideId, reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAIImageGenerated = (base64: string) => {
    updateSlideImage(slideId, base64);
  };

  const handleStockSelect = (url: string, type: 'image' | 'icon') => {
    if (type === 'image') {
      updateSlideImage(slideId, url);
    } else {
      updateSlideIcon(slideId, url);
    }
  };

  const hasMedia = !!image || !!icon;
  const IconComponent = icon ? (LucideIcons as any)[icon] : null;

  return (
    <div className={`relative group w-full h-full overflow-hidden rounded-md transition-all duration-300 ${className}`}>
      {icon && IconComponent ? (
         <div className="w-full h-full flex items-center justify-center bg-white/5 rounded-md">
            <IconComponent className="w-1/3 h-1/3 text-violet-400 opacity-80" />
         </div>
      ) : image ? (
        <img src={image} alt={imagePrompt || 'Slide image'} className="w-full h-full object-cover rounded-md" />
      ) : imagePrompt ? (
        <AIImage 
          prompt={imagePrompt} 
          stockKeywords={slides.find(s => s.id === slideId)?.stockKeywords}
          onImageGenerated={handleAIImageGenerated}
          className="w-full h-full absolute inset-0 rounded-md" 
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-white/5 text-muted-foreground rounded-md border border-dashed border-white/20">
          <span>No image generated</span>
        </div>
      )}
      
      {/* Full overlay when media is loaded */}
      {hasMedia && (
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3 z-10 rounded-md">
          <div className="flex gap-2">
            <button 
              onClick={() => setShowStockSearch(true)}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 px-4 py-2 rounded-lg text-white shadow-lg transition-all hover:scale-105 active:scale-95 text-sm font-bold"
            >
              <Search className="w-4 h-4" />
              Stock
            </button>
            <label className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-lg text-white shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer text-sm font-bold border border-white/10">
              <Upload className="w-4 h-4" />
              Upload
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileChange} 
              />
            </label>
          </div>
        </div>
      )}

      {/* Small icons when no media is loaded */}
      {!hasMedia && (
        <div className="absolute bottom-2 right-2 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
           <button 
            onClick={() => setShowStockSearch(true)}
            className="flex items-center gap-1.5 bg-black/70 hover:bg-violet-600 px-3 py-1.5 rounded-lg text-white text-xs font-medium shadow-lg transition-all hover:scale-105"
          >
            <Search className="w-3 h-3" />
            Stock
          </button>
          <label className="flex items-center gap-1.5 bg-black/70 hover:bg-zinc-700 px-3 py-1.5 rounded-lg text-white text-xs font-medium shadow-lg transition-all hover:scale-105 cursor-pointer">
            <Upload className="w-3 h-3" />
            Upload
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={handleFileChange} 
            />
          </label>
        </div>
      )}

      {showStockSearch && (
        <StockMediaSearch 
          initialQuery={slides.find(s => s.id === slideId)?.stockKeywords}
          onSelect={handleStockSelect}
          onClose={() => setShowStockSearch(false)}
        />
      )}
    </div>
  );
}

```

--- FILE: src\components\EditableText.tsx ---
```tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/display-name */
import React, { useRef, useEffect, useState } from 'react';
import { Bold, Italic, Type, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface EditableTextProps {
  initialValue: string;
  onSave: (value: string) => void;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
}

export function EditableText({ initialValue, onSave, className = '', as = 'p' }: EditableTextProps) {
  const contentEditableRef = useRef<HTMLElement>(null);
  const [showToolbar, setShowToolbar] = useState(false);
  const [toolbarPosition, setToolbarPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (contentEditableRef.current && contentEditableRef.current.innerHTML !== initialValue) {
      contentEditableRef.current.innerHTML = initialValue;
    }
  }, [initialValue]);

  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setToolbarPosition({
        top: rect.top - 50 + window.scrollY,
        left: rect.left + rect.width / 2 + window.scrollX,
      });
      setShowToolbar(true);
    } else {
      setShowToolbar(false);
    }
  };

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (contentEditableRef.current) {
      onSave(contentEditableRef.current.innerHTML);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    const newValue = e.target.innerHTML;
    if (newValue !== initialValue) {
      onSave(newValue);
    }
    // Delay hiding toolbar so clicks on buttons work
    setTimeout(() => {
      const selection = window.getSelection();
      if (!selection || selection.toString().length === 0) {
        setShowToolbar(false);
      }
    }, 200);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' && as !== 'p' && as !== 'div') {
      e.preventDefault();
      contentEditableRef.current?.blur();
    }
  };

  const Tag = as as any;

  return (
    <>
      {showToolbar && (
        <div
          className="fixed z-[100] flex items-center gap-1 bg-black/90 backdrop-blur-xl border border-white/20 p-1.5 rounded-lg shadow-2xl animate-in fade-in zoom-in duration-200"
          style={{
            top: `${toolbarPosition.top}px`,
            left: `${toolbarPosition.left}px`,
            transform: 'translateX(-50%)',
          }}
          onMouseDown={(e) => e.preventDefault()} // Prevent losing focus
        >
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8 hover:bg-white/10 text-white"
            onClick={() => execCommand('bold')}
          >
            <Bold className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8 hover:bg-white/10 text-white"
            onClick={() => execCommand('italic')}
          >
            <Italic className="w-4 h-4" />
          </Button>
          
          <div className="w-px h-4 bg-white/20 mx-1" />
          
          <div className="w-px h-4 bg-white/20 mx-1" />
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-8 px-2 hover:bg-white/10 text-white text-xs gap-1"
              >
                <div className="flex items-center gap-1.5 opacity-80">
                  <span className="w-3 h-3 border border-white/40 flex items-center justify-center text-[8px] font-serif">A</span>
                  <ChevronDown className="w-3 h-3 opacity-50" />
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-black/90 border-white/20 backdrop-blur-xl text-white">
              {['Arial', 'Times New Roman', 'Georgia', 'Courier New', 'Verdana'].map((font) => (
                <DropdownMenuItem
                  key={font}
                  className="hover:bg-white/10 focus:bg-white/10 cursor-pointer text-xs"
                  style={{ fontFamily: font }}
                  onClick={() => execCommand('fontName', font)}
                >
                  {font}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-8 px-2 hover:bg-white/10 text-white text-xs gap-1"
              >
                <Type className="w-3.5 h-3.5" />
                <ChevronDown className="w-3 h-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-black/90 border-white/20 backdrop-blur-xl text-white">
              {[12, 14, 16, 18, 20, 24, 32, 48].map((size) => (
                <DropdownMenuItem
                  key={size}
                  className="hover:bg-white/10 focus:bg-white/10 cursor-pointer text-xs"
                  onClick={() => execCommand('fontSize', '7')} // execCommand fontSize is 1-7, we'll map or use css
                >
                  {size}px
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
      <Tag
        ref={contentEditableRef}
        contentEditable
        suppressContentEditableWarning
        onBlur={handleBlur}
        onMouseUp={handleMouseUp}
        onKeyDown={handleKeyDown}
        className={`outline-none cursor-text hover:bg-white/5 rounded px-1 -mx-1 transition-colors focus:bg-white/5 border border-transparent focus:border-violet-500/30 min-h-[1em] ${className}`}
      >
        {/* React will use dangerouslySetInnerHTML logic under the hood via ref or we can just leave it empty if we use useEffect */}
      </Tag>
    </>
  );
}

```

--- FILE: src\components\InteractiveDots.tsx ---
```tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/display-name */
import { useEffect, useRef, memo } from 'react';

class Dot {
    x: number;
    y: number;
    originX: number;
    originY: number;
    size: number;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.originX = x;
        this.originY = y;
        this.size = 1.5;
    }

    update(mouseX: number, mouseY: number) {
        const dx = mouseX - this.x;
        const dy = mouseY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        const maxDistance = 120; // The radius of the interaction area

        if (distance < maxDistance) {
            const force = (maxDistance - distance) / maxDistance;
            const angle = Math.atan2(dy, dx);
            // Push away from the mouse
            const pushX = Math.cos(angle) * force * 15;
            const pushY = Math.sin(angle) * force * 15;

            this.x -= pushX * 0.2; // Move slowly from current to the pushed pos
            this.y -= pushY * 0.2;
        } else {
            // Slowly drift back to origin
            this.x += (this.originX - this.x) * 0.05;
            this.y += (this.originY - this.y) * 0.05;
        }
    }

    draw(ctx: CanvasRenderingContext2D) {
        if (!ctx) return;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(167, 139, 250, 0.4)'; // Violet to match theme
        ctx.fill();
    }
}

export const InteractiveDots = memo(() => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        
        let width = window.innerWidth;
        let height = window.innerHeight;

        const dots: Dot[] = [];
        const spacing = 45; // Increased spacing to reduce dot count for performance
        

        const initDots = () => {
            dots.length = 0;
            const dpr = window.devicePixelRatio || 1;
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            ctx.scale(dpr, dpr);

            // Pad the edges slightly
            for (let x = -spacing; x < width + spacing; x += spacing) {
                for (let y = -spacing; y < height + spacing; y += spacing) {
                    dots.push(new Dot(x, y));
                }
            }
        };

        initDots();

        let mouseX = -1000;
        let mouseY = -1000;

        const handleMouseMove = (e: MouseEvent) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        };
        
        const handleMouseLeave = () => {
            mouseX = -1000;
            mouseY = -1000;
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseleave', handleMouseLeave);

        const handleResize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            initDots();
        };

        window.addEventListener('resize', handleResize);

        const animate = () => {
            ctx.clearRect(0, 0, width, height);
            
            dots.forEach(dot => {
                dot.update(mouseX, mouseY);
                dot.draw(ctx);
            });

            animationFrameId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('mouseleave', handleMouseLeave);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-0 mix-blend-screen opacity-70"
            style={{ width: '100vw', height: '100vh', translate: '0 0 0' }}
        />
    );
});

```

--- FILE: src\components\MobileNav.tsx ---
```tsx
import { Sparkles, LayoutDashboard, Zap, User } from 'lucide-react';

interface MobileNavProps {
  view: string;
  setView: (v: 'landing' | 'editor' | 'dashboard' | 'profile' | 'pricing') => void;
}

export const MobileNav = ({ view, setView }: MobileNavProps) => (
  <div className="mobile-nav-bar">
    <button
      onClick={() => setView('landing')}
      className={`mobile-nav-item ${view === 'landing' ? 'active' : ''}`}
    >
      <Sparkles className="w-5 h-5" />
      <span>Create</span>
    </button>
    <button
      onClick={() => setView('dashboard')}
      className={`mobile-nav-item ${view === 'dashboard' ? 'active' : ''}`}
    >
      <LayoutDashboard className="w-5 h-5" />
      <span>My Projects</span>
    </button>
    <button
      onClick={() => setView('pricing')}
      className={`mobile-nav-item ${view === 'pricing' ? 'active' : ''}`}
    >
      <Zap className="w-5 h-5" />
      <span>Pro</span>
    </button>
    <button
      onClick={() => setView('profile')}
      className={`mobile-nav-item ${view === 'profile' ? 'active' : ''}`}
    >
      <User className="w-5 h-5" />
      <span>Profile</span>
    </button>
  </div>
);

```

--- FILE: src\components\PresenterMode.tsx ---
```tsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  Minimize2, 
  Clock, 
  Play, 
  Pause,
  Zap
} from 'lucide-react';
import { useSlideStore } from '@/store/slideStore';
import { SlideRenderer } from './SlideRenderer';
import { SlideWrapper } from './SlideWrapper';
import { Button } from './ui/button';
import { toast } from 'sonner';

export function PresenterMode() {
  const { 
    slides, 
    currentSlide, 
    setCurrentSlide, 
    setPresenterMode, 
    topic
  } = useSlideStore();
  
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [startTime] = useState(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [direction, setDirection] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);

  // Timer logic
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (!isPaused) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPaused, startTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const nextSlide = useCallback(() => {
    if (currentSlide < slides.length - 1) {
      setDirection(1);
      setCurrentSlide(currentSlide + 1);
    } else {
      toast.info("End of presentation");
    }
  }, [currentSlide, slides.length, setCurrentSlide]);

  const prevSlide = useCallback(() => {
    if (currentSlide > 0) {
      setDirection(-1);
      setCurrentSlide(currentSlide - 1);
    }
  }, [currentSlide, setCurrentSlide]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') nextSlide();
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') prevSlide();
      if (e.key === 'Escape') setPresenterMode(false);
      if (e.key === 'f') toggleFullscreen();

    };
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [nextSlide, prevSlide, setPresenterMode]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
        toast.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Unique 3D Animation Variants
  const slideVariants = {
    initial: (direction: number) => ({
      opacity: 0,
      rotateY: direction > 0 ? 45 : -45,
      scale: 0.9,
      z: -100,
      filter: 'blur(10px)'
    }),
    animate: {
      opacity: 1,
      rotateY: 0,
      scale: 1,
      z: 0,
      filter: 'blur(0px)',
      transition: {
        type: 'spring' as any,
        stiffness: 100,
        damping: 20,
        duration: 0.8,
        opacity: { duration: 0.4 }
      }
    },
    exit: (direction: number) => ({
      opacity: 0,
      rotateY: direction > 0 ? -45 : 45,
      scale: 0.9,
      z: -100,
      filter: 'blur(10px)',
      transition: {
        duration: 0.5,
        opacity: { duration: 0.3 }
      }
    })
  };

  if (slides.length === 0) return null;

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-[100] bg-[#050505] text-white flex flex-col overflow-hidden select-none font-sans"
      style={{ perspective: '3000px' }}
    >
      {/* Dynamic Ambient Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-violet-600/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] bg-indigo-600/20 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
      {/* Top Navigation / Controls */}
      <div className="h-16 border-b border-white/5 bg-black/60 backdrop-blur-2xl flex items-center justify-between px-8 shrink-0 z-10 transition-all hover:bg-black/80">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.4)]">
               <Zap className="w-5 h-5 text-white" />
             </div>
             <div>
               <h2 className="font-extrabold tracking-tight text-base leading-tight uppercase bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">{topic}</h2>
               <p className="text-[9px] font-mono text-white/30 tracking-[0.2em] uppercase">Slide {currentSlide + 1} of {slides.length}</p>
             </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white/5 rounded-full px-4 py-1.5 border border-white/10 backdrop-blur-md">
             <div className="flex items-center gap-2 text-violet-400">
               <Clock className="w-3.5 h-3.5" />
               <span className="font-mono text-xs font-bold leading-none">{formatTime(elapsedTime)}</span>
             </div>
             <div className="h-4 w-px bg-white/10" />
             <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full hover:bg-white/10" onClick={() => setIsPaused(!isPaused)}>
               {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
             </Button>
          </div>

          <div className="h-6 w-px bg-white/10 mx-1" />

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="w-9 h-9 rounded-full border border-white/5 bg-white/5 hover:bg-white/10 transition-colors" onClick={toggleFullscreen}>
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
            <Button 
              variant="destructive" 
              size="icon" 
              className="w-9 h-9 rounded-full shadow-[0_0_20px_rgba(239,68,68,0.2)] transition-transform hover:scale-110 active:scale-95" 
              onClick={() => setPresenterMode(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden p-6 lg:p-12 relative items-center justify-center">
        {/* Main Presentation Window */}
        <div className="w-full h-full flex flex-col relative max-w-[1600px]">
           <div className="flex-1 relative flex items-center justify-center">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={currentSlide}
                  custom={direction}
                  variants={slideVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="w-full h-full shadow-[0_80px_150px_-30px_rgba(0,0,0,0.9)] rounded-[2.5rem] overflow-hidden relative group/slide border border-white/5"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <SlideWrapper>
                    <SlideRenderer slide={slides[currentSlide]} />
                  </SlideWrapper>
                  
                  {/* Subtle navigation overlays on hover */}
                  <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-black/40 to-transparent opacity-0 group-hover/slide:opacity-100 transition-all flex items-center justify-center cursor-pointer hover:bg-black/10" onClick={prevSlide}>
                    <ChevronLeft className="w-16 h-16 text-white/20 translate-x-[-10px] group-hover/slide:translate-x-0 transition-transform duration-500" />
                  </div>
                  <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-black/40 to-transparent opacity-0 group-hover/slide:opacity-100 transition-all flex items-center justify-center cursor-pointer hover:bg-black/10" onClick={nextSlide}>
                    <ChevronRight className="w-16 h-16 text-white/20 translate-x-[10px] group-hover/slide:translate-x-0 transition-transform duration-500" />
                  </div>
                </motion.div>
              </AnimatePresence>
           </div>

           {/* Floating Bottom Control Bar */}
           <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-6 z-20">
              <div className="flex items-center gap-2 bg-black/60 backdrop-blur-3xl border border-white/10 p-2 rounded-2xl shadow-2xl opacity-0 hover:opacity-100 transition-opacity duration-300">
                <Button variant="ghost" size="icon" className="w-12 h-12 rounded-xl hover:bg-white/10 text-white/40 hover:text-white" onClick={prevSlide} disabled={currentSlide === 0}>
                   <ChevronLeft className="w-6 h-6" />
                </Button>
                
                <div className="px-4 flex flex-col items-center">
                   <span className="text-[10px] font-mono font-bold text-violet-400 tracking-tighter">SLIDE</span>
                   <span className="text-xl font-black leading-none">{currentSlide + 1} <span className="text-white/20 text-xs">/ {slides.length}</span></span>
                </div>

                <Button variant="ghost" size="icon" className="w-12 h-12 rounded-xl hover:bg-white/10 text-white/40 hover:text-white" onClick={nextSlide} disabled={currentSlide === slides.length - 1}>
                   <ChevronRight className="w-6 h-6" />
                </Button>
              </div>
           </div>

           {/* Minimal Progress Line at thin bottom */}
           <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[40%] h-1 bg-white/5 rounded-full overflow-hidden shrink-0">
             <motion.div 
               className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 shadow-[0_0_10px_rgba(139,92,246,0.5)]"
               initial={{ width: 0 }}
               animate={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
               transition={{ duration: 0.8, ease: "circOut" }}
             />
           </div>
        </div>


      </div>
    </div>
  );
}

```

--- FILE: src\components\Pricing.tsx ---
```tsx
import { Button } from '@/components/ui/button';
import { Check, ArrowLeft, Sparkles, Zap, Building2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface PricingProps {
  onBack: () => void;
  onSignUp: () => void;
}

export function Pricing({ onBack, onSignUp }: PricingProps) {
  const tiers = [
    {
      name: "Starter",
      description: "Perfect for students and casual users.",
      price: "$0",
      period: "forever",
      icon: <Check className="w-5 h-5 text-zinc-400" />,
      features: [
        "Up to 5 presentations/month",
        "Standard templates",
        "Basic AI image generation",
        "Community support",
        "Export to PDF"
      ],
      cta: "Get Started Free",
      highlighted: false,
    },
    {
      name: "Pro",
      description: "For professionals needing frequent, high-quality slides.",
      price: "$12",
      period: "per month",
      icon: <Sparkles className="w-5 h-5 text-violet-400" />,
      features: [
        "Unlimited presentations",
        "9 Luxurious Premium Themes",
        "Advanced Data Visualizations (charts)",
        "High-res AI image generation",
        "Custom branding & colors",
        "Export to PPTX & Google Slides",
        "Priority support"
      ],
      cta: "Upgrade to Pro",
      highlighted: true,
      badge: "Most Popular"
    },
    {
      name: "Enterprise",
      description: "For teams requiring collaboration and admin limits.",
      price: "$49",
      period: "per user/month",
      icon: <Building2 className="w-5 h-5 text-emerald-400" />,
      features: [
        "Everything in Pro",
        "Team spaces & collaboration",
        "Admin dashboard & analytics",
        "Centralized branding library",
        "Single Sign-On (SSO)",
        "Dedicated Success Manager",
        "API access"
      ],
      cta: "Contact Sales",
      highlighted: false,
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden py-24 px-4 sm:px-6 lg:px-8">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <Button 
          variant="ghost" 
          className="absolute top-0 left-0 text-muted-foreground hover:text-foreground"
          onClick={onBack}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        <div className="text-center mb-16 pt-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-300 border border-violet-500/20 text-sm font-medium mb-6"
          >
            <Zap className="w-4 h-4" />
            Simple, transparent pricing
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight text-balance"
          >
            Choose the perfect plan <br className="hidden md:block"/>
            <span className="gradient-text">for your presentations</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            Whether you're a student presenting a final project or a professional delivering a key pitch, we have a plan that fits your needs.
          </motion.p>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto items-center"
        >
          {tiers.map((tier) => (
            <motion.div 
              key={tier.name}
              variants={itemVariants}
              className={`relative glass rounded-3xl p-8 backdrop-blur-xl border ${tier.highlighted ? 'border-violet-500/50 shadow-2xl shadow-violet-500/20 md:scale-105 z-10' : 'border-white/10'} h-full flex flex-col`}
            >
              {tier.badge && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="bg-gradient-to-r from-violet-500 to-purple-600 text-white text-xs font-bold uppercase tracking-wider py-1 px-4 rounded-full shadow-lg">
                    {tier.badge}
                  </div>
                </div>
              )}
              
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tier.highlighted ? 'bg-violet-500/20' : 'bg-white/5'}`}>
                    {tier.icon}
                  </div>
                  <h3 className="text-2xl font-bold">{tier.name}</h3>
                </div>
                <p className="text-muted-foreground text-sm h-10">{tier.description}</p>
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold">{tier.price}</span>
                  <span className="text-muted-foreground">{tier.period}</span>
                </div>
              </div>

              <div className="flex-1 space-y-4 mb-8">
                {tier.features.map((feature, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Check className={`w-5 h-5 flex-shrink-0 ${tier.highlighted ? 'text-violet-400' : 'text-zinc-500'}`} />
                    <span className="text-sm text-foreground/90">{feature}</span>
                  </div>
                ))}
              </div>

              <Button 
                onClick={onSignUp}
                className={`w-full h-12 text-base font-semibold transition-all duration-300 ${tier.highlighted 
                  ? 'bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 shadow-lg shadow-violet-500/25' 
                  : 'bg-white/5 hover:bg-white/10 border border-white/10'}`}
              >
                {tier.cta}
              </Button>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

```

--- FILE: src\components\Profile.tsx ---
```tsx
import { useState } from 'react';
import { 
  User, Mail, Shield, LogOut, CreditCard, Bell, 
  ChevronRight, ArrowLeft, Camera, Key, Smartphone, 
  Globe, Zap, Layout as LayoutIcon, Check, Star, Building2
} from 'lucide-react';
import { useSlideStore } from '@/store/slideStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

type SubView = 'menu' | 'profile' | 'email' | 'security' | 'billing' | 'notifications' | 'integrations';

export function Profile({ onBack }: { onBack: () => void }) {
  const { user, setUser, logout, presentations } = useSlideStore();
  const [subView, setSubView] = useState<SubView>('menu');
  const [name, setName] = useState(user?.name || '');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const tiers = [
    {
      name: "Starter",
      description: "Perfect for students and casual users.",
      price: "$0",
      period: "forever",
      icon: <Check className="w-5 h-5 text-zinc-400" />,
      features: [
        "Up to 5 presentations/month",
        "Standard templates",
        "Basic AI image generation",
        "Community support",
        "Export to PDF"
      ],
      cta: "Current Plan",
      highlighted: false,
      isCurrent: true
    },
    {
      name: "Pro",
      description: "For professionals needing frequent, high-quality slides.",
      price: billingCycle === 'monthly' ? "$12" : "$9",
      period: "per month",
      icon: <Star className="w-5 h-5 text-violet-400" />,
      features: [
        "Unlimited presentations",
        "Premium themes & templates",
        "Advanced Data Visualizations",
        "High-res AI image generation",
        "Custom branding & colors",
        "Export to PPTX",
        "Priority support"
      ],
      cta: "Upgrade to Pro",
      highlighted: true,
      badge: billingCycle === 'yearly' ? "Save 25%" : "Most Popular"
    },
    {
      name: "Enterprise",
      description: "For teams requiring collaboration and admin limits.",
      price: billingCycle === 'monthly' ? "$49" : "$39",
      period: "per user/month",
      icon: <Building2 className="w-5 h-5 text-emerald-400" />,
      features: [
        "Everything in Pro",
        "Team spaces & collaboration",
        "Admin dashboard & analytics",
        "Centralized branding library",
        "Single Sign-On (SSO)",
        "Dedicated Success Manager",
        "API access"
      ],
      cta: "Contact Sales",
      highlighted: false
    }
  ];

  if (!user) return null;

  const handleUpdateProfile = () => {
    setUser({ ...user, name });
    toast.success('Profile updated successfully!');
    setSubView('menu');
  };

  const containerVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  };

  const menuTransition = {
    type: "spring",
    stiffness: 300,
    damping: 30
  } as const;

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-24 pb-12 px-6 relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-3xl mx-auto relative z-10">
        <AnimatePresence mode="wait">
          {subView === 'menu' ? (
            <motion.div 
              key="menu"
              variants={containerVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={menuTransition}
            >
              <div className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-6">
                  <motion.div 
                    whileHover={{ scale: 1.05, rotate: 5 }}
                    className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-violet-500/20 border border-white/20 relative group"
                  >
                    <span className="text-4xl font-bold text-white">{user.name.charAt(0).toUpperCase()}</span>
                    <div className="absolute inset-0 bg-white/20 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Camera className="w-8 h-8 text-white" />
                    </div>
                  </motion.div>
                  <div>
                    <h1 className="text-3xl font-bold mb-1 tracking-tight">{user.name}</h1>
                    <div className="flex items-center gap-2">
                       <p className="text-white/50 text-sm">{user.email}</p>
                       <span className="w-1 h-1 bg-white/20 rounded-full" />
                       <span className="text-[10px] uppercase font-bold text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-full border border-violet-500/20">Free Tier</span>
                    </div>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  onClick={onBack}
                  className="text-white/40 hover:text-white hover:bg-white/5"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Exit
                </Button>
              </div>

              <div className="grid gap-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Presentations', value: presentations.length, icon: <LayoutIcon className="w-4 h-4 text-violet-400" /> },
                    { label: 'Cloud Space', value: '0.5 GB', icon: <Globe className="w-4 h-4 text-blue-400" /> },
                    { label: 'AI Credits', value: '12', icon: <Zap className="w-4 h-4 text-emerald-400" /> }
                  ].map((stat, i) => (
                    <motion.div 
                      key={stat.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="glass border border-white/10 rounded-3xl p-6 text-center group hover:border-white/20 transition-all duration-500"
                    >
                      <div className="flex justify-center mb-2 opacity-50 group-hover:opacity-100 transition-opacity">{stat.icon}</div>
                      <div className="text-2xl font-bold mb-1">{stat.value}</div>
                      <div className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-bold">{stat.label}</div>
                    </motion.div>
                  ))}
                </div>

                {/* Navigation Sections */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-[10px] font-bold text-white/30 uppercase tracking-[0.3em] pl-4 mb-3">Account Settings</h3>
                    <div className="glass border border-white/10 rounded-[2rem] divide-y divide-white/5 overflow-hidden">
                       <MenuItem icon={<User className="w-5 h-5 text-violet-400" />} label="Edit Profile" onClick={() => setSubView('profile')} />
                       <MenuItem icon={<Mail className="w-5 h-5 text-blue-400" />} label="Email Preferences" onClick={() => setSubView('email')} />
                       <MenuItem icon={<Shield className="w-5 h-5 text-emerald-400" />} label="Security & Password" onClick={() => setSubView('security')} />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-[10px] font-bold text-white/30 uppercase tracking-[0.3em] pl-4 mb-3">Workspace</h3>
                    <div className="glass border border-white/10 rounded-[2rem] divide-y divide-white/5 overflow-hidden">
                       <MenuItem icon={<CreditCard className="w-5 h-5 text-pink-400" />} label="Billing & Subscription" onClick={() => setSubView('billing')} />
                       <MenuItem icon={<Bell className="w-5 h-5 text-amber-400" />} label="Notifications" onClick={() => setSubView('notifications')} />
                       <MenuItem icon={<Zap className="w-5 h-5 text-indigo-400" />} label="Integrations" onClick={() => setSubView('integrations')} />
                    </div>
                  </div>
                </div>

                <div className="pt-8">
                  <Button 
                    onClick={() => {
                      logout();
                      onBack();
                    }}
                    className="w-full h-16 bg-red-500/5 hover:bg-red-500/10 text-red-500 border border-red-500/10 font-bold rounded-[1.5rem] transition-all group"
                  >
                    <LogOut className="w-5 h-5 mr-3 group-hover:rotate-12 transition-transform" />
                    Secure Sign Out
                  </Button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="subview"
              variants={containerVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={menuTransition}
              className="space-y-8"
            >
              <div className="flex items-center gap-4 mb-8">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setSubView('menu')}
                  className="rounded-full w-10 h-10 bg-white/5 hover:bg-white/10"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <h2 className="text-2xl font-bold capitalize">{subView.replace('-', ' ')}</h2>
              </div>

              {subView === 'profile' && (
                <div className="glass border border-white/10 rounded-[2.5rem] p-10 space-y-8">
                   <div className="flex flex-col items-center gap-4 mb-4">
                      <div className="w-32 h-32 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center relative group cursor-pointer overflow-hidden shadow-2xl">
                        <span className="text-5xl font-bold">{user.name.charAt(0).toUpperCase()}</span>
                        <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Camera className="w-8 h-8 mb-2" />
                          <span className="text-[10px] font-bold uppercase tracking-widest">Change</span>
                        </div>
                      </div>
                      <p className="text-xs text-white/40 uppercase font-bold tracking-[0.2em]">Profile Picture</p>
                   </div>
                   
                   <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-white/60 ml-2">Full Name</label>
                        <Input 
                          value={name} 
                          onChange={(e) => setName(e.target.value)}
                          className="h-14 rounded-2xl bg-white/5 border-white/10 focus:border-violet-500/50 focus:ring-violet-500/20 px-6 text-lg"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-white/60 ml-2">Email Address</label>
                        <Input 
                          disabled 
                          value={user.email} 
                          className="h-14 rounded-2xl bg-white/5 border-white/10 opacity-50 cursor-not-allowed px-6"
                        />
                      </div>
                   </div>

                   <div className="pt-6">
                      <Button onClick={handleUpdateProfile} className="w-full h-14 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-2xl shadow-lg shadow-violet-500/20 group">
                         Save Profile Changes
                         <Check className="w-4 h-4 ml-2 group-hover:scale-125 transition-transform" />
                      </Button>
                   </div>
                </div>
              )}

              {subView === 'billing' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-12"
                >
                  {/* Monthly/Yearly Toggle */}
                  <div className="flex flex-col items-center">
                    <div className="inline-flex items-center p-1.5 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md mb-4">
                      <button
                        onClick={() => setBillingCycle('monthly')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${billingCycle === 'monthly' ? 'bg-violet-600 text-white shadow-lg' : 'text-white/40 hover:text-white/60'}`}
                      >
                        Monthly
                      </button>
                      <button
                        onClick={() => setBillingCycle('yearly')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all relative ${billingCycle === 'yearly' ? 'bg-violet-600 text-white shadow-lg' : 'text-white/40 hover:text-white/60'}`}
                      >
                        Yearly
                        {billingCycle !== 'yearly' && (
                          <span className="absolute -top-1 -right-1 flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
                          </span>
                        )}
                      </button>
                    </div>
                    {billingCycle === 'yearly' && (
                      <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest animate-fade-in">
                        🎉 Save up to 25% with yearly billing
                      </p>
                    )}
                  </div>

                  {/* Pricing Grid */}
                  <div className="grid grid-cols-1 gap-6">
                    {tiers.map((tier, idx) => (
                      <motion.div 
                        key={tier.name}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className={`group relative glass rounded-[2.5rem] p-8 border backdrop-blur-2xl transition-all duration-500 hover:shadow-2xl ${tier.highlighted ? 'border-violet-500/40 shadow-violet-500/10' : 'border-white/10 hover:border-white/20'}`}
                      >
                        {tier.badge && (
                          <div className="absolute -top-3 right-8">
                            <div className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-[10px] font-black uppercase tracking-wider py-1.5 px-4 rounded-full shadow-lg border border-violet-400/30">
                              {tier.badge}
                            </div>
                          </div>
                        )}
                        
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                          <div className="flex-1 space-y-4">
                            <div className="flex items-center gap-4">
                              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 ${tier.highlighted ? 'bg-violet-500/20 text-violet-400' : 'bg-white/5 text-white/40'}`}>
                                {tier.icon}
                              </div>
                              <div>
                                <h3 className="text-2xl font-bold">{tier.name}</h3>
                                <p className="text-white/40 text-sm mt-0.5">{tier.description}</p>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-y-3 gap-x-6">
                              {tier.features.slice(0, 4).map((feature, i) => (
                                <div key={i} className="flex items-center gap-2.5">
                                  <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${tier.highlighted ? 'bg-violet-500/20' : 'bg-white/5'}`}>
                                    <Check className={`w-2.5 h-2.5 ${tier.highlighted ? 'text-violet-400' : 'text-white/30'}`} />
                                  </div>
                                  <span className="text-[11px] font-bold text-white/50 uppercase tracking-wide">{feature}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="flex flex-col items-center md:items-end gap-6 md:min-w-[200px] md:pl-8 md:border-l md:border-white/5">
                            <div className="text-center md:text-right">
                              <div className="flex items-baseline justify-center md:justify-end gap-1.5">
                                <span className="text-5xl font-black tracking-tight">{tier.price}</span>
                                <span className="text-white/30 text-sm font-bold uppercase tracking-widest">{tier.period === 'forever' ? '/ lifetime' : '/ mo'}</span>
                              </div>
                              {tier.isCurrent && (
                                <div className="mt-2 text-[10px] items-center gap-1.5 inline-flex text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 font-black uppercase tracking-[0.2em]">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Active Plan
                                </div>
                              )}
                            </div>

                            <Button 
                              disabled={tier.isCurrent}
                              className={`w-full h-14 rounded-[1.25rem] font-black text-sm uppercase tracking-widest transition-all duration-500 ${tier.isCurrent 
                                ? 'bg-white/5 border border-white/10 text-white/20' 
                                : tier.highlighted 
                                  ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-xl shadow-violet-600/20 hover:scale-[1.02]' 
                                  : 'bg-white/5 hover:bg-white/10 border border-white/10 text-white'}`}
                            >
                              {tier.cta}
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="glass border border-white/10 rounded-[2rem] p-8 mt-12 overflow-hidden relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-violet-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="flex items-center justify-between relative z-10">
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center">
                          <CreditCard className="w-8 h-8 text-white/40" />
                        </div>
                        <div>
                          <h4 className="text-lg font-bold">Payment Methods</h4>
                          <p className="text-sm text-white/40">Manage your cards and billing history.</p>
                        </div>
                      </div>
                      <Button variant="outline" className="h-12 px-6 rounded-xl border-white/10 hover:bg-white/5">Manage</Button>
                    </div>
                  </div>
                </motion.div>
              )}

              {subView === 'security' && (
                <div className="glass border border-white/10 rounded-[2.5rem] p-4 divide-y divide-white/5 overflow-hidden">
                   <SecurityItem icon={<Key className="w-5 h-5 text-indigo-400" />} title="Change Password" description="Update your security credentials" />
                   <SecurityItem icon={<Smartphone className="w-5 h-5 text-emerald-400" />} title="2-Step Verification" description="Add extra security to your account" toggle />
                   <SecurityItem icon={<Globe className="w-5 h-5 text-blue-400" />} title="Active Sessions" description="Manage your logged-in devices" />
                </div>
              )}

              {(subView === 'notifications' || subView === 'email' || subView === 'integrations') && (
                <div className="glass border border-white/10 rounded-[2.5rem] p-16 text-center">
                   <motion.div 
                     animate={{ rotate: [0, 10, -10, 0] }}
                     transition={{ repeat: Infinity, duration: 4 }}
                     className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6"
                   >
                     {subView === 'notifications' ? <Bell className="w-10 h-10 text-amber-400" /> : <Mail className="w-10 h-10 text-blue-400" />}
                   </motion.div>
                   <h3 className="text-2xl font-bold mb-2">Coming Soon</h3>
                   <p className="text-white/40 max-w-[300px] mx-auto">We're working hard to bring advanced {subView} features to your dashboard!</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function MenuItem({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full px-8 py-5 flex items-center justify-between hover:bg-white/[0.03] transition-colors group"
    >
      <div className="flex items-center gap-5">
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center transition-all group-hover:scale-110 group-hover:bg-white/10">
          {icon}
        </div>
        <div className="text-left">
          <div className="text-sm font-semibold tracking-wide">{label}</div>
        </div>
      </div>
      <ChevronRight className="w-4 h-4 text-white/10 group-hover:text-white group-hover:translate-x-1 transition-all" />
    </button>
  );
}

function SecurityItem({ icon, title, description, toggle }: { icon: React.ReactNode, title: string, description: string, toggle?: boolean }) {
  const [active, setActive] = useState(false);
  return (
    <div className="w-full px-8 py-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors group">
      <div className="flex items-center gap-6 text-left">
        <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <div>
          <div className="font-bold text-white leading-none mb-1">{title}</div>
          <div className="text-xs text-white/40 leading-none">{description}</div>
        </div>
      </div>
      {toggle ? (
        <button 
          onClick={() => setActive(!active)}
          className={`w-12 h-6 rounded-full transition-all relative ${active ? 'bg-emerald-500' : 'bg-white/10'}`}
        >
          <motion.div 
            animate={{ x: active ? 24 : 4 }}
            className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-lg"
          />
        </button>
      ) : (
        <Button variant="ghost" size="sm" className="text-white/30 hover:text-white">Configure</Button>
      )}
    </div>
  );
}

```

--- FILE: src\components\SignIn.tsx ---
```tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/display-name */
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sparkles, Mail, Lock, ArrowLeft, Github, Power, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';

interface SignInProps {
  onBack: () => void;
  onSignIn: (user: { name: string; email: string }) => void;
}

export function SignIn({ onBack, onSignIn }: SignInProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [isLampOn, setIsLampOn] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    if (!isLogin && !name) {
      toast.error('Please enter your full name');
      return;
    }

    setIsLoading(true);

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    setIsLoading(false);
    
    // Default mock user profile if signing in without name
    const userName = isLogin ? (name || email.split('@')[0]) : name;
    
    onSignIn({ name: userName, email });
  };

  const handleGoogleSuccess = (credentialResponse: any) => {
    try {
      const decoded: any = jwtDecode(credentialResponse.credential);
      onSignIn({ 
        name: decoded.name || decoded.given_name, 
        email: decoded.email 
      });
      toast.success('Google sign-in successful!');
    } catch (error) {
      console.error('Google decode error:', error);
      toast.error('Failed to process Google sign-in');
    }
  };

  const handleGoogleError = () => {
    toast.error('Google sign-in failed');
  };

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "YOUR_GOOGLE_CLIENT_ID";

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <div className={`min-h-screen relative overflow-hidden flex items-center p-4 transition-colors duration-1000 ${isLampOn ? 'bg-[#0f0c1b]' : 'bg-[#050505]'}`}>
      
      {/* Back Button */}
      <Button 
        variant="ghost" 
        className={`absolute top-8 left-8 z-50 transition-colors duration-700 ${isLampOn ? 'text-white hover:text-white/80' : 'text-white/20 hover:text-white/40'}`}
        onClick={onBack}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Home
      </Button>

      {/* The Desk Lamp Scene */}
      <div className="absolute inset-0 pointer-events-none z-0">
        
        {/* Lamp Base & Arm (Always visible, but very dark when off) */}
        <div className={`absolute bottom-0 left-10 md:left-32 w-[300px] h-[600px] flex flex-col items-center justify-end pb-10 transition-opacity duration-1000 ${isLampOn ? 'opacity-100' : 'opacity-40'}`}>
          {/* Light Cone (Only visible when ON) */}
          <div 
            className={`absolute top-20 left-1/2 w-[200vw] h-[200vh] origin-top-left -rotate-12 transition-all duration-1000 ease-in-out ${isLampOn ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}
            style={{
              background: 'linear-gradient(105deg, rgba(139,92,246,0.15) 0%, rgba(139,92,246,0.05) 40%, transparent 70%)',
              clipPath: 'polygon(0 0, 100% 20%, 100% 100%, 20% 100%)',
              filter: 'blur(40px)'
            }}
          />
          
          {/* Lamp Head */}
          <div className="relative w-32 h-16 bg-[#1a1a1a] rounded-t-full rounded-b-lg border-b-4 border-violet-900/50 shadow-2xl z-20 flex justify-center -rotate-12 translate-x-12 translate-y-4">
            {/* The actual lightbulb glow */}
            <div className={`absolute -bottom-2 w-20 h-4 rounded-full transition-all duration-700 blur-[8px] ${isLampOn ? 'bg-white shadow-[0_0_50px_20px_rgba(167,139,250,0.8)]' : 'bg-transparent'}`} />
          </div>

          {/* Lamp Arm Upper */}
          <div className="w-4 h-48 bg-gradient-to-r from-[#111] to-[#222] rounded-full rotate-[15deg] translate-x-4 -translate-y-2 border-r border-white/5 shadow-inner z-10" />
          {/* Joint */}
          <div className="w-8 h-8 rounded-full bg-[#151515] border border-white/10 shadow-lg translate-x-1 z-20" />
          {/* Lamp Arm Lower */}
          <div className="w-6 h-64 bg-gradient-to-r from-[#111] to-[#222] rounded-full -rotate-[10deg] -translate-x-2 -translate-y-2 border-r border-white/5 shadow-inner" />
          
          {/* Lamp Base */}
          <div className="w-40 h-8 bg-gradient-to-t from-[#0a0a0a] to-[#1a1a1a] rounded-t-3xl border-t border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-20 relative">
            {/* Power Switch Interactive Area */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 pointer-events-auto">
              <button 
                onClick={() => setIsLampOn(!isLampOn)}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl border ${isLampOn ? 'bg-violet-600 border-violet-400 shadow-[0_0_20px_rgba(139,92,246,0.6)]' : 'bg-[#222] border-white/10 hover:bg-[#333]'}`}
              >
                <Power className={`w-5 h-5 transition-colors duration-300 ${isLampOn ? 'text-white' : 'text-white/40'}`} />
              </button>
            </div>
          </div>
          
          {/* Desk Surface Hint */}
          <div className="absolute bottom-0 w-[200vw] h-1 bg-gradient-to-r from-white/10 to-transparent blur-[1px]" />
        </div>
      </div>

      {/* The Login Form */}
      <div className="w-full flex justify-center md:justify-end md:pr-10 lg:pr-32 xl:pr-64 relative z-10 pointer-events-none">
        <AnimatePresence>
          {isLampOn && (
            <motion.div 
              initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md pointer-events-auto"
            >
              <div className="glass border border-violet-500/30 rounded-2xl p-8 shadow-[0_0_50px_rgba(139,92,246,0.15)] backdrop-blur-xl relative overflow-hidden">
                {/* subtle glow inside card */}
                <div className="absolute -top-20 -right-20 w-40 h-40 bg-violet-500/30 rounded-full blur-[60px] pointer-events-none" />
                <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-500/20 rounded-full blur-[60px] pointer-events-none" />
                
                <div className="text-center mb-8 relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-[0_0_25px_rgba(139,92,246,0.5)]">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold mb-2 text-white">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                  <p className="text-violet-200/60 text-sm">
                    {isLogin ? 'Enter your details to access your presentations' : 'Join SlideAI and start creating magic'}
                  </p>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="space-y-4 mb-6 relative z-10">
                    {!isLogin && (
                      <div>
                        <label className="block text-sm font-medium mb-1.5 text-white/80">Full Name</label>
                        <div className="relative">
                          <Input 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="John Doe" 
                            className="pl-4 h-11 bg-white/5 border-violet-500/30 text-white placeholder:text-white/30 focus:border-violet-400 focus:shadow-[0_0_15px_rgba(139,92,246,0.3)] transition-all"
                          />
                        </div>
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-white/80">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-violet-300" />
                        <Input 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com" 
                          type="email"
                          className="pl-10 h-11 bg-white/5 border-violet-500/30 text-white placeholder:text-white/30 focus:border-violet-400 focus:shadow-[0_0_15px_rgba(139,92,246,0.3)] transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-white/80">Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-violet-300" />
                        <Input 
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••" 
                          type="password"
                          className="pl-10 h-11 bg-white/5 border-violet-500/30 text-white placeholder:text-white/30 focus:border-violet-400 focus:shadow-[0_0_15px_rgba(139,92,246,0.3)] transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <Button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-12 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-lg shadow-[0_0_30px_rgba(139,92,246,0.5)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] relative z-10 border border-violet-400/50 disabled:opacity-70 disabled:hover:scale-100"
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : isLogin ? 'Sign In' : 'Create Account'}
                  </Button>
                </form>

                <div className="my-6 flex items-center gap-3 relative z-10">
                  <div className="h-px bg-violet-500/20 flex-1" />
                  <span className="text-xs text-violet-200/50 uppercase font-medium">Or continue with</span>
                  <div className="h-px bg-violet-500/20 flex-1" />
                </div>

                <div className="space-y-3 mb-6 relative z-10">
                  <Button variant="outline" className="w-full h-11 bg-white/5 border-violet-500/20 text-white hover:bg-violet-500/10 hover:border-violet-500/40 transition-all">
                    <Github className="w-4 h-4 mr-2" />
                    Github
                  </Button>
                  
                  <div className="w-full flex justify-center custom-google-login">
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={handleGoogleError}
                      theme="filled_black"
                      shape="pill"
                      width="100%"
                    />
                  </div>
                </div>

                <p className="text-center text-sm text-violet-200/60 relative z-10">
                  {isLogin ? "Don't have an account? " : "Already have an account? "}
                  <button 
                    className="text-violet-400 font-bold hover:text-violet-300 transition-colors drop-shadow-[0_0_5px_rgba(139,92,246,0.5)]"
                    onClick={() => setIsLogin(!isLogin)}
                  >
                    {isLogin ? 'Sign up' : 'Log in'}
                  </button>
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
    </GoogleOAuthProvider>
  );
}

```

--- FILE: src\components\SlideRenderer.tsx ---
```tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Slide } from '@/store/slideStore';
import {
  TitleSlide,
  BulletSlide,
  ContentSlide,
  ChartSlide,
  ImageSlide,
  ProcessSlide,
  TimelineSlide,
  ComparisonSlide,
  PerspectiveSlide,
  ConclusionSlide,
  SimpleSlide,
  QuizSlide
} from './slides';

interface SlideRendererProps {
  slide: Slide;
}

export function SlideRenderer({ slide }: SlideRendererProps) {
  switch (slide.type) {
    case 'title':
      return <TitleSlide slide={slide} />;
    case 'bullet':
      return <BulletSlide slide={slide} />;
    case 'content':
      return <ContentSlide slide={slide} />;
    case 'chart':
      return <ChartSlide slide={slide} />;
    case 'image':
      return <ImageSlide slide={slide} />;
    case 'process':
      return <ProcessSlide slide={slide} />;
    case 'timeline':
      return <TimelineSlide slide={slide} />;
    case 'comparison':
      return <ComparisonSlide slide={slide} />;
    case 'perspective':
      return <PerspectiveSlide slide={slide} />;
    case 'conclusion':
      return <ConclusionSlide slide={slide} />;
    case 'quiz':
      return <QuizSlide slide={slide} />;
    default:
      return <SimpleSlide slide={slide} />;
  }
}

```

--- FILE: src\components\slides\BackgroundDecor.tsx ---
```tsx
/* eslint-disable @typescript-eslint/no-unused-vars */
import { motion } from 'framer-motion';
import { themes } from './SlideTheme';

interface BackgroundDecorProps {
  selectedTemplate: string;
  slideId: string | number;
}

export function BackgroundDecor({ selectedTemplate, slideId }: BackgroundDecorProps) {
  const theme = themes[selectedTemplate] || themes.aurora;
  const gradientClass = theme.color;

  const renderThemeElements = () => {
    switch (selectedTemplate) {
      case 'aurora':
        return (
          <div className="absolute inset-0">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/20 blur-[120px] rounded-full animate-pulse" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/10 blur-[100px] rounded-full" />
          </div>
        );
      case 'royale':
        return (
          <div className="absolute inset-0">
            {[...Array(15)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ 
                  y: [0, -100],
                  opacity: [0, 1, 0],
                }}
                transition={{ 
                  duration: 4 + Math.random() * 4,
                  repeat: Infinity,
                  delay: Math.random() * 5,
                  ease: "linear"
                }}
                style={{ left: `${Math.random() * 100}%`, bottom: '-10%' }}
                className="absolute w-1 h-1 rounded-full bg-[#d4a843] shadow-[0_0_8px_rgba(212,168,67,0.8)]"
              />
            ))}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#d4a843]/40 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#d4a843]/40 to-transparent" />
          </div>
        );
      case 'holo':
        return (
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 pattern-holographic opacity-[0.12]" />
            <motion.div 
              animate={{ 
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                opacity: [0.1, 0.25, 0.1]
              }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(135deg,rgba(255,0,128,.4) 0%,rgba(138,43,226,.4) 25%,rgba(0,191,255,.4) 50%,rgba(127,255,0,.4) 75%,rgba(255,0,128,.4) 100%)',
                backgroundSize: '400% 400%',
                filter: 'blur(40px)'
              }}
            />
            <motion.div
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              className="absolute inset-y-0 w-32 bg-white/10 skew-x-12 blur-xl"
            />
            <div className="absolute inset-0 bg-[#030308]/20 backdrop-blur-[1px]" />
          </div>
        );
      case 'cinema':
        return (
          <div className="absolute inset-0 overflow-hidden">
            <motion.div
              animate={{ opacity: [0.4, 0.7, 0.4], scale: [0.95, 1.05, 0.95] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[140px] bg-[#dc143c]/20"
            />
            <div className="absolute inset-0 opacity-[0.1] pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 512 512\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'grain\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23grain)\'/%3E%3C/svg%3E")' }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black opacity-80" />
            <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black opacity-60" />
          </div>
        );
      case 'arctic':
        return (
          <div className="absolute inset-0 overflow-hidden bg-white">
             <div className="absolute inset-0 pattern-grid-blue opacity-100" />
             <motion.div 
               animate={{ y: ['0%', '100%', '0%'] }}
               transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
               className="absolute inset-x-0 h-px bg-[#0055cc]/20 z-10"
             />
             <div className="absolute inset-0 border-[20px] border-[#0055cc]/5 pointer-events-none" />
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-[#0055cc]/10 rounded-full">
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-4 bg-[#0055cc]/20" />
               <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-4 bg-[#0055cc]/20" />
               <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-px bg-[#0055cc]/20" />
               <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-px bg-[#0055cc]/20" />
             </div>
          </div>
        );
      case 'dusk':
        return (
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 bg-[#1a0d00]" />
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ 
                  opacity: [0.2, 0.8, 0.2],
                  scale: [1, 1.2, 1]
                }}
                transition={{ 
                  duration: 2 + Math.random() * 3, 
                  repeat: Infinity, 
                  delay: Math.random() * 5 
                }}
                className="absolute w-0.5 h-0.5 bg-amber-200 rounded-full"
                style={{ 
                  left: `${Math.random() * 100}%`, 
                  top: `${Math.random() * 100}%`,
                  boxShadow: '0 0 4px #e8720c'
                }}
              />
            ))}
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ 
                  transform: ['scale(1) translate(0,0)', 'scale(1.1) translate(-30px,20px)', 'scale(1) translate(0,0)'],
                  opacity: [0.15, 0.3, 0.15]
                }}
                transition={{ 
                  duration: 12 + i * 4, 
                  repeat: Infinity, 
                  ease: "easeInOut" 
                }}
                className="absolute rounded-full blur-[120px]"
                style={{
                  width: 500 + i * 150,
                  height: 500 + i * 150,
                  left: `${10 + i * 25}%`,
                  top: `${20 + i * 20}%`,
                  background: i === 0 ? 'rgba(232,114,12,0.7)' : i === 1 ? 'rgba(150,30,120,0.5)' : 'rgba(232,114,12,0.5)'
                }}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-br from-[#1a0d00]/40 via-transparent to-[#1a0c20]/90" />
          </div>
        );
      case 'ocean':
        return (
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 bg-[#000810]" />
            {/* Light rays */}
            <div className="absolute inset-0 opacity-20">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ 
                    opacity: [0.3, 0.6, 0.3],
                    rotate: [-20 + i * 5, -15 + i * 5, -20 + i * 5]
                  }}
                  transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: i * 0.5 }}
                  className="absolute top-[-50%] left-[20%] w-32 h-[200%] bg-gradient-to-b from-cyan-400/30 to-transparent blur-3xl origin-top"
                  style={{ transform: `rotate(${-20 + i * 5}deg)` }}
                />
              ))}
            </div>
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ bottom: -20, opacity: 0 }}
                animate={{ 
                  bottom: ['-5%', '115%'],
                  opacity: [0, 0.9, 0.9, 0],
                  x: [0, Math.sin(i) * 40, 0],
                  scale: [0.5, 1.2, 0.8]
                }}
                transition={{ 
                  duration: 7 + Math.random() * 7,
                  repeat: Infinity,
                  delay: i * 0.6,
                  ease: "easeInOut"
                }}
                style={{ left: `${(i * 6) % 100}%` }}
                className="absolute w-2 h-2 rounded-full bg-cyan-400/40 blur-[1px] border border-white/20"
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-[#001833]/80 via-transparent to-transparent" />
          </div>
        );
      case 'paper':
        return (
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-4 left-4 right-4 bottom-4 bg-[#ddd6c4] rotate-[1.5deg] rounded-sm transform origin-center shadow-2xl -z-20 border border-black/10" />
            <div className="absolute top-6 left-6 right-6 bottom-6 bg-[#cfc7b5] rotate-[-1.5deg] rounded-sm transform origin-center shadow-2xl -z-30 border border-black/10" />
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/paper-fibers.png")' }} />
            {/* Coffee stain */}
            <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-[#3d2b1f]/10 rounded-full blur-3xl" />
            <div className="absolute top-10 left-10 w-20 h-20 border-2 border-[#3d2b1f]/5 rounded-full" />
          </div>
        );
      case 'editorial':
        return (
          <div className="absolute inset-0 bg-[#f5f0e8]">
            <div className="absolute top-0 bottom-0 left-20 w-[2px] bg-[#1a1a1a]/10" />
            <div className="absolute top-0 bottom-0 left-[21px] w-px bg-[#1a1a1a]/5" />
            <div className="absolute top-24 left-0 right-0 h-px bg-[#1a1a1a]/10" />
            <div className="absolute top-[97px] left-0 right-0 h-[2px] bg-[#1a1a1a]/5" />
            <div className="absolute bottom-16 left-12 transform -rotate-90 origin-left text-[11px] font-serif tracking-[0.3em] font-bold text-[#1a1a1a] opacity-40 uppercase">
              SLIDE AI // EDITORIAL // VOL. 24
            </div>
            <div className="absolute top-8 right-12 text-[10px] font-mono tracking-tighter opacity-30 text-[#1a1a1a]">
              PAGE_REF: {String(slideId).substring(0, 8)}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden rounded-lg z-0 ${theme.isDark ? 'bg-black' : 'bg-white'}`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${gradientClass}`} />
      <div className={`absolute inset-0 ${theme.pattern === 'none' ? '' : theme.pattern} opacity-[0.1]` } />
      {renderThemeElements()}
    </div>
  );
}

```

--- FILE: src\components\slides\BulletSlide.tsx ---
```tsx
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';
import * as LucideIcons from 'lucide-react';
import { Search } from 'lucide-react';
import { StockMediaSearch } from '../StockMediaSearch';
import { useState } from 'react';

interface SlideProps {
  slide: Slide;
}

export function BulletSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem, updateSlideIcon } = useSlideStore();
  const [showIconSearch, setShowIconSearch] = useState(false);
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  const BulletIcon = slide.icon ? (LucideIcons as any)[slide.icon] : null;

  return (
    <div className="p-10 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <EditableText
        as="h3"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-4xl md:text-5xl font-black mb-6 tracking-tight relative z-10 ${theme.titleColor}`}
      />
      <ul className={`${slide.content.length > 4 ? 'space-y-2' : 'space-y-4'} flex-grow flex flex-col justify-center max-w-5xl z-10`}>
        {slide.content.map((item, i) => (
          <li key={i} className={`flex items-start gap-4 group ${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} ${slide.content.length > 4 ? 'p-3' : 'p-4'} rounded-2xl transition-all duration-300 hover:bg-white/10 hover:translate-x-3 shadow-lg border border-white/5 relative`}>
            <div 
              onClick={() => setShowIconSearch(true)}
              className={`mt-1.5 w-6 h-6 rounded-lg bg-gradient-to-br ${theme.color} shadow-lg group-hover:scale-110 transition-all duration-300 flex-shrink-0 flex items-center justify-center cursor-pointer relative overflow-hidden group/icon`}
            >
              {BulletIcon ? (
                <BulletIcon className="w-4 h-4 text-white" />
              ) : (
                <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/icon:opacity-100 flex items-center justify-center transition-opacity">
                <Search className="w-3 h-3 text-white" />
              </div>
            </div>
            <EditableText
              as="p"
              initialValue={item}
              onSave={(val) => updateSlideContentItem(slide.id, i, val)}
              className={`text-2xl ${theme.bodyColor} w-full leading-relaxed font-medium ${selectedTemplate === 'aurora' || selectedTemplate === 'royale' ? 'font-dm-mono' : ''}`}
            />
          </li>
        ))}
      </ul>

      {showIconSearch && (
        <StockMediaSearch 
          onSelect={(url) => updateSlideIcon(slide.id, url)}
          onClose={() => setShowIconSearch(false)}
        />
      )}
    </div>
  );
}

```

--- FILE: src\components\slides\ChartSlide.tsx ---
```tsx
import { Check } from 'lucide-react';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { ChartEditor } from '../ChartEditor';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ChartSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-10 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <EditableText
        as="h3"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-4xl md:text-5xl font-black mb-6 tracking-tight relative z-10 ${theme.titleColor}`}
      />
      <div className={`${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} rounded-[2rem] p-6 mb-4 flex-grow flex flex-col justify-center border-white/10 relative group w-full overflow-visible shadow-2xl z-10`}>
         <div className={`absolute inset-0 ${theme.isDark ? 'bg-white/5' : 'bg-black/5'} rounded-[2rem] group-hover:opacity-80 transition-opacity`} />
        <div className={`absolute top-6 left-8 text-sm uppercase tracking-widest font-bold opacity-40 ${theme.bodyColor}`}>Data Analysis</div>
        <div className="mt-6">
          <ChartEditor slideId={slide.id} data={slide.chartData || []} gradientClass={theme.color} />
        </div>
      </div>
      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 z-10">
        {slide.content.map((item, i) => (
          <li key={i} className={`flex items-start gap-4 text-lg ${theme.bodyColor} ${theme.isDark ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'} p-5 rounded-2xl border hover:border-accent transition-all shadow-lg group`}>
            <Check className={`w-6 h-6 mt-0.5 text-white flex-shrink-0 bg-gradient-to-r ${theme.color} rounded-full p-1.5 shadow-xl group-hover:scale-110 transition-transform`} />
            <EditableText
              as="span"
              initialValue={item}
              onSave={(val) => updateSlideContentItem(slide.id, i, val)}
              className="w-full flex-1 font-medium"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

```

--- FILE: src\components\slides\ComparisonSlide.tsx ---
```tsx
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ComparisonSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-10 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <EditableText
        as="h3"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-4xl md:text-5xl font-black mb-6 text-center tracking-tight relative z-10 ${theme.titleColor}`}
      />
      <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-10 items-stretch max-w-6xl mx-auto w-full relative z-10 pb-4 overflow-y-auto scrollbar-none pr-2">
        <div className="hidden md:flex absolute left-1/2 top-[40%] -translate-x-1/2 w-14 h-14 rounded-full bg-black/60 items-center justify-center text-lg font-black text-white z-20 backdrop-blur-xl border border-white/10 shadow-2xl ring-4 ring-white/5 animate-pulse">
            VS
        </div>
        {slide.content.map((col, i) => (
          <div key={i} className={`glass p-10 rounded-[2.5rem] h-full border-t-[8px] relative overflow-hidden group hover:-translate-y-3 transition-all duration-500 shadow-xl hover:shadow-2xl flex flex-col ${i === 0 ? 'border-indigo-500' : 'border-rose-500'}`}>
            <div className={`absolute top-0 right-0 p-16 -m-16 rounded-full blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity duration-700 bg-gradient-to-br ${i === 0 ? 'from-indigo-500 to-purple-600' : 'from-rose-500 to-pink-600'}`} />
            <div className="flex items-center mb-8 relative z-10 shrink-0">
                <h4 className={`text-xl font-bold uppercase tracking-widest px-6 py-2 rounded-full ${i === 0 ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40' : 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40'}`}>
                    {i === 0 ? "Approach A" : "Approach B"}
                </h4>
            </div>
            <EditableText
              as="p"
              initialValue={col}
              onSave={(val) => updateSlideContentItem(slide.id, i, val)}
              className={`text-2xl ${theme.bodyColor} leading-relaxed relative z-10 border-none flex-grow font-bold overflow-y-auto scrollbar-none`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

```

--- FILE: src\components\slides\ConclusionSlide.tsx ---
```tsx
import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ConclusionSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-10 h-full flex flex-col items-center justify-center text-center relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      
      <motion.div 
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className={`w-20 h-20 rounded-full bg-gradient-to-br ${theme.color} flex items-center justify-center mb-6 shadow-xl z-10 animate-bounce`}
      >
        <Check className="w-12 h-12 text-white" />
      </motion.div>

      <EditableText
        as="h2"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-5xl md:text-7xl font-black mb-6 tracking-tight z-10 relative ${theme.titleColor} drop-shadow-md`}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl mt-8 z-10 relative overflow-y-auto scrollbar-none max-h-[50%] shrink-0 pr-2 pb-4">
        {slide.content.map((col, i) => (
          <div key={i} className={`${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} p-6 rounded-[2rem] h-full border border-white/10 relative overflow-hidden group hover:-translate-y-3 transition-all duration-500 shadow-xl flex flex-col`}>
            <div className={`absolute inset-0 bg-gradient-to-br ${theme.color} opacity-10 group-hover:opacity-20 transition-opacity`} />
            <EditableText
              as="p"
              initialValue={col}
              onSave={(val) => updateSlideContentItem(slide.id, i, val)}
              className={`text-2xl ${theme.bodyColor} leading-relaxed relative z-10 border-none flex-grow font-bold`}
            />
          </div>
        ))}
      </div>
      <div className={`mt-8 h-1 w-24 bg-gradient-to-r ${theme.color} rounded-full opacity-40 z-10`} />
    </div>
  );
}

```

--- FILE: src\components\slides\ContentSlide.tsx ---
```tsx
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ContentSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-10 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <EditableText
        as="h3"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-4xl md:text-5xl font-black mb-6 tracking-tight relative z-10 ${theme.titleColor}`}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 flex-grow items-stretch z-10">
        {slide.content.map((item, i) => (
          <div key={i} className={`${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : theme.isDark ? 'glass' : 'bg-black/5'} rounded-3xl p-6 flex flex-col justify-center hover:bg-black/10 transition-all duration-300 border ${theme.isDark ? 'border-white/5' : 'border-black/5'} relative overflow-hidden group shadow-xl`}>
             <div className={`absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b ${theme.color} opacity-40 group-hover:opacity-100 transition-opacity`} />
            <EditableText
              as="p"
              initialValue={item}
              onSave={(val) => updateSlideContentItem(slide.id, i, val)}
              className={`text-2xl ${theme.bodyColor} w-full leading-relaxed py-2 font-medium`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

```

--- FILE: src\components\slides\ImageSlide.tsx ---
```tsx
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { EditableImage } from '../EditableImage';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ImageSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-0 h-full flex relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <div className="flex-1 p-10 flex flex-col justify-center z-20">
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          className={`text-5xl font-black mb-6 tracking-tight ${theme.titleColor} drop-shadow-md`}
        />
        <ul className="space-y-3 flex flex-col justify-center">
          {slide.content.map((item, i) => (
            <li key={i} className={`flex items-start gap-4 group ${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} p-4 rounded-2xl border border-white/5 hover:border-white/20 hover:bg-white/10 transition-all duration-300 shadow-xl`}>
              <div className={`w-3.5 h-3.5 mt-2 rounded-full bg-gradient-to-r ${theme.color} flex-shrink-0 shadow-[0_0_10px_currentColor] group-hover:scale-125 transition-transform`} />
              <EditableText
                as="p"
                initialValue={item}
                onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                className={`text-xl ${theme.bodyColor} w-full leading-relaxed font-medium`}
              />
            </li>
          ))}
        </ul>
      </div>
      <div className="flex-1 relative overflow-hidden group">
        <div className={`absolute inset-0 bg-gradient-to-r ${selectedTemplate === 'light' ? 'from-white via-white/40' : 'from-black via-black/40'} to-transparent z-10 pointer-events-none`} />
        <EditableImage 
          slideId={slide.id} 
          imagePrompt={slide.imagePrompt} 
          image={slide.image} 
          icon={slide.icon}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
        />
      </div>
    </div>
  );
}

```

--- FILE: src\components\slides\index.ts ---
```ts
export * from './SimpleSlide';
export * from './QuizSlide';
export * from './TitleSlide';
export * from './BulletSlide';
export * from './ContentSlide';
export * from './ChartSlide';
export * from './ImageSlide';
export * from './ProcessSlide';
export * from './TimelineSlide';
export * from './ComparisonSlide';
export * from './PerspectiveSlide';
export * from './ConclusionSlide';
export * from './BackgroundDecor';
export * from './SlideTheme';

```

--- FILE: src\components\slides\PerspectiveSlide.tsx ---
```tsx
import { motion } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function PerspectiveSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-8 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
       
      <EditableText
        as="h3"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-4xl md:text-5xl font-black mb-4 tracking-tight text-center relative z-20 ${theme.titleColor} py-2`}
      />

      {/* Subtitle accent */}
      <div className="flex justify-center mb-4 z-10">
        <div className={`h-1 w-24 bg-gradient-to-r ${theme.color} rounded-full`} />
      </div>
      
      <div className="flex-grow flex items-center justify-center relative z-10" style={{ perspective: '1200px' }}>
        <div className="flex gap-6 items-center justify-center w-full max-w-5xl px-4">
          {slide.content.slice(0, 4).map((item, i) => {
            const total = Math.min(slide.content.length, 4);
            const mid = (total - 1) / 2;
            const offset = i - mid;
            const rotation = offset * 8;
            const translateZ = -Math.abs(offset) * 30;
            
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 60, rotateY: rotation * 2 }}
                animate={{ 
                  opacity: 1, 
                  y: 0,
                  rotateY: rotation,
                  z: translateZ,
                }}
                transition={{ 
                  delay: i * 0.15, 
                  duration: 0.6, 
                  ease: [0.22, 1, 0.36, 1] 
                }}
                whileHover={{ 
                  y: -16,
                  rotateY: 0,
                  z: 40,
                  scale: 1.04,
                  transition: { duration: 0.35, ease: 'easeOut' }
                }}
                className={`relative flex-1 min-w-0 max-w-[280px] ${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} rounded-3xl p-7 border border-white/10 shadow-2xl flex flex-col gap-5 cursor-pointer group overflow-hidden`}
                style={{ 
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Glow overlay on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${theme.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-3xl`} />
                
                {/* Number badge */}
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${theme.color} flex items-center justify-center text-lg font-black text-white shadow-lg group-hover:scale-110 group-hover:shadow-xl transition-all duration-300 relative z-10`}>
                  {String(i + 1).padStart(2, '0')}
                </div>
                
                {/* Content text */}
                <EditableText
                  as="p"
                  initialValue={item}
                  onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                  className={`text-base font-semibold leading-relaxed w-full relative z-10 ${theme.bodyColor}`}
                />
                
                {/* Bottom accent bar */}
                <div className={`h-1.5 w-10 bg-gradient-to-r ${theme.color} rounded-full opacity-30 group-hover:opacity-100 group-hover:w-full transition-all duration-500 mt-auto relative z-10`} />
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

```

--- FILE: src\components\slides\ProcessSlide.tsx ---
```tsx
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ProcessSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-10 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <EditableText
        as="h3"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-4xl md:text-5xl font-black mb-6 tracking-tight text-center relative z-10 ${theme.titleColor} ${selectedTemplate === 'royale' ? 'uppercase tracking-[6px]' : ''}`}
      />
      <div className="flex-grow overflow-y-auto scrollbar-none flex flex-col gap-8 max-w-4xl mx-auto w-full relative z-10 py-4 px-2">
        {slide.content.map((step, i) => (
          <div key={i} className="flex items-center gap-8 group relative">
            {i < slide.content.length - 1 && (
               <div className={`absolute left-8 top-16 w-1 h-[calc(100%+1rem)] bg-gradient-to-b ${theme.color} opacity-40 group-hover:opacity-100 transition-opacity duration-500 rounded-full`} />
            )}
            <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${theme.color} flex items-center justify-center text-2xl font-black shrink-0 shadow-xl group-hover:scale-110 transition-transform duration-300 z-10 text-white border-4 border-background ring-2 ring-transparent group-hover:ring-white/20 ${selectedTemplate === 'royale' ? 'font-dm-mono border-[#d4a843]' : ''}`}>
              {i + 1}
            </div>
            <div className={`${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} flex-grow p-6 rounded-2xl flex items-center border border-white/5 group-hover:border-white/20 transition-all duration-300 shadow-lg relative overflow-hidden hover:bg-white/10`}>
              <div className={`absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b ${theme.color} opacity-60 group-hover:opacity-100 transition-opacity duration-300`} />
              <EditableText
                as="span"
                initialValue={step}
                onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                className={`text-xl font-bold w-full ml-3 leading-relaxed ${theme.bodyColor}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

```

--- FILE: src\components\slides\QuizSlide.tsx ---
```tsx
import { useState } from 'react';
import { Check, XCircle, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function QuizSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  const question = slide.content[0] || 'Knowledge Check?';
  const options = slide.content.slice(1);
  const correctAnswer = slide.correctAnswer || 1;

  const handleOptionClick = (index: number) => {
    setSelectedOption(index + 1);
  };

  return (
    <div className="p-10 h-full flex flex-col items-center justify-center relative overflow-hidden text-center" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      
      <div className="z-10 w-full max-w-5xl flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${theme.color} flex items-center justify-center text-white shadow-xl animate-bounce mb-2`}>
                <HelpCircle className="w-8 h-8" />
            </div>
            <EditableText
              as="h3"
              initialValue={slide.title || 'Interactive Quiz'}
              onSave={(val) => updateSlideTitle(slide.id, val)}
              className={`text-4xl md:text-5xl font-black tracking-tight ${theme.titleColor} drop-shadow-md`}
            />
        </div>

        <div className={`${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} p-6 rounded-[2.5rem] border border-white/10 shadow-2xl w-full relative overflow-hidden group`}>
             <div className={`absolute left-0 top-0 w-2 h-full bg-gradient-to-b ${theme.color} opacity-40`} />
             <EditableText
               as="p"
               initialValue={question}
               onSave={(val) => updateSlideContentItem(slide.id, 0, val)}
               className={`text-2xl md:text-3xl font-bold leading-relaxed mb-10 ${theme.bodyColor} text-center`}
             />

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {options.map((option, i) => {
                    const isSelected = selectedOption === i + 1;
                    const isCorrect = i + 1 === correctAnswer;
                    const showResult = selectedOption !== null;
                    
                    let stateClass = 'border-white/5 hover:bg-white/10 hover:border-white/20';
                    if (showResult) {
                        if (isCorrect) stateClass = 'border-green-500/50 bg-green-500/10 text-green-400';
                        else if (isSelected) stateClass = 'border-red-500/50 bg-red-500/10 text-red-400';
                        else stateClass = 'opacity-50 border-white/5';
                    }

                    return (
                        <motion.button
                            key={i}
                            whileHover={!showResult ? { scale: 1.02 } : {}}
                            whileTap={!showResult ? { scale: 0.98 } : {}}
                            onClick={() => handleOptionClick(i)}
                            disabled={showResult}
                            className={`p-6 rounded-2xl border text-left flex items-center gap-4 transition-all duration-300 relative overflow-hidden group/opt ${stateClass}`}
                        >
                            <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center font-bold text-lg border ${isSelected ? 'bg-white text-black' : 'border-white/20 text-white/60'}`}>
                                {String.fromCharCode(65 + i)}
                            </div>
                            <EditableText
                              as="span"
                              initialValue={option}
                              onSave={(val) => updateSlideContentItem(slide.id, i + 1, val)}
                              className={`text-lg font-medium w-full ${showResult && isCorrect ? 'text-green-400' : showResult && isSelected ? 'text-red-400' : theme.bodyColor}`}
                            />
                            
                            <AnimatePresence>
                                {showResult && isCorrect && (
                                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute right-4">
                                        <Check className="w-6 h-6 text-green-500" />
                                    </motion.div>
                                )}
                                {showResult && isSelected && !isCorrect && (
                                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute right-4">
                                        <XCircle className="w-6 h-6 text-red-500" />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.button>
                    );
                })}
             </div>
        </div>

        {selectedOption !== null && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-xl font-bold">
                {selectedOption === correctAnswer ? (
                    <span className="text-green-400 flex items-center gap-2 bg-green-500/10 px-6 py-2 rounded-full border border-green-500/20">
                        <Check className="w-5 h-5" /> Correct! Great job.
                    </span>
                ) : (
                    <span className="text-red-400 flex items-center gap-2 bg-red-500/10 px-6 py-2 rounded-full border border-red-500/20">
                        <XCircle className="w-5 h-5" /> That's not quite it. Keep learning!
                    </span>
                )}
            </motion.div>
        )}
      </div>
    </div>
  );
}

```

--- FILE: src\components\slides\SimpleSlide.tsx ---
```tsx
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function SimpleSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-10 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <EditableText
        as="h3"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-4xl md:text-5xl font-black mb-6 tracking-tight relative z-10 ${theme.titleColor}`}
      />
      <EditableText
        as="p"
        initialValue={slide.content.join(' ')}
        onSave={(val) => updateSlideContentItem(slide.id, 0, val)}
        className={`text-2xl ${theme.bodyColor} leading-relaxed flex-grow z-10 font-light`}
      />
    </div>
  );
}

```

--- FILE: src\components\slides\SlideTheme.ts ---
```ts
export interface Theme {
  color: string;
  font: string;
  pattern: string;
  accent: string;
  titleColor: string;
  bodyColor: string;
  isDark: boolean;
}

export const themes: Record<string, Theme> = {
  aurora: { 
    color: 'from-[#0d0221] via-[#1a0533] to-[#0a1628]', 
    font: "'Times New Roman', serif", 
    pattern: 'pattern-grain',
    accent: '#7b2ff7',
    titleColor: 'text-white',
    bodyColor: 'text-white/80',
    isDark: true
  },
  royale: { 
    color: 'from-[#08080a] to-[#08080a]', 
    font: "'Times New Roman', serif", 
    pattern: 'none',
    accent: '#d4a843',
    titleColor: 'text-[#e8d9b0]',
    bodyColor: 'text-[#e8d9b0]/90',
    isDark: true
  },
  editorial: { 
    color: 'from-[#f5f0e8] to-[#f5f0e0]', 
    font: "'Times New Roman', serif", 
    pattern: 'pattern-academic',
    accent: '#1a1a1a',
    titleColor: 'text-[#1a1a1a]',
    bodyColor: 'text-[#2d2d2d]',
    isDark: false
  },
  ocean: { 
    color: 'from-[#000810] via-[#001833] to-[#000810]', 
    font: "'Times New Roman', serif", 
    pattern: 'none',
    accent: '#00ffc8',
    titleColor: 'text-[#00ffc8]',
    bodyColor: 'text-white/90',
    isDark: true
  },
  paper: { 
    color: 'from-[#f4ede4] to-[#e8e0d0]', 
    font: "'Times New Roman', serif", 
    pattern: 'none',
    accent: '#3d2b1f',
    titleColor: 'text-[#3d2b1f]',
    bodyColor: 'text-[#4a3728]',
    isDark: false
  },
  holo: { 
    color: 'from-[#030308] to-[#030308]', 
    font: "'Times New Roman', serif", 
    pattern: 'pattern-holographic',
    accent: '#ff0080',
    titleColor: 'text-white',
    bodyColor: 'text-white/90',
    isDark: true
  },
  cinema: { 
    color: 'from-[#050005] to-[#050005]', 
    font: "'Times New Roman', serif", 
    pattern: 'none',
    accent: '#dc143c',
    titleColor: 'text-white',
    bodyColor: 'text-white/80',
    isDark: true
  },
  arctic: { 
    color: 'from-[#f8fafc] to-[#f1f5f9]', 
    font: "'Times New Roman', serif", 
    pattern: 'pattern-grid-blue',
    accent: '#0055cc',
    titleColor: 'text-[#0a1628]',
    bodyColor: 'text-[#1e293b]',
    isDark: false
  },
  dusk: { 
    color: 'from-[#1a0d00] via-[#2d1200] to-[#1a0c20]', 
    font: "'Times New Roman', serif", 
    pattern: 'none',
    accent: '#e8720c',
    titleColor: 'text-white',
    bodyColor: 'text-white/90',
    isDark: true
  }
};

```

--- FILE: src\components\slides\TimelineSlide.tsx ---
```tsx
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function TimelineSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-10 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <EditableText
        as="h3"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-4xl md:text-5xl font-black mb-6 tracking-tight relative z-10 ${theme.titleColor}`}
      />
      <div className="relative flex-grow overflow-y-auto scrollbar-none flex flex-col pl-10 max-w-5xl py-4 pb-12">
        <div className={`absolute left-[47px] top-6 bottom-6 w-1.5 flex flex-col gap-1 z-10`}>
            <div className={`w-full h-full bg-gradient-to-b ${theme.color} opacity-40 rounded-full`} />
        </div>
        <div className="space-y-10">
          {slide.content.map((item, i) => (
            <div key={i} className="relative flex items-center gap-10 group z-20">
              <div className={`absolute -left-[54px] w-7 h-7 rounded-full bg-gradient-to-r ${theme.color} ring-[6px] ring-background shadow-lg z-10 group-hover:scale-150 transition-transform duration-500 ease-out animate-pulse`} />
              <div className={`${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} p-8 rounded-2xl w-full border border-white/5 group-hover:border-white/20 group-hover:translate-x-3 transition-all duration-500 shadow-md hover:bg-white/5`}>
                <EditableText
                  as="p"
                  initialValue={item}
                  onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                  className={`text-xl leading-relaxed w-full font-bold ${theme.bodyColor}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

```

--- FILE: src\components\slides\TitleSlide.tsx ---
```tsx
import { motion } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function TitleSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8 relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: 100 }}
        className={`h-1.5 bg-gradient-to-r ${theme.color} rounded-full mb-6 relative z-10`} 
      />
      <EditableText
        as="h2"
        initialValue={slide.title || 'Presentation Title'}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-5xl md:text-7xl font-black mb-4 ${theme.titleColor} w-full text-center z-10 relative leading-tight py-2 drop-shadow-sm ${selectedTemplate === 'royale' ? 'uppercase tracking-[8px]' : ''}`}
      />
      <div className="flex flex-col items-center w-full max-w-4xl gap-4 mt-6 z-10 relative">
        {slide.content.map((line, i) => (
          <EditableText
            key={i}
            as="p"
            initialValue={line}
            onSave={(val) => updateSlideContentItem(slide.id, i, val)}
            className={`text-2xl ${selectedTemplate === 'aurora' ? 'text-white/60 font-dm-mono tracking-[2px]' : selectedTemplate === 'royale' ? 'text-[#e8d9b0]/80 font-dm-mono tracking-[4px] uppercase' : theme.bodyColor} w-full text-center leading-relaxed font-medium`}
          />
        ))}
      </div>
    </div>
  );
}

```

--- FILE: src\components\SlideWrapper.tsx ---
```tsx
import React, { useState, useEffect, useRef } from 'react';

interface SlideWrapperProps {
  children: React.ReactNode;
}

export function SlideWrapper({ children }: SlideWrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const { clientWidth, clientHeight } = containerRef.current;
      const baseWidth = 1200; // Standard base width for scaling
      const baseHeight = 675; // 16:9 aspect ratio
      
      const scaleX = clientWidth / baseWidth;
      const scaleY = clientHeight / baseHeight;
      const newScale = Math.min(scaleX, scaleY);
      
      setScale(newScale);
    };

    const resizeObserver = new ResizeObserver(updateScale);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    updateScale();
    return () => resizeObserver.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden flex items-center justify-center p-4">
      <div 
        className="bg-background shadow-2xl overflow-hidden"
        style={{ 
          width: '1200px', 
          height: '675px', 
          transform: `scale(${scale * 0.95})`, // 0.95 to add a small margin
          transformOrigin: 'center center',
          flexShrink: 0
        }}
      >
        {children}
      </div>
    </div>
  );
}

```

--- FILE: src\components\SortableThumbnail.tsx ---
```tsx
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Slide as StoreSlide } from '../store/slideStore';

interface SortableThumbnailProps {
  slide: StoreSlide;
  index: number;
  isActive: boolean;
  onClick: () => void;
}

export function SortableThumbnail({ slide, index, isActive, onClick }: SortableThumbnailProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: slide.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 0,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={`flex-shrink-0 w-24 h-16 rounded-lg border overflow-hidden transition-all relative group cursor-pointer ${isActive
        ? 'border-violet-500 ring-2 ring-violet-500/20 shadow-lg scale-105'
        : 'border-white/10 hover:border-violet-500/30'
        }`}
    >
      <div className="w-full h-full bg-card/80 backdrop-blur-sm flex flex-col items-center justify-center text-[10px] text-muted-foreground p-1">
        <span className="font-bold text-violet-400 mb-1">Slide {index + 1}</span>
        <span className="line-clamp-1 opacity-60 text-center px-1">{slide.title}</span>
      </div>
      {isActive && (
        <div className="absolute inset-0 bg-violet-500/5 pointer-events-none" />
      )}
    </div>
  );
}

```

--- FILE: src\components\StockMediaSearch.tsx ---
```tsx
import { useState, useEffect } from 'react';
import { Search, Image as ImageIcon, X, Check, Star } from 'lucide-react';
import * as LucideIcons from 'lucide-react';

interface StockMediaSearchProps {
  onSelect: (url: string, type: 'image' | 'icon') => void;
  onClose: () => void;
  initialQuery?: string;
}

const COMMON_CATEGORIES = [
  'Technology', 'Business', 'Abstract', 'Nature', 'Architecture', 'Teamwork', 'Innovation'
];

// Curated high-quality Unsplash IDs for common presentation topics
const CURATED_IMAGES = [
  { id: '1518770660439-4636190af475', title: 'Circuit Board', category: 'Technology' },
  { id: '1488590528505-98d2b595844a', title: 'Laptop', category: 'Technology' },
  { id: '1451187580459-43490279c0fa', title: 'Earth from Space', category: 'Technology' },
  { id: '1550751827-4bd374c3f58b', title: 'Cyber Security', category: 'Technology' },
  { id: '1486406146926-c627a92ad1ab', title: 'Skyscraper', category: 'Business' },
  { id: '1454165833222-d1d2265f7705', title: 'Meeting', category: 'Business' },
  { id: '1507679799987-c7377f5da5b2', title: 'Networking', category: 'Business' },
  { id: '1522202176988-66273c2fd55f', title: 'Collaboration', category: 'Teamwork' },
  { id: '1504384308090-c894fdcc538d', title: 'Workspace', category: 'Business' },
  { id: '1557683316-973673baf926', title: 'Gradient Abstract', category: 'Abstract' },
  { id: '1579546929518-9e396f3cc809', title: 'Mesh Gradient', category: 'Abstract' },
  { id: '1464822759023-fed622ff2c3b', title: 'Mountains', category: 'Nature' },
  { id: '1470770841072-f978cf4d019e', title: 'Landscape', category: 'Nature' },
];

export function StockMediaSearch({ onSelect, onClose, initialQuery = '' }: StockMediaSearchProps) {
  const [activeTab, setActiveTab] = useState<'images' | 'icons'>('images');
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [filteredImages, setFilteredImages] = useState(CURATED_IMAGES);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  // For icons, we'll list common ones
  const commonIcons = [
    'Rocket', 'Target', 'Zap', 'Shield', 'Globe', 'Cpu', 'Brain', 'Users', 
    'LineChart', 'BarChart', 'PieChart', 'Clock', 'Mail', 'Smartphone',
    'Database', 'Cloud', 'Layers', 'Code', 'Terminal', 'Briefcase'
  ];

  useEffect(() => {
    if (activeTab === 'images') {
      const filtered = CURATED_IMAGES.filter(img => 
        img.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        img.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredImages(filtered);
    }
  }, [searchQuery, activeTab]);

  const handleSelect = (url: string) => {
    setSelectedItem(url);
    onSelect(url, activeTab === 'images' ? 'image' : 'icon');
    setTimeout(onClose, 300);
  };

  const getUnsplashUrl = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=800`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
      
      {/* Modal */}
      <div className="relative w-full max-w-4xl bg-[#0f1117] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-violet-400 fill-violet-400" />
              Stock Media
            </h2>
            <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 ml-4">
              <button 
                onClick={() => setActiveTab('images')}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'images' ? 'bg-violet-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'}`}
              >
                Images
              </button>
              <button 
                onClick={() => setActiveTab('icons')}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'icons' ? 'bg-violet-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'}`}
              >
                Icons
              </button>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-zinc-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-6 bg-white/[0.02]">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500 group-focus-within:text-violet-400 transition-colors" />
            <input 
              type="text"
              placeholder={`Search ${activeTab === 'images' ? 'stock images...' : 'icons...'}`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all"
            />
          </div>
          
          {activeTab === 'images' && (
            <div className="flex flex-wrap gap-2 mt-4">
              {COMMON_CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSearchQuery(cat)}
                  className="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs text-zinc-400 hover:bg-white/10 hover:text-white transition-all"
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-grow overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          {activeTab === 'images' ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {filteredImages.map((img: any) => (
                <div 
                  key={img.id}
                  onClick={() => handleSelect(getUnsplashUrl(img.id))}
                  className={`group relative aspect-video rounded-2xl overflow-hidden cursor-pointer border-2 transition-all ${selectedItem === getUnsplashUrl(img.id) ? 'border-violet-500 scale-[0.98]' : 'border-transparent hover:border-white/20'}`}
                >
                  <img 
                    src={getUnsplashUrl(img.id)} 
                    alt={img.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                    <span className="text-white text-xs font-bold">{img.title}</span>
                    <span className="text-zinc-400 text-[10px]">{img.category}</span>
                  </div>
                  {selectedItem === getUnsplashUrl(img.id) && (
                    <div className="absolute inset-0 bg-violet-600/40 flex items-center justify-center">
                      <Check className="w-10 h-10 text-white" />
                    </div>
                  )}
                </div>
              ))}
              {filteredImages.length === 0 && (
                <div className="col-span-full py-20 flex flex-col items-center justify-center text-zinc-500">
                  <ImageIcon className="w-12 h-12 mb-4 opacity-20" />
                  <p>No images matching your search</p>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
              {commonIcons
                .filter(name => name.toLowerCase().includes(searchQuery.toLowerCase()))
                .map(name => {
                  const IconComp = (LucideIcons as any)[name];
                  if (!IconComp) return null;
                  return (
                    <div 
                      key={name}
                      onClick={() => handleSelect(name)}
                      className={`aspect-square rounded-2xl bg-white/5 border transition-all cursor-pointer flex flex-col items-center justify-center p-4 group ${selectedItem === name ? 'border-violet-500 bg-violet-500/20' : 'border-white/5 hover:border-white/20 hover:bg-white/10'}`}
                    >
                      <IconComp className={`w-8 h-8 ${selectedItem === name ? 'text-white' : 'text-zinc-400 group-hover:text-white'} transition-colors`} />
                      <span className="mt-2 text-[10px] text-zinc-500 group-hover:text-zinc-300 transition-colors uppercase font-bold tracking-tighter truncate w-full text-center">
                        {name}
                      </span>
                    </div>
                  );
                })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/5 bg-white/5 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-2 rounded-xl text-zinc-400 hover:text-white transition-colors text-sm font-medium"
          >
            Cancel
          </button>
          <button 
            disabled={!selectedItem}
            className={`px-8 py-2 rounded-xl text-sm font-bold transition-all ${selectedItem ? 'bg-violet-600 text-white shadow-lg hover:bg-violet-500 hover:scale-105 active:scale-95' : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'}`}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

```

--- FILE: src\components\ThemeSwitcher.tsx ---
```tsx
import { Palette, Check, Sparkles } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { templates } from '@/constants';
import { useSlideStore } from '@/store/slideStore';
import { motion } from 'framer-motion';

export function ThemeSwitcher() {
  const { selectedTemplate, setSelectedTemplate, savePresentation } = useSlideStore();

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    savePresentation();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="h-9 px-3 text-xs font-bold border-white/10 hover:border-violet-500/30 transition-all gap-2 group bg-black/40 backdrop-blur-md shadow-lg shadow-violet-500/5"
        >
          <Palette className="w-4 h-4 text-violet-400 group-hover:rotate-12 transition-transform" />
          <span>Theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="w-80 glass bg-black/95 border-white/10 backdrop-blur-2xl p-2 max-h-[80vh] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10"
      >
        <DropdownMenuLabel className="flex items-center gap-2 px-3 py-2">
          <Sparkles className="w-4 h-4 text-violet-400" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-violet-400">Premium Templates</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-white/5" />
        
        <div className="grid grid-cols-1 gap-1 py-1">
          {templates.map((template) => (
            <DropdownMenuItem 
              key={template.id}
              onClick={() => handleTemplateChange(template.id)}
              className={`flex flex-col items-start gap-2 p-3 rounded-xl cursor-pointer transition-all ${
                selectedTemplate === template.id 
                  ? 'bg-violet-500/10 border border-violet-500/30' 
                  : 'hover:bg-white/5 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-violet-400 bg-white/5 border border-white/10 ${
                    selectedTemplate === template.id ? 'border-violet-500/50' : ''
                  }`}>
                    {template.icon}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-white tracking-tight">{template.name}</span>
                    <span className="text-[10px] text-white/40 font-medium line-clamp-1">{template.description}</span>
                  </div>
                </div>
                {selectedTemplate === template.id && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-5 h-5 rounded-full bg-violet-600 flex items-center justify-center"
                  >
                    <Check className="w-3 h-3 text-white" />
                  </motion.div>
                )}
              </div>
              
              {/* Visual Preview Bar */}
              <div className="w-full h-8 rounded-lg overflow-hidden flex border border-white/5 mt-1">
                <div className={`flex-1 ${template.preview}`} />
                <div className="w-1/3 bg-white/5 flex flex-col justify-center px-2 gap-1">
                  <div className="h-1 w-full bg-white/20 rounded-full" />
                  <div className="h-1 w-2/3 bg-white/10 rounded-full" />
                </div>
              </div>
            </DropdownMenuItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

```

--- FILE: src\components\ui\accordion.tsx ---
```tsx
import * as React from "react"
import * as AccordionPrimitive from "@radix-ui/react-accordion"
import { ChevronDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function Accordion({
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} />
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("border-b last:border-b-0", className)}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "focus-visible:border-ring focus-visible:ring-ring/50 flex flex-1 items-start justify-between gap-4 rounded-md py-4 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&[data-state=open]>svg]:rotate-180",
          className
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon className="text-muted-foreground pointer-events-none size-4 shrink-0 translate-y-0.5 transition-transform duration-200" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden text-sm"
      {...props}
    >
      <div className={cn("pt-0 pb-4", className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }

```

--- FILE: src\components\ui\alert-dialog.tsx ---
```tsx
import * as React from "react"
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

function AlertDialog({
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Root>) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

function AlertDialogTrigger({
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Trigger>) {
  return (
    <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
  )
}

function AlertDialogPortal({
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Portal>) {
  return (
    <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
  )
}

function AlertDialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Overlay>) {
  return (
    <AlertDialogPrimitive.Overlay
      data-slot="alert-dialog-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogContent({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Content>) {
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        className={cn(
          "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 sm:max-w-lg",
          className
        )}
        {...props}
      />
    </AlertDialogPortal>
  )
}

function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...props}
    />
  )
}

function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn("text-lg font-semibold", className)}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

function AlertDialogAction({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Action>) {
  return (
    <AlertDialogPrimitive.Action
      className={cn(buttonVariants(), className)}
      {...props}
    />
  )
}

function AlertDialogCancel({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Cancel>) {
  return (
    <AlertDialogPrimitive.Cancel
      className={cn(buttonVariants({ variant: "outline" }), className)}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
}

```

--- FILE: src\components\ui\alert.tsx ---
```tsx
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const alertVariants = cva(
  "relative w-full rounded-lg border px-4 py-3 text-sm grid has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] grid-cols-[0_1fr] has-[>svg]:gap-x-3 gap-y-0.5 items-start [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        destructive:
          "text-destructive bg-card [&>svg]:text-current *:data-[slot=alert-description]:text-destructive/90",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "col-start-2 line-clamp-1 min-h-4 font-medium tracking-tight",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-muted-foreground col-start-2 grid justify-items-start gap-1 text-sm [&_p]:leading-relaxed",
        className
      )}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription }

```

--- FILE: src\components\ui\aspect-ratio.tsx ---
```tsx
"use client"

import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio"

function AspectRatio({
  ...props
}: React.ComponentProps<typeof AspectRatioPrimitive.Root>) {
  return <AspectRatioPrimitive.Root data-slot="aspect-ratio" {...props} />
}

export { AspectRatio }

```

--- FILE: src\components\ui\avatar.tsx ---
```tsx
import * as React from "react"
import * as AvatarPrimitive from "@radix-ui/react-avatar"

import { cn } from "@/lib/utils"

function Avatar({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(
        "relative flex size-8 shrink-0 overflow-hidden rounded-full",
        className
      )}
      {...props}
    />
  )
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full", className)}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "bg-muted flex size-full items-center justify-center rounded-full",
        className
      )}
      {...props}
    />
  )
}

export { Avatar, AvatarImage, AvatarFallback }

```

--- FILE: src\components\ui\badge.tsx ---
```tsx
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive:
          "border-transparent bg-destructive text-white [a&]:hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span"

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }

```

--- FILE: src\components\ui\breadcrumb.tsx ---
```tsx
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { ChevronRight, MoreHorizontal } from "lucide-react"

import { cn } from "@/lib/utils"

function Breadcrumb({ ...props }: React.ComponentProps<"nav">) {
  return <nav aria-label="breadcrumb" data-slot="breadcrumb" {...props} />
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "text-muted-foreground flex flex-wrap items-center gap-1.5 text-sm break-words sm:gap-2.5",
        className
      )}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    />
  )
}

function BreadcrumbLink({
  asChild,
  className,
  ...props
}: React.ComponentProps<"a"> & {
  asChild?: boolean
}) {
  const Comp = asChild ? Slot : "a"

  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn("hover:text-foreground transition-colors", className)}
      {...props}
    />
  )
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn("text-foreground font-normal", className)}
      {...props}
    />
  )
}

function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("[&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  )
}

function BreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontal className="size-4" />
      <span className="sr-only">More</span>
    </span>
  )
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
}

```

--- FILE: src\components\ui\button-group.tsx ---
```tsx
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"

const buttonGroupVariants = cva(
  "flex w-fit items-stretch [&>*]:focus-visible:z-10 [&>*]:focus-visible:relative [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-md has-[>[data-slot=button-group]]:gap-2",
  {
    variants: {
      orientation: {
        horizontal:
          "[&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none",
        vertical:
          "flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
)

function ButtonGroup({
  className,
  orientation,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

function ButtonGroupText({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & {
  asChild?: boolean
}) {
  const Comp = asChild ? Slot : "div"

  return (
    <Comp
      className={cn(
        "bg-muted flex items-center gap-2 rounded-md border px-4 text-sm font-medium shadow-xs [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "bg-input relative !m-0 self-stretch data-[orientation=vertical]:h-auto",
        className
      )}
      {...props}
    />
  )
}

export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
}

```

--- FILE: src\components\ui\button.tsx ---
```tsx
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }

```

--- FILE: src\components\ui\calendar.tsx ---
```tsx
"use client"

import * as React from "react"
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react"
import {
  DayPicker,
  getDefaultClassNames,
  type DayButton,
} from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
}) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "bg-background group/calendar p-3 [--cell-size:--spacing(8)] [[data-slot=card-content]_&]:bg-transparent [[data-slot=popover-content]_&]:bg-transparent",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString("default", { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "flex gap-4 flex-col md:flex-row relative",
          defaultClassNames.months
        ),
        month: cn("flex flex-col w-full gap-4", defaultClassNames.month),
        nav: cn(
          "flex items-center gap-1 w-full absolute top-0 inset-x-0 justify-between",
          defaultClassNames.nav
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) aria-disabled:opacity-50 p-0 select-none",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) aria-disabled:opacity-50 p-0 select-none",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          "flex items-center justify-center h-(--cell-size) w-full px-(--cell-size)",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "w-full flex items-center text-sm font-medium justify-center h-(--cell-size) gap-1.5",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          "relative has-focus:border-ring border border-input shadow-xs has-focus:ring-ring/50 has-focus:ring-[3px] rounded-md",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn(
          "absolute bg-popover inset-0 opacity-0",
          defaultClassNames.dropdown
        ),
        caption_label: cn(
          "select-none font-medium",
          captionLayout === "label"
            ? "text-sm"
            : "rounded-md pl-2 pr-1 flex items-center gap-1 text-sm h-8 [&>svg]:text-muted-foreground [&>svg]:size-3.5",
          defaultClassNames.caption_label
        ),
        table: "w-full border-collapse",
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "text-muted-foreground rounded-md flex-1 font-normal text-[0.8rem] select-none",
          defaultClassNames.weekday
        ),
        week: cn("flex w-full mt-2", defaultClassNames.week),
        week_number_header: cn(
          "select-none w-(--cell-size)",
          defaultClassNames.week_number_header
        ),
        week_number: cn(
          "text-[0.8rem] select-none text-muted-foreground",
          defaultClassNames.week_number
        ),
        day: cn(
          "relative w-full h-full p-0 text-center [&:last-child[data-selected=true]_button]:rounded-r-md group/day aspect-square select-none",
          props.showWeekNumber
            ? "[&:nth-child(2)[data-selected=true]_button]:rounded-l-md"
            : "[&:first-child[data-selected=true]_button]:rounded-l-md",
          defaultClassNames.day
        ),
        range_start: cn(
          "rounded-l-md bg-accent",
          defaultClassNames.range_start
        ),
        range_middle: cn("rounded-none", defaultClassNames.range_middle),
        range_end: cn("rounded-r-md bg-accent", defaultClassNames.range_end),
        today: cn(
          "bg-accent text-accent-foreground rounded-md data-[selected=true]:rounded-none",
          defaultClassNames.today
        ),
        outside: cn(
          "text-muted-foreground aria-selected:text-muted-foreground",
          defaultClassNames.outside
        ),
        disabled: cn(
          "text-muted-foreground opacity-50",
          defaultClassNames.disabled
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          )
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return (
              <ChevronLeftIcon className={cn("size-4", className)} {...props} />
            )
          }

          if (orientation === "right") {
            return (
              <ChevronRightIcon
                className={cn("size-4", className)}
                {...props}
              />
            )
          }

          return (
            <ChevronDownIcon className={cn("size-4", className)} {...props} />
          )
        },
        DayButton: CalendarDayButton,
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-(--cell-size) items-center justify-center text-center">
                {children}
              </div>
            </td>
          )
        },
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames()

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground data-[range-middle=true]:bg-accent data-[range-middle=true]:text-accent-foreground data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-ring/50 dark:hover:text-accent-foreground flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 leading-none font-normal group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-[3px] data-[range-end=true]:rounded-md data-[range-end=true]:rounded-r-md data-[range-middle=true]:rounded-none data-[range-start=true]:rounded-md data-[range-start=true]:rounded-l-md [&>span]:text-xs [&>span]:opacity-70",
        defaultClassNames.day,
        className
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }

```

--- FILE: src\components\ui\card.tsx ---
```tsx
import * as React from "react"

import { cn } from "@/lib/utils"

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("leading-none font-semibold", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-6", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6 [.border-t]:pt-6", className)}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}

```

--- FILE: src\components\ui\carousel.tsx ---
```tsx
import * as React from "react"
import useEmblaCarousel, {
  type UseEmblaCarouselType,
} from "embla-carousel-react"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
type CarouselOptions = UseCarouselParameters[0]
type CarouselPlugin = UseCarouselParameters[1]

type CarouselProps = {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  orientation?: "horizontal" | "vertical"
  setApi?: (api: CarouselApi) => void
}

type CarouselContextProps = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  api: ReturnType<typeof useEmblaCarousel>[1]
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
} & CarouselProps

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />")
  }

  return context
}

function Carousel({
  orientation = "horizontal",
  opts,
  setApi,
  plugins,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & CarouselProps) {
  const [carouselRef, api] = useEmblaCarousel(
    {
      ...opts,
      axis: orientation === "horizontal" ? "x" : "y",
    },
    plugins
  )
  const [canScrollPrev, setCanScrollPrev] = React.useState(false)
  const [canScrollNext, setCanScrollNext] = React.useState(false)

  const onSelect = React.useCallback((api: CarouselApi) => {
    if (!api) return
    setCanScrollPrev(api.canScrollPrev())
    setCanScrollNext(api.canScrollNext())
  }, [])

  const scrollPrev = React.useCallback(() => {
    api?.scrollPrev()
  }, [api])

  const scrollNext = React.useCallback(() => {
    api?.scrollNext()
  }, [api])

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault()
        scrollPrev()
      } else if (event.key === "ArrowRight") {
        event.preventDefault()
        scrollNext()
      }
    },
    [scrollPrev, scrollNext]
  )

  React.useEffect(() => {
    if (!api || !setApi) return
    setApi(api)
  }, [api, setApi])

  React.useEffect(() => {
    if (!api) return
    onSelect(api)
    api.on("reInit", onSelect)
    api.on("select", onSelect)

    return () => {
      api?.off("select", onSelect)
    }
  }, [api, onSelect])

  return (
    <CarouselContext.Provider
      value={{
        carouselRef,
        api: api,
        opts,
        orientation:
          orientation || (opts?.axis === "y" ? "vertical" : "horizontal"),
        scrollPrev,
        scrollNext,
        canScrollPrev,
        canScrollNext,
      }}
    >
      <div
        onKeyDownCapture={handleKeyDown}
        className={cn("relative", className)}
        role="region"
        aria-roledescription="carousel"
        data-slot="carousel"
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

function CarouselContent({ className, ...props }: React.ComponentProps<"div">) {
  const { carouselRef, orientation } = useCarousel()

  return (
    <div
      ref={carouselRef}
      className="overflow-hidden"
      data-slot="carousel-content"
    >
      <div
        className={cn(
          "flex",
          orientation === "horizontal" ? "-ml-4" : "-mt-4 flex-col",
          className
        )}
        {...props}
      />
    </div>
  )
}

function CarouselItem({ className, ...props }: React.ComponentProps<"div">) {
  const { orientation } = useCarousel()

  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-item"
      className={cn(
        "min-w-0 shrink-0 grow-0 basis-full",
        orientation === "horizontal" ? "pl-4" : "pt-4",
        className
      )}
      {...props}
    />
  )
}

function CarouselPrevious({
  className,
  variant = "outline",
  size = "icon",
  ...props
}: React.ComponentProps<typeof Button>) {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel()

  return (
    <Button
      data-slot="carousel-previous"
      variant={variant}
      size={size}
      className={cn(
        "absolute size-8 rounded-full",
        orientation === "horizontal"
          ? "top-1/2 -left-12 -translate-y-1/2"
          : "-top-12 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      {...props}
    >
      <ArrowLeft />
      <span className="sr-only">Previous slide</span>
    </Button>
  )
}

function CarouselNext({
  className,
  variant = "outline",
  size = "icon",
  ...props
}: React.ComponentProps<typeof Button>) {
  const { orientation, scrollNext, canScrollNext } = useCarousel()

  return (
    <Button
      data-slot="carousel-next"
      variant={variant}
      size={size}
      className={cn(
        "absolute size-8 rounded-full",
        orientation === "horizontal"
          ? "top-1/2 -right-12 -translate-y-1/2"
          : "-bottom-12 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      disabled={!canScrollNext}
      onClick={scrollNext}
      {...props}
    >
      <ArrowRight />
      <span className="sr-only">Next slide</span>
    </Button>
  )
}

export {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
}

```

--- FILE: src\components\ui\chart.tsx ---
```tsx
"use client"

import * as React from "react"
import * as RechartsPrimitive from "recharts"

import { cn } from "@/lib/utils"

// Format: { THEME_NAME: CSS_SELECTOR }
const THEMES = { light: "", dark: ".dark" } as const

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode
    icon?: React.ComponentType
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  )
}

type ChartContextProps = {
  config: ChartConfig
}

const ChartContext = React.createContext<ChartContextProps | null>(null)

function useChart() {
  const context = React.useContext(ChartContext)

  if (!context) {
    throw new Error("useChart must be used within a <ChartContainer />")
  }

  return context
}

function ChartContainer({
  id,
  className,
  children,
  config,
  ...props
}: React.ComponentProps<"div"> & {
  config: ChartConfig
  children: React.ComponentProps<
    typeof RechartsPrimitive.ResponsiveContainer
  >["children"]
}) {
  const uniqueId = React.useId()
  const chartId = `chart-${id || uniqueId.replace(/:/g, "")}`

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        className={cn(
          "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border flex aspect-video justify-center text-xs [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden",
          className
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <RechartsPrimitive.ResponsiveContainer>
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
}

const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  const colorConfig = Object.entries(config).filter(
    ([, config]) => config.theme || config.color
  )

  if (!colorConfig.length) {
    return null
  }

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: Object.entries(THEMES)
          .map(
            ([theme, prefix]) => `
${prefix} [data-chart=${id}] {
${colorConfig
  .map(([key, itemConfig]) => {
    const color =
      itemConfig.theme?.[theme as keyof typeof itemConfig.theme] ||
      itemConfig.color
    return color ? `  --color-${key}: ${color};` : null
  })
  .join("\n")}
}
`
          )
          .join("\n"),
      }}
    />
  )
}

const ChartTooltip = RechartsPrimitive.Tooltip

function ChartTooltipContent({
  active,
  payload,
  className,
  indicator = "dot",
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  color,
  nameKey,
  labelKey,
}: React.ComponentProps<typeof RechartsPrimitive.Tooltip> &
  React.ComponentProps<"div"> & {
    hideLabel?: boolean
    hideIndicator?: boolean
    indicator?: "line" | "dot" | "dashed"
    nameKey?: string
    labelKey?: string
  }) {
  const { config } = useChart()

  const tooltipLabel = React.useMemo(() => {
    if (hideLabel || !payload?.length) {
      return null
    }

    const [item] = payload
    const key = `${labelKey || item?.dataKey || item?.name || "value"}`
    const itemConfig = getPayloadConfigFromPayload(config, item, key)
    const value =
      !labelKey && typeof label === "string"
        ? config[label as keyof typeof config]?.label || label
        : itemConfig?.label

    if (labelFormatter) {
      return (
        <div className={cn("font-medium", labelClassName)}>
          {labelFormatter(value, payload)}
        </div>
      )
    }

    if (!value) {
      return null
    }

    return <div className={cn("font-medium", labelClassName)}>{value}</div>
  }, [
    label,
    labelFormatter,
    payload,
    hideLabel,
    labelClassName,
    config,
    labelKey,
  ])

  if (!active || !payload?.length) {
    return null
  }

  const nestLabel = payload.length === 1 && indicator !== "dot"

  return (
    <div
      className={cn(
        "border-border/50 bg-background grid min-w-[8rem] items-start gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs shadow-xl",
        className
      )}
    >
      {!nestLabel ? tooltipLabel : null}
      <div className="grid gap-1.5">
        {payload
          .filter((item) => item.type !== "none")
          .map((item, index) => {
            const key = `${nameKey || item.name || item.dataKey || "value"}`
            const itemConfig = getPayloadConfigFromPayload(config, item, key)
            const indicatorColor = color || item.payload.fill || item.color

            return (
              <div
                key={item.dataKey}
                className={cn(
                  "[&>svg]:text-muted-foreground flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5",
                  indicator === "dot" && "items-center"
                )}
              >
                {formatter && item?.value !== undefined && item.name ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {itemConfig?.icon ? (
                      <itemConfig.icon />
                    ) : (
                      !hideIndicator && (
                        <div
                          className={cn(
                            "shrink-0 rounded-[2px] border-(--color-border) bg-(--color-bg)",
                            {
                              "h-2.5 w-2.5": indicator === "dot",
                              "w-1": indicator === "line",
                              "w-0 border-[1.5px] border-dashed bg-transparent":
                                indicator === "dashed",
                              "my-0.5": nestLabel && indicator === "dashed",
                            }
                          )}
                          style={
                            {
                              "--color-bg": indicatorColor,
                              "--color-border": indicatorColor,
                            } as React.CSSProperties
                          }
                        />
                      )
                    )}
                    <div
                      className={cn(
                        "flex flex-1 justify-between leading-none",
                        nestLabel ? "items-end" : "items-center"
                      )}
                    >
                      <div className="grid gap-1.5">
                        {nestLabel ? tooltipLabel : null}
                        <span className="text-muted-foreground">
                          {itemConfig?.label || item.name}
                        </span>
                      </div>
                      {item.value && (
                        <span className="text-foreground font-mono font-medium tabular-nums">
                          {item.value.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })}
      </div>
    </div>
  )
}

const ChartLegend = RechartsPrimitive.Legend

function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = "bottom",
  nameKey,
}: React.ComponentProps<"div"> &
  Pick<RechartsPrimitive.LegendProps, "payload" | "verticalAlign"> & {
    hideIcon?: boolean
    nameKey?: string
  }) {
  const { config } = useChart()

  if (!payload?.length) {
    return null
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center gap-4",
        verticalAlign === "top" ? "pb-3" : "pt-3",
        className
      )}
    >
      {payload
        .filter((item) => item.type !== "none")
        .map((item) => {
          const key = `${nameKey || item.dataKey || "value"}`
          const itemConfig = getPayloadConfigFromPayload(config, item, key)

          return (
            <div
              key={item.value}
              className={cn(
                "[&>svg]:text-muted-foreground flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3"
              )}
            >
              {itemConfig?.icon && !hideIcon ? (
                <itemConfig.icon />
              ) : (
                <div
                  className="h-2 w-2 shrink-0 rounded-[2px]"
                  style={{
                    backgroundColor: item.color,
                  }}
                />
              )}
              {itemConfig?.label}
            </div>
          )
        })}
    </div>
  )
}

// Helper to extract item config from a payload.
function getPayloadConfigFromPayload(
  config: ChartConfig,
  payload: unknown,
  key: string
) {
  if (typeof payload !== "object" || payload === null) {
    return undefined
  }

  const payloadPayload =
    "payload" in payload &&
    typeof payload.payload === "object" &&
    payload.payload !== null
      ? payload.payload
      : undefined

  let configLabelKey: string = key

  if (
    key in payload &&
    typeof payload[key as keyof typeof payload] === "string"
  ) {
    configLabelKey = payload[key as keyof typeof payload] as string
  } else if (
    payloadPayload &&
    key in payloadPayload &&
    typeof payloadPayload[key as keyof typeof payloadPayload] === "string"
  ) {
    configLabelKey = payloadPayload[
      key as keyof typeof payloadPayload
    ] as string
  }

  return configLabelKey in config
    ? config[configLabelKey]
    : config[key as keyof typeof config]
}

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
}

```

--- FILE: src\components\ui\checkbox.tsx ---
```tsx
"use client"

import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer border-input dark:bg-input/30 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground dark:data-[state=checked]:bg-primary data-[state=checked]:border-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive size-4 shrink-0 rounded-[4px] border shadow-xs transition-shadow outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none"
      >
        <CheckIcon className="size-3.5" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }

```

--- FILE: src\components\ui\collapsible.tsx ---
```tsx
import * as CollapsiblePrimitive from "@radix-ui/react-collapsible"

function Collapsible({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Root>) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

function CollapsibleTrigger({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>) {
  return (
    <CollapsiblePrimitive.CollapsibleTrigger
      data-slot="collapsible-trigger"
      {...props}
    />
  )
}

function CollapsibleContent({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>) {
  return (
    <CollapsiblePrimitive.CollapsibleContent
      data-slot="collapsible-content"
      {...props}
    />
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }

```

--- FILE: src\components\ui\command.tsx ---
```tsx
import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"
import { SearchIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

function Command({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        "bg-popover text-popover-foreground flex h-full w-full flex-col overflow-hidden rounded-md",
        className
      )}
      {...props}
    />
  )
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof Dialog> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
}) {
  return (
    <Dialog {...props}>
      <DialogHeader className="sr-only">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogContent
        className={cn("overflow-hidden p-0", className)}
        showCloseButton={showCloseButton}
      >
        <Command className="[&_[cmdk-group-heading]]:text-muted-foreground **:data-[slot=command-input-wrapper]:h-12 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group]]:px-2 [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div
      data-slot="command-input-wrapper"
      className="flex h-9 items-center gap-2 border-b px-3"
    >
      <SearchIcon className="size-4 shrink-0 opacity-50" />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          "placeholder:text-muted-foreground flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
    </div>
  )
}

function CommandList({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        "max-h-[300px] scroll-py-1 overflow-x-hidden overflow-y-auto",
        className
      )}
      {...props}
    />
  )
}

function CommandEmpty({
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className="py-6 text-center text-sm"
      {...props}
    />
  )
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "text-foreground [&_[cmdk-group-heading]]:text-muted-foreground overflow-hidden p-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium",
        className
      )}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn("bg-border -mx-1 h-px", className)}
      {...props}
    />
  )
}

function CommandItem({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        "text-muted-foreground ml-auto text-xs tracking-widest",
        className
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}

```

--- FILE: src\components\ui\context-menu.tsx ---
```tsx
"use client"

import * as React from "react"
import * as ContextMenuPrimitive from "@radix-ui/react-context-menu"
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function ContextMenu({
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Root>) {
  return <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />
}

function ContextMenuTrigger({
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Trigger>) {
  return (
    <ContextMenuPrimitive.Trigger data-slot="context-menu-trigger" {...props} />
  )
}

function ContextMenuGroup({
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Group>) {
  return (
    <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />
  )
}

function ContextMenuPortal({
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Portal>) {
  return (
    <ContextMenuPrimitive.Portal data-slot="context-menu-portal" {...props} />
  )
}

function ContextMenuSub({
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Sub>) {
  return <ContextMenuPrimitive.Sub data-slot="context-menu-sub" {...props} />
}

function ContextMenuRadioGroup({
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.RadioGroup>) {
  return (
    <ContextMenuPrimitive.RadioGroup
      data-slot="context-menu-radio-group"
      {...props}
    />
  )
}

function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.SubTrigger> & {
  inset?: boolean
}) {
  return (
    <ContextMenuPrimitive.SubTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "focus:bg-accent focus:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground flex cursor-default items-center rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto" />
    </ContextMenuPrimitive.SubTrigger>
  )
}

function ContextMenuSubContent({
  className,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.SubContent>) {
  return (
    <ContextMenuPrimitive.SubContent
      data-slot="context-menu-sub-content"
      className={cn(
        "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 min-w-[8rem] origin-(--radix-context-menu-content-transform-origin) overflow-hidden rounded-md border p-1 shadow-lg",
        className
      )}
      {...props}
    />
  )
}

function ContextMenuContent({
  className,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Content>) {
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Content
        data-slot="context-menu-content"
        className={cn(
          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 max-h-(--radix-context-menu-content-available-height) min-w-[8rem] origin-(--radix-context-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border p-1 shadow-md",
          className
        )}
        {...props}
      />
    </ContextMenuPrimitive.Portal>
  )
}

function ContextMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Item> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "focus:bg-accent focus:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:!text-destructive [&_svg:not([class*='text-'])]:text-muted-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function ContextMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.CheckboxItem>) {
  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
      className={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      checked={checked}
      {...props}
    >
      <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        <ContextMenuPrimitive.ItemIndicator>
          <CheckIcon className="size-4" />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  )
}

function ContextMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.RadioItem>) {
  return (
    <ContextMenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
      className={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        <ContextMenuPrimitive.ItemIndicator>
          <CircleIcon className="size-2 fill-current" />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.RadioItem>
  )
}

function ContextMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Label> & {
  inset?: boolean
}) {
  return (
    <ContextMenuPrimitive.Label
      data-slot="context-menu-label"
      data-inset={inset}
      className={cn(
        "text-foreground px-2 py-1.5 text-sm font-medium data-[inset]:pl-8",
        className
      )}
      {...props}
    />
  )
}

function ContextMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Separator>) {
  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={cn("bg-border -mx-1 my-1 h-px", className)}
      {...props}
    />
  )
}

function ContextMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn(
        "text-muted-foreground ml-auto text-xs tracking-widest",
        className
      )}
      {...props}
    />
  )
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
}

```

--- FILE: src\components\ui\dialog.tsx ---
```tsx
import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
}) {
  return (
    <DialogPortal data-slot="dialog-portal">
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 outline-none sm:max-w-lg",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            className="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-lg leading-none font-semibold", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}

```

--- FILE: src\components\ui\drawer.tsx ---
```tsx
"use client"

import * as React from "react"
import { Drawer as DrawerPrimitive } from "vaul"

import { cn } from "@/lib/utils"

function Drawer({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />
}

function DrawerTrigger({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerPortal({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />
}

function DrawerClose({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      data-slot="drawer-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className
      )}
      {...props}
    />
  )
}

function DrawerContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  return (
    <DrawerPortal data-slot="drawer-portal">
      <DrawerOverlay />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        className={cn(
          "group/drawer-content bg-background fixed z-50 flex h-auto flex-col",
          "data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:rounded-b-lg data-[vaul-drawer-direction=top]:border-b",
          "data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80vh] data-[vaul-drawer-direction=bottom]:rounded-t-lg data-[vaul-drawer-direction=bottom]:border-t",
          "data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=right]:sm:max-w-sm",
          "data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:border-r data-[vaul-drawer-direction=left]:sm:max-w-sm",
          className
        )}
        {...props}
      >
        <div className="bg-muted mx-auto mt-4 hidden h-2 w-[100px] shrink-0 rounded-full group-data-[vaul-drawer-direction=bottom]/drawer-content:block" />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex flex-col gap-0.5 p-4 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center group-data-[vaul-drawer-direction=top]/drawer-content:text-center md:gap-1.5 md:text-left",
        className
      )}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("text-foreground font-semibold", className)}
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
}

```

--- FILE: src\components\ui\dropdown-menu.tsx ---
```tsx
import * as React from "react"
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu"
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function DropdownMenu({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return (
    <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
  )
}

function DropdownMenuTrigger({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return (
    <DropdownMenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      {...props}
    />
  )
}

function DropdownMenuContent({
  className,
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        className={cn(
          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border p-1 shadow-md",
          className
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return (
    <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "focus:bg-accent focus:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:!text-destructive [&_svg:not([class*='text-'])]:text-muted-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      checked={checked}
      {...props}
    >
      <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon className="size-4" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return (
    <DropdownMenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <CircleIcon className="size-2 fill-current" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "px-2 py-1.5 text-sm font-medium data-[inset]:pl-8",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("bg-border -mx-1 my-1 h-px", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "text-muted-foreground ml-auto text-xs tracking-widest",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSub({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "focus:bg-accent focus:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto size-4" />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

function DropdownMenuSubContent({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  return (
    <DropdownMenuPrimitive.SubContent
      data-slot="dropdown-menu-sub-content"
      className={cn(
        "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden rounded-md border p-1 shadow-lg",
        className
      )}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}

```

--- FILE: src\components\ui\empty.tsx ---
```tsx
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-lg border-dashed p-6 text-center text-balance md:p-12",
        className
      )}
      {...props}
    />
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn(
        "flex max-w-sm flex-col items-center gap-2 text-center",
        className
      )}
      {...props}
    />
  )
}

const emptyMediaVariants = cva(
  "flex shrink-0 items-center justify-center mb-2 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "bg-muted text-foreground flex size-10 shrink-0 items-center justify-center rounded-lg [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function EmptyMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-title"
      className={cn("text-lg font-medium tracking-tight", className)}
      {...props}
    />
  )
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        "text-muted-foreground [&>a:hover]:text-primary text-sm/relaxed [&>a]:underline [&>a]:underline-offset-4",
        className
      )}
      {...props}
    />
  )
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm text-balance",
        className
      )}
      {...props}
    />
  )
}

export {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
}

```

--- FILE: src\components\ui\field.tsx ---
```tsx
import { useMemo } from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "flex flex-col gap-6",
        "has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className
      )}
      {...props}
    />
  )
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "mb-3 font-medium",
        "data-[variant=legend]:text-base",
        "data-[variant=label]:text-sm",
        className
      )}
      {...props}
    />
  )
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-7 data-[slot=checkbox-group]:gap-3 [&>[data-slot=field-group]]:gap-4",
        className
      )}
      {...props}
    />
  )
}

const fieldVariants = cva(
  "group/field flex w-full gap-3 data-[invalid=true]:text-destructive",
  {
    variants: {
      orientation: {
        vertical: ["flex-col [&>*]:w-full [&>.sr-only]:w-auto"],
        horizontal: [
          "flex-row items-center",
          "[&>[data-slot=field-label]]:flex-auto",
          "has-[>[data-slot=field-content]]:items-start has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
        ],
        responsive: [
          "flex-col [&>*]:w-full [&>.sr-only]:w-auto @md/field-group:flex-row @md/field-group:items-center @md/field-group:[&>*]:w-auto",
          "@md/field-group:[&>[data-slot=field-label]]:flex-auto",
          "@md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
        ],
      },
    },
    defaultVariants: {
      orientation: "vertical",
    },
  }
)

function Field({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  )
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn(
        "group/field-content flex flex-1 flex-col gap-1.5 leading-snug",
        className
      )}
      {...props}
    />
  )
}

function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50",
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border [&>*]:data-[slot=field]:p-4",
        "has-data-[state=checked]:bg-primary/5 has-data-[state=checked]:border-primary dark:has-data-[state=checked]:bg-primary/10",
        className
      )}
      {...props}
    />
  )
}

function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-label"
      className={cn(
        "flex w-fit items-center gap-2 text-sm leading-snug font-medium group-data-[disabled=true]/field:opacity-50",
        className
      )}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn(
        "text-muted-foreground text-sm leading-normal font-normal group-has-[[data-orientation=horizontal]]/field:text-balance",
        "last:mt-0 nth-last-2:-mt-1 [[data-variant=legend]+&]:-mt-1.5",
        "[&>a:hover]:text-primary [&>a]:underline [&>a]:underline-offset-4",
        className
      )}
      {...props}
    />
  )
}

function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  children?: React.ReactNode
}) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn(
        "relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2",
        className
      )}
      {...props}
    >
      <Separator className="absolute inset-0 top-1/2" />
      {children && (
        <span
          className="bg-background text-muted-foreground relative mx-auto block w-fit px-2"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      )}
    </div>
  )
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<"div"> & {
  errors?: Array<{ message?: string } | undefined>
}) {
  const content = useMemo(() => {
    if (children) {
      return children
    }

    if (!errors?.length) {
      return null
    }

    const uniqueErrors = [
      ...new Map(errors.map((error) => [error?.message, error])).values(),
    ]

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message
    }

    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map(
          (error, index) =>
            error?.message && <li key={index}>{error.message}</li>
        )}
      </ul>
    )
  }, [children, errors])

  if (!content) {
    return null
  }

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn("text-destructive text-sm font-normal", className)}
      {...props}
    >
      {content}
    </div>
  )
}

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
}

```

--- FILE: src\components\ui\form.tsx ---
```tsx
"use client"

import * as React from "react"
import type * as LabelPrimitive from "@radix-ui/react-label"
import { Slot } from "@radix-ui/react-slot"
import {
  Controller,
  FormProvider,
  useFormContext,
  useFormState,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form"

import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"

const Form = FormProvider

type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  name: TName
}

const FormFieldContext = React.createContext<FormFieldContextValue>(
  {} as FormFieldContextValue
)

const FormField = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  ...props
}: ControllerProps<TFieldValues, TName>) => {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  )
}

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext)
  const itemContext = React.useContext(FormItemContext)
  const { getFieldState } = useFormContext()
  const formState = useFormState({ name: fieldContext.name })
  const fieldState = getFieldState(fieldContext.name, formState)

  if (!fieldContext) {
    throw new Error("useFormField should be used within <FormField>")
  }

  const { id } = itemContext

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  }
}

type FormItemContextValue = {
  id: string
}

const FormItemContext = React.createContext<FormItemContextValue>(
  {} as FormItemContextValue
)

function FormItem({ className, ...props }: React.ComponentProps<"div">) {
  const id = React.useId()

  return (
    <FormItemContext.Provider value={{ id }}>
      <div
        data-slot="form-item"
        className={cn("grid gap-2", className)}
        {...props}
      />
    </FormItemContext.Provider>
  )
}

function FormLabel({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  const { error, formItemId } = useFormField()

  return (
    <Label
      data-slot="form-label"
      data-error={!!error}
      className={cn("data-[error=true]:text-destructive", className)}
      htmlFor={formItemId}
      {...props}
    />
  )
}

function FormControl({ ...props }: React.ComponentProps<typeof Slot>) {
  const { error, formItemId, formDescriptionId, formMessageId } = useFormField()

  return (
    <Slot
      data-slot="form-control"
      id={formItemId}
      aria-describedby={
        !error
          ? `${formDescriptionId}`
          : `${formDescriptionId} ${formMessageId}`
      }
      aria-invalid={!!error}
      {...props}
    />
  )
}

function FormDescription({ className, ...props }: React.ComponentProps<"p">) {
  const { formDescriptionId } = useFormField()

  return (
    <p
      data-slot="form-description"
      id={formDescriptionId}
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

function FormMessage({ className, ...props }: React.ComponentProps<"p">) {
  const { error, formMessageId } = useFormField()
  const body = error ? String(error?.message ?? "") : props.children

  if (!body) {
    return null
  }

  return (
    <p
      data-slot="form-message"
      id={formMessageId}
      className={cn("text-destructive text-sm", className)}
      {...props}
    >
      {body}
    </p>
  )
}

export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
}

```

--- FILE: src\components\ui\hover-card.tsx ---
```tsx
"use client"

import * as React from "react"
import * as HoverCardPrimitive from "@radix-ui/react-hover-card"

import { cn } from "@/lib/utils"

function HoverCard({
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Root>) {
  return <HoverCardPrimitive.Root data-slot="hover-card" {...props} />
}

function HoverCardTrigger({
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Trigger>) {
  return (
    <HoverCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />
  )
}

function HoverCardContent({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Content>) {
  return (
    <HoverCardPrimitive.Portal data-slot="hover-card-portal">
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-64 origin-(--radix-hover-card-content-transform-origin) rounded-md border p-4 shadow-md outline-hidden",
          className
        )}
        {...props}
      />
    </HoverCardPrimitive.Portal>
  )
}

export { HoverCard, HoverCardTrigger, HoverCardContent }

```

--- FILE: src\components\ui\input-group.tsx ---
```tsx
"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        "group/input-group border-input dark:bg-input/30 relative flex w-full items-center rounded-md border shadow-xs transition-[color,box-shadow] outline-none",
        "h-9 min-w-0 has-[>textarea]:h-auto",

        // Variants based on alignment.
        "has-[>[data-align=inline-start]]:[&>input]:pl-2",
        "has-[>[data-align=inline-end]]:[&>input]:pr-2",
        "has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:[&>input]:pb-3",
        "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3",

        // Focus state.
        "has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 has-[[data-slot=input-group-control]:focus-visible]:ring-[3px]",

        // Error state.
        "has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40",

        className
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  "text-muted-foreground flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium select-none [&>svg:not([class*='size-'])]:size-4 [&>kbd]:rounded-[calc(var(--radius)-5px)] group-data-[disabled=true]/input-group:opacity-50",
  {
    variants: {
      align: {
        "inline-start":
          "order-first pl-3 has-[>button]:ml-[-0.45rem] has-[>kbd]:ml-[-0.35rem]",
        "inline-end":
          "order-last pr-3 has-[>button]:mr-[-0.45rem] has-[>kbd]:mr-[-0.35rem]",
        "block-start":
          "order-first w-full justify-start px-3 pt-3 [.border-b]:pb-3 group-has-[>input]/input-group:pt-2.5",
        "block-end":
          "order-last w-full justify-start px-3 pb-3 [.border-t]:pt-3 group-has-[>input]/input-group:pb-2.5",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          return
        }
        e.currentTarget.parentElement?.querySelector("input")?.focus()
      }}
      {...props}
    />
  )
}

const inputGroupButtonVariants = cva(
  "text-sm shadow-none flex gap-2 items-center",
  {
    variants: {
      size: {
        xs: "h-6 gap-1 px-2 rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-3.5 has-[>svg]:px-2",
        sm: "h-8 px-2.5 gap-1.5 rounded-md has-[>svg]:px-2.5",
        "icon-xs":
          "size-6 rounded-[calc(var(--radius)-5px)] p-0 has-[>svg]:p-0",
        "icon-sm": "size-8 p-0 has-[>svg]:p-0",
      },
    },
    defaultVariants: {
      size: "xs",
    },
  }
)

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> &
  VariantProps<typeof inputGroupButtonVariants>) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "text-muted-foreground flex items-center gap-2 text-sm [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        "flex-1 rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

function InputGroupTextarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(
        "flex-1 resize-none rounded-none border-0 bg-transparent py-3 shadow-none focus-visible:ring-0 dark:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
}

```

--- FILE: src\components\ui\input-otp.tsx ---
```tsx
import * as React from "react"
import { OTPInput, OTPInputContext } from "input-otp"
import { MinusIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function InputOTP({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string
}) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn(
        "flex items-center gap-2 has-disabled:opacity-50",
        containerClassName
      )}
      className={cn("disabled:cursor-not-allowed", className)}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn("flex items-center", className)}
      {...props}
    />
  )
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number
}) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        "data-[active=true]:border-ring data-[active=true]:ring-ring/50 data-[active=true]:aria-invalid:ring-destructive/20 dark:data-[active=true]:aria-invalid:ring-destructive/40 aria-invalid:border-destructive data-[active=true]:aria-invalid:border-destructive dark:bg-input/30 border-input relative flex h-9 w-9 items-center justify-center border-y border-r text-sm shadow-xs transition-all outline-none first:rounded-l-md first:border-l last:rounded-r-md data-[active=true]:z-10 data-[active=true]:ring-[3px]",
        className
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="animate-caret-blink bg-foreground h-4 w-px duration-1000" />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({ ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="input-otp-separator" role="separator" {...props}>
      <MinusIcon />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }

```

--- FILE: src\components\ui\input.tsx ---
```tsx
import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }

```

--- FILE: src\components\ui\item.tsx ---
```tsx
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"

function ItemGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="list"
      data-slot="item-group"
      className={cn("group/item-group flex flex-col", className)}
      {...props}
    />
  )
}

function ItemSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="item-separator"
      orientation="horizontal"
      className={cn("my-0", className)}
      {...props}
    />
  )
}

const itemVariants = cva(
  "group/item flex items-center border border-transparent text-sm rounded-md transition-colors [a]:hover:bg-accent/50 [a]:transition-colors duration-100 flex-wrap outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-border",
        muted: "bg-muted/50",
      },
      size: {
        default: "p-4 gap-4 ",
        sm: "py-3 px-4 gap-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Item({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof itemVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "div"
  return (
    <Comp
      data-slot="item"
      data-variant={variant}
      data-size={size}
      className={cn(itemVariants({ variant, size, className }))}
      {...props}
    />
  )
}

const itemMediaVariants = cva(
  "flex shrink-0 items-center justify-center gap-2 group-has-[[data-slot=item-description]]/item:self-start [&_svg]:pointer-events-none group-has-[[data-slot=item-description]]/item:translate-y-0.5",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-8 border rounded-sm bg-muted [&_svg:not([class*='size-'])]:size-4",
        image:
          "size-10 rounded-sm overflow-hidden [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function ItemMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof itemMediaVariants>) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn(
        "flex flex-1 flex-col gap-1 [&+[data-slot=item-content]]:flex-none",
        className
      )}
      {...props}
    />
  )
}

function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn(
        "flex w-fit items-center gap-2 text-sm leading-snug font-medium",
        className
      )}
      {...props}
    />
  )
}

function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn(
        "text-muted-foreground line-clamp-2 text-sm leading-normal font-normal text-balance",
        "[&>a:hover]:text-primary [&>a]:underline [&>a]:underline-offset-4",
        className
      )}
      {...props}
    />
  )
}

function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  )
}

function ItemHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-header"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

function ItemFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-footer"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

export {
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
  ItemDescription,
  ItemHeader,
  ItemFooter,
}

```

--- FILE: src\components\ui\kbd.tsx ---
```tsx
import { cn } from "@/lib/utils"

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "bg-muted text-muted-foreground pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-sm px-1 font-sans text-xs font-medium select-none",
        "[&_svg:not([class*='size-'])]:size-3",
        "[[data-slot=tooltip-content]_&]:bg-background/20 [[data-slot=tooltip-content]_&]:text-background dark:[[data-slot=tooltip-content]_&]:bg-background/10",
        className
      )}
      {...props}
    />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }

```

--- FILE: src\components\ui\label.tsx ---
```tsx
"use client"

import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"

import { cn } from "@/lib/utils"

function Label({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label }

```

--- FILE: src\components\ui\menubar.tsx ---
```tsx
import * as React from "react"
import * as MenubarPrimitive from "@radix-ui/react-menubar"
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function Menubar({
  className,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Root>) {
  return (
    <MenubarPrimitive.Root
      data-slot="menubar"
      className={cn(
        "bg-background flex h-9 items-center gap-1 rounded-md border p-1 shadow-xs",
        className
      )}
      {...props}
    />
  )
}

function MenubarMenu({
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Menu>) {
  return <MenubarPrimitive.Menu data-slot="menubar-menu" {...props} />
}

function MenubarGroup({
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Group>) {
  return <MenubarPrimitive.Group data-slot="menubar-group" {...props} />
}

function MenubarPortal({
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Portal>) {
  return <MenubarPrimitive.Portal data-slot="menubar-portal" {...props} />
}

function MenubarRadioGroup({
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.RadioGroup>) {
  return (
    <MenubarPrimitive.RadioGroup data-slot="menubar-radio-group" {...props} />
  )
}

function MenubarTrigger({
  className,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Trigger>) {
  return (
    <MenubarPrimitive.Trigger
      data-slot="menubar-trigger"
      className={cn(
        "focus:bg-accent focus:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground flex items-center rounded-sm px-2 py-1 text-sm font-medium outline-hidden select-none",
        className
      )}
      {...props}
    />
  )
}

function MenubarContent({
  className,
  align = "start",
  alignOffset = -4,
  sideOffset = 8,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Content>) {
  return (
    <MenubarPortal>
      <MenubarPrimitive.Content
        data-slot="menubar-content"
        align={align}
        alignOffset={alignOffset}
        sideOffset={sideOffset}
        className={cn(
          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 min-w-[12rem] origin-(--radix-menubar-content-transform-origin) overflow-hidden rounded-md border p-1 shadow-md",
          className
        )}
        {...props}
      />
    </MenubarPortal>
  )
}

function MenubarItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Item> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenubarPrimitive.Item
      data-slot="menubar-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "focus:bg-accent focus:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:!text-destructive [&_svg:not([class*='text-'])]:text-muted-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function MenubarCheckboxItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.CheckboxItem>) {
  return (
    <MenubarPrimitive.CheckboxItem
      data-slot="menubar-checkbox-item"
      className={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-xs py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      checked={checked}
      {...props}
    >
      <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        <MenubarPrimitive.ItemIndicator>
          <CheckIcon className="size-4" />
        </MenubarPrimitive.ItemIndicator>
      </span>
      {children}
    </MenubarPrimitive.CheckboxItem>
  )
}

function MenubarRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.RadioItem>) {
  return (
    <MenubarPrimitive.RadioItem
      data-slot="menubar-radio-item"
      className={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-xs py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        <MenubarPrimitive.ItemIndicator>
          <CircleIcon className="size-2 fill-current" />
        </MenubarPrimitive.ItemIndicator>
      </span>
      {children}
    </MenubarPrimitive.RadioItem>
  )
}

function MenubarLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Label> & {
  inset?: boolean
}) {
  return (
    <MenubarPrimitive.Label
      data-slot="menubar-label"
      data-inset={inset}
      className={cn(
        "px-2 py-1.5 text-sm font-medium data-[inset]:pl-8",
        className
      )}
      {...props}
    />
  )
}

function MenubarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Separator>) {
  return (
    <MenubarPrimitive.Separator
      data-slot="menubar-separator"
      className={cn("bg-border -mx-1 my-1 h-px", className)}
      {...props}
    />
  )
}

function MenubarShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="menubar-shortcut"
      className={cn(
        "text-muted-foreground ml-auto text-xs tracking-widest",
        className
      )}
      {...props}
    />
  )
}

function MenubarSub({
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Sub>) {
  return <MenubarPrimitive.Sub data-slot="menubar-sub" {...props} />
}

function MenubarSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.SubTrigger> & {
  inset?: boolean
}) {
  return (
    <MenubarPrimitive.SubTrigger
      data-slot="menubar-sub-trigger"
      data-inset={inset}
      className={cn(
        "focus:bg-accent focus:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground flex cursor-default items-center rounded-sm px-2 py-1.5 text-sm outline-none select-none data-[inset]:pl-8",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto h-4 w-4" />
    </MenubarPrimitive.SubTrigger>
  )
}

function MenubarSubContent({
  className,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.SubContent>) {
  return (
    <MenubarPrimitive.SubContent
      data-slot="menubar-sub-content"
      className={cn(
        "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 min-w-[8rem] origin-(--radix-menubar-content-transform-origin) overflow-hidden rounded-md border p-1 shadow-lg",
        className
      )}
      {...props}
    />
  )
}

export {
  Menubar,
  MenubarPortal,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarGroup,
  MenubarSeparator,
  MenubarLabel,
  MenubarItem,
  MenubarShortcut,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
}

```

--- FILE: src\components\ui\navigation-menu.tsx ---
```tsx
import * as React from "react"
import * as NavigationMenuPrimitive from "@radix-ui/react-navigation-menu"
import { cva } from "class-variance-authority"
import { ChevronDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function NavigationMenu({
  className,
  children,
  viewport = true,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Root> & {
  viewport?: boolean
}) {
  return (
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      data-viewport={viewport}
      className={cn(
        "group/navigation-menu relative flex max-w-max flex-1 items-center justify-center",
        className
      )}
      {...props}
    >
      {children}
      {viewport && <NavigationMenuViewport />}
    </NavigationMenuPrimitive.Root>
  )
}

function NavigationMenuList({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.List>) {
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={cn(
        "group flex flex-1 list-none items-center justify-center gap-1",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuItem({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Item>) {
  return (
    <NavigationMenuPrimitive.Item
      data-slot="navigation-menu-item"
      className={cn("relative", className)}
      {...props}
    />
  )
}

const navigationMenuTriggerStyle = cva(
  "group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 data-[state=open]:hover:bg-accent data-[state=open]:text-accent-foreground data-[state=open]:focus:bg-accent data-[state=open]:bg-accent/50 focus-visible:ring-ring/50 outline-none transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:outline-1"
)

function NavigationMenuTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Trigger>) {
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      className={cn(navigationMenuTriggerStyle(), "group", className)}
      {...props}
    >
      {children}{" "}
      <ChevronDownIcon
        className="relative top-[1px] ml-1 size-3 transition duration-300 group-data-[state=open]:rotate-180"
        aria-hidden="true"
      />
    </NavigationMenuPrimitive.Trigger>
  )
}

function NavigationMenuContent({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Content>) {
  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      className={cn(
        "data-[motion^=from-]:animate-in data-[motion^=to-]:animate-out data-[motion^=from-]:fade-in data-[motion^=to-]:fade-out data-[motion=from-end]:slide-in-from-right-52 data-[motion=from-start]:slide-in-from-left-52 data-[motion=to-end]:slide-out-to-right-52 data-[motion=to-start]:slide-out-to-left-52 top-0 left-0 w-full p-2 pr-2.5 md:absolute md:w-auto",
        "group-data-[viewport=false]/navigation-menu:bg-popover group-data-[viewport=false]/navigation-menu:text-popover-foreground group-data-[viewport=false]/navigation-menu:data-[state=open]:animate-in group-data-[viewport=false]/navigation-menu:data-[state=closed]:animate-out group-data-[viewport=false]/navigation-menu:data-[state=closed]:zoom-out-95 group-data-[viewport=false]/navigation-menu:data-[state=open]:zoom-in-95 group-data-[viewport=false]/navigation-menu:data-[state=open]:fade-in-0 group-data-[viewport=false]/navigation-menu:data-[state=closed]:fade-out-0 group-data-[viewport=false]/navigation-menu:top-full group-data-[viewport=false]/navigation-menu:mt-1.5 group-data-[viewport=false]/navigation-menu:overflow-hidden group-data-[viewport=false]/navigation-menu:rounded-md group-data-[viewport=false]/navigation-menu:border group-data-[viewport=false]/navigation-menu:shadow group-data-[viewport=false]/navigation-menu:duration-200 **:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuViewport({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Viewport>) {
  return (
    <div
      className={cn(
        "absolute top-full left-0 isolate z-50 flex justify-center"
      )}
    >
      <NavigationMenuPrimitive.Viewport
        data-slot="navigation-menu-viewport"
        className={cn(
          "origin-top-center bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-90 relative mt-1.5 h-[var(--radix-navigation-menu-viewport-height)] w-full overflow-hidden rounded-md border shadow md:w-[var(--radix-navigation-menu-viewport-width)]",
          className
        )}
        {...props}
      />
    </div>
  )
}

function NavigationMenuLink({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Link>) {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        "data-[active=true]:focus:bg-accent data-[active=true]:hover:bg-accent data-[active=true]:bg-accent/50 data-[active=true]:text-accent-foreground hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus-visible:ring-ring/50 [&_svg:not([class*='text-'])]:text-muted-foreground flex flex-col gap-1 rounded-sm p-2 text-sm transition-all outline-none focus-visible:ring-[3px] focus-visible:outline-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuIndicator({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Indicator>) {
  return (
    <NavigationMenuPrimitive.Indicator
      data-slot="navigation-menu-indicator"
      className={cn(
        "data-[state=visible]:animate-in data-[state=hidden]:animate-out data-[state=hidden]:fade-out data-[state=visible]:fade-in top-full z-[1] flex h-1.5 items-end justify-center overflow-hidden",
        className
      )}
      {...props}
    >
      <div className="bg-border relative top-[60%] h-2 w-2 rotate-45 rounded-tl-sm shadow-md" />
    </NavigationMenuPrimitive.Indicator>
  )
}

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
  navigationMenuTriggerStyle,
}

```

--- FILE: src\components\ui\pagination.tsx ---
```tsx
import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants, type Button } from "@/components/ui/button"

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex flex-row items-center gap-1", className)}
      {...props}
    />
  )
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

function PaginationLink({
  className,
  isActive,
  size = "icon",
  ...props
}: PaginationLinkProps) {
  return (
    <a
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(
        buttonVariants({
          variant: isActive ? "outline" : "ghost",
          size,
        }),
        className
      )}
      {...props}
    />
  )
}

function PaginationPrevious({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      className={cn("gap-1 px-2.5 sm:pl-2.5", className)}
      {...props}
    >
      <ChevronLeftIcon />
      <span className="hidden sm:block">Previous</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="default"
      className={cn("gap-1 px-2.5 sm:pr-2.5", className)}
      {...props}
    >
      <span className="hidden sm:block">Next</span>
      <ChevronRightIcon />
    </PaginationLink>
  )
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
}

```

--- FILE: src\components\ui\popover.tsx ---
```tsx
"use client"

import * as React from "react"
import * as PopoverPrimitive from "@radix-ui/react-popover"

import { cn } from "@/lib/utils"

function Popover({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

function PopoverTrigger({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-md border p-4 shadow-md outline-hidden",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}

function PopoverAnchor({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
}

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor }

```

--- FILE: src\components\ui\progress.tsx ---
```tsx
import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"

import { cn } from "@/lib/utils"

function Progress({
  className,
  value,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(
        "bg-primary/20 relative h-2 w-full overflow-hidden rounded-full",
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="bg-primary h-full w-full flex-1 transition-all"
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }

```

--- FILE: src\components\ui\radio-group.tsx ---
```tsx
"use client"

import * as React from "react"
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group"
import { CircleIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn("grid gap-3", className)}
      {...props}
    />
  )
}

function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "border-input text-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 aspect-square size-4 shrink-0 rounded-full border shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="relative flex items-center justify-center"
      >
        <CircleIcon className="fill-primary absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2" />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  )
}

export { RadioGroup, RadioGroupItem }

```

--- FILE: src\components\ui\resizable.tsx ---
```tsx
import * as React from "react"
import { GripVerticalIcon } from "lucide-react"
import * as ResizablePrimitive from "react-resizable-panels"

import { cn } from "@/lib/utils"

function ResizablePanelGroup({
  className,
  ...props
}: React.ComponentProps<typeof ResizablePrimitive.Group>) {
  return (
    <ResizablePrimitive.Group
      data-slot="resizable-panel-group"
      className={cn(
        "flex h-full w-full data-[panel-group-direction=vertical]:flex-col",
        className
      )}
      {...props}
    />
  )
}

function ResizablePanel({
  ...props
}: React.ComponentProps<typeof ResizablePrimitive.Panel>) {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />
}

function ResizableHandle({
  withHandle,
  className,
  ...props
}: React.ComponentProps<typeof ResizablePrimitive.Separator> & {
  withHandle?: boolean
}) {
  return (
    <ResizablePrimitive.Separator
      data-slot="resizable-handle"
      className={cn(
        "bg-border focus-visible:ring-ring relative flex w-px items-center justify-center after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:ring-1 focus-visible:ring-offset-1 focus-visible:outline-hidden data-[panel-group-direction=vertical]:h-px data-[panel-group-direction=vertical]:w-full data-[panel-group-direction=vertical]:after:left-0 data-[panel-group-direction=vertical]:after:h-1 data-[panel-group-direction=vertical]:after:w-full data-[panel-group-direction=vertical]:after:translate-x-0 data-[panel-group-direction=vertical]:after:-translate-y-1/2 [&[data-panel-group-direction=vertical]>div]:rotate-90",
        className
      )}
      {...props}
    >
      {withHandle && (
        <div className="bg-border z-10 flex h-4 w-3 items-center justify-center rounded-xs border">
          <GripVerticalIcon className="size-2.5" />
        </div>
      )}
    </ResizablePrimitive.Separator>
  )
}

export { ResizablePanelGroup, ResizablePanel, ResizableHandle }

```

--- FILE: src\components\ui\scroll-area.tsx ---
```tsx
"use client"

import * as React from "react"
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area"

import { cn } from "@/lib/utils"

function ScrollArea({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.Root>) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        className="focus-visible:ring-ring/50 size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:outline-1"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "flex touch-none p-px transition-colors select-none",
        orientation === "vertical" &&
          "h-full w-2.5 border-l border-l-transparent",
        orientation === "horizontal" &&
          "h-2.5 flex-col border-t border-t-transparent",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb
        data-slot="scroll-area-thumb"
        className="bg-border relative flex-1 rounded-full"
      />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  )
}

export { ScrollArea, ScrollBar }

```

--- FILE: src\components\ui\select.tsx ---
```tsx
import * as React from "react"
import * as SelectPrimitive from "@radix-ui/react-select"
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function Select({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectGroup({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

function SelectValue({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: "sm" | "default"
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "border-input data-[placeholder]:text-muted-foreground [&_svg:not([class*='text-'])]:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 dark:hover:bg-input/50 flex w-fit items-center justify-between gap-2 rounded-md border bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="size-4 opacity-50" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  position = "item-aligned",
  align = "center",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        className={cn(
          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 relative z-50 max-h-(--radix-select-content-available-height) min-w-[8rem] origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border shadow-md",
          position === "popper" &&
            "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
          className
        )}
        position={position}
        align={align}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          className={cn(
            "p-1",
            position === "popper" &&
              "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)] scroll-my-1"
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("text-muted-foreground px-2 py-1.5 text-xs", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "focus:bg-accent focus:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <span
        data-slot="select-item-indicator"
        className="absolute right-2 flex size-3.5 items-center justify-center"
      >
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="size-4" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("bg-border pointer-events-none -mx-1 my-1 h-px", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn(
        "flex cursor-default items-center justify-center py-1",
        className
      )}
      {...props}
    >
      <ChevronUpIcon className="size-4" />
    </SelectPrimitive.ScrollUpButton>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn(
        "flex cursor-default items-center justify-center py-1",
        className
      )}
      {...props}
    >
      <ChevronDownIcon className="size-4" />
    </SelectPrimitive.ScrollDownButton>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}

```

--- FILE: src\components\ui\separator.tsx ---
```tsx
"use client"

import * as React from "react"
import * as SeparatorPrimitive from "@radix-ui/react-separator"

import { cn } from "@/lib/utils"

function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px",
        className
      )}
      {...props}
    />
  )
}

export { Separator }

```

--- FILE: src\components\ui\sheet.tsx ---
```tsx
import * as React from "react"
import * as SheetPrimitive from "@radix-ui/react-dialog"
import { XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className
      )}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left"
}) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out fixed z-50 flex flex-col gap-4 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500",
          side === "right" &&
            "data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm",
          side === "left" &&
            "data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm",
          side === "top" &&
            "data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top inset-x-0 top-0 h-auto border-b",
          side === "bottom" &&
            "data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom inset-x-0 bottom-0 h-auto border-t",
          className
        )}
        {...props}
      >
        {children}
        <SheetPrimitive.Close className="ring-offset-background focus:ring-ring data-[state=open]:bg-secondary absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none">
          <XIcon className="size-4" />
          <span className="sr-only">Close</span>
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 p-4", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-foreground font-semibold", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}

```

--- FILE: src\components\ui\sidebar.tsx ---
```tsx
"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { PanelLeftIcon } from "lucide-react"

import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const SIDEBAR_COOKIE_NAME = "sidebar_state"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_WIDTH = "16rem"
const SIDEBAR_WIDTH_MOBILE = "18rem"
const SIDEBAR_WIDTH_ICON = "3rem"
const SIDEBAR_KEYBOARD_SHORTCUT = "b"

type SidebarContextProps = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }

  return context
}

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = React.useState(false)

  // This is the internal state of the sidebar.
  // We use openProp and setOpenProp for control from outside the component.
  const [_open, _setOpen] = React.useState(defaultOpen)
  const open = openProp ?? _open
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value
      if (setOpenProp) {
        setOpenProp(openState)
      } else {
        _setOpen(openState)
      }

      // This sets the cookie to keep the sidebar state.
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`
    },
    [setOpenProp, open]
  )

  // Helper to toggle the sidebar.
  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open)
  }, [isMobile, setOpen, setOpenMobile])

  // Adds a keyboard shortcut to toggle the sidebar.
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === SIDEBAR_KEYBOARD_SHORTCUT &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault()
        toggleSidebar()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [toggleSidebar])

  // We add a state so that we can do data-state="expanded" or "collapsed".
  // This makes it easier to style the sidebar with Tailwind classes.
  const state = open ? "expanded" : "collapsed"

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar]
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      <TooltipProvider delayDuration={0}>
        <div
          data-slot="sidebar-wrapper"
          style={
            {
              "--sidebar-width": SIDEBAR_WIDTH,
              "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
              ...style,
            } as React.CSSProperties
          }
          className={cn(
            "group/sidebar-wrapper has-data-[variant=inset]:bg-sidebar flex min-h-svh w-full",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  )
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  side?: "left" | "right"
  variant?: "sidebar" | "floating" | "inset"
  collapsible?: "offcanvas" | "icon" | "none"
}) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()

  if (collapsible === "none") {
    return (
      <div
        data-slot="sidebar"
        className={cn(
          "bg-sidebar text-sidebar-foreground flex h-full w-(--sidebar-width) flex-col",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile} {...props}>
        <SheetContent
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          className="bg-sidebar text-sidebar-foreground w-(--sidebar-width) p-0 [&>button]:hidden"
          style={
            {
              "--sidebar-width": SIDEBAR_WIDTH_MOBILE,
            } as React.CSSProperties
          }
          side={side}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Sidebar</SheetTitle>
            <SheetDescription>Displays the mobile sidebar.</SheetDescription>
          </SheetHeader>
          <div className="flex h-full w-full flex-col">{children}</div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div
      className="group peer text-sidebar-foreground hidden md:block"
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      {/* This is what handles the sidebar gap on desktop */}
      <div
        data-slot="sidebar-gap"
        className={cn(
          "relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear",
          "group-data-[collapsible=offcanvas]:w-0",
          "group-data-[side=right]:rotate-180",
          variant === "floating" || variant === "inset"
            ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)"
        )}
      />
      <div
        data-slot="sidebar-container"
        className={cn(
          "fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear md:flex",
          side === "left"
            ? "left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]"
            : "right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]",
          // Adjust the padding for floating and inset variants.
          variant === "floating" || variant === "inset"
            ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l",
          className
        )}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className="bg-sidebar group-data-[variant=floating]:border-sidebar-border flex h-full w-full flex-col group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:border group-data-[variant=floating]:shadow-sm"
        >
          {children}
        </div>
      </div>
    </div>
  )
}

function SidebarTrigger({
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { toggleSidebar } = useSidebar()

  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon"
      className={cn("size-7", className)}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <PanelLeftIcon />
      <span className="sr-only">Toggle Sidebar</span>
    </Button>
  )
}

function SidebarRail({ className, ...props }: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar()

  return (
    <button
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label="Toggle Sidebar"
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Toggle Sidebar"
      className={cn(
        "hover:after:bg-sidebar-border absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear group-data-[side=left]:-right-4 group-data-[side=right]:left-0 after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] sm:flex",
        "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize",
        "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
        "hover:group-data-[collapsible=offcanvas]:bg-sidebar group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full",
        "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2",
        "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2",
        className
      )}
      {...props}
    />
  )
}

function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "bg-background relative flex w-full flex-1 flex-col",
        "md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2",
        className
      )}
      {...props}
    />
  )
}

function SidebarInput({
  className,
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      className={cn("bg-background h-8 w-full shadow-none", className)}
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("bg-sidebar-border mx-2 w-auto", className)}
      {...props}
    />
  )
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-2 overflow-auto group-data-[collapsible=icon]:overflow-hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("relative flex w-full min-w-0 flex-col p-2", className)}
      {...props}
    />
  )
}

function SidebarGroupLabel({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "div"

  return (
    <Comp
      data-slot="sidebar-group-label"
      data-sidebar="group-label"
      className={cn(
        "text-sidebar-foreground/70 ring-sidebar-ring flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium outline-hidden transition-[margin,opacity] duration-200 ease-linear focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0",
        "group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroupAction({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="sidebar-group-action"
      data-sidebar="group-action"
      className={cn(
        "text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground absolute top-3.5 right-3 flex aspect-square w-5 items-center justify-center rounded-md p-0 outline-hidden transition-transform focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0",
        // Increases the hit area of the button on mobile.
        "after:absolute after:-inset-2 md:after:hidden",
        "group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroupContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("w-full text-sm", className)}
      {...props}
    />
  )
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn("flex w-full min-w-0 flex-col gap-1", className)}
      {...props}
    />
  )
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  )
}

const sidebarMenuButtonVariants = cva(
  "peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-hidden ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 group-has-data-[sidebar=menu-action]/menu-item:pr-8 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        outline:
          "bg-background shadow-[0_0_0_1px_hsl(var(--sidebar-border))] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_hsl(var(--sidebar-accent))]",
      },
      size: {
        default: "h-8 text-sm",
        sm: "h-7 text-xs",
        lg: "h-12 text-sm group-data-[collapsible=icon]:p-0!",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function SidebarMenuButton({
  asChild = false,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  isActive?: boolean
  tooltip?: string | React.ComponentProps<typeof TooltipContent>
} & VariantProps<typeof sidebarMenuButtonVariants>) {
  const Comp = asChild ? Slot : "button"
  const { isMobile, state } = useSidebar()

  const button = (
    <Comp
      data-slot="sidebar-menu-button"
      data-sidebar="menu-button"
      data-size={size}
      data-active={isActive}
      className={cn(sidebarMenuButtonVariants({ variant, size }), className)}
      {...props}
    />
  )

  if (!tooltip) {
    return button
  }

  if (typeof tooltip === "string") {
    tooltip = {
      children: tooltip,
    }
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent
        side="right"
        align="center"
        hidden={state !== "collapsed" || isMobile}
        {...tooltip}
      />
    </Tooltip>
  )
}

function SidebarMenuAction({
  className,
  asChild = false,
  showOnHover = false,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  showOnHover?: boolean
}) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="sidebar-menu-action"
      data-sidebar="menu-action"
      className={cn(
        "text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground peer-hover/menu-button:text-sidebar-accent-foreground absolute top-1.5 right-1 flex aspect-square w-5 items-center justify-center rounded-md p-0 outline-hidden transition-transform focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0",
        // Increases the hit area of the button on mobile.
        "after:absolute after:-inset-2 md:after:hidden",
        "peer-data-[size=sm]/menu-button:top-1",
        "peer-data-[size=default]/menu-button:top-1.5",
        "peer-data-[size=lg]/menu-button:top-2.5",
        "group-data-[collapsible=icon]:hidden",
        showOnHover &&
          "peer-data-[active=true]/menu-button:text-sidebar-accent-foreground group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 data-[state=open]:opacity-100 md:opacity-0",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuBadge({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "text-sidebar-foreground pointer-events-none absolute right-1 flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-xs font-medium tabular-nums select-none",
        "peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[active=true]/menu-button:text-sidebar-accent-foreground",
        "peer-data-[size=sm]/menu-button:top-1",
        "peer-data-[size=default]/menu-button:top-1.5",
        "peer-data-[size=lg]/menu-button:top-2.5",
        "group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & {
  showIcon?: boolean
}) {
  // Random width between 50 to 90%.
  const width = React.useMemo(() => {
    return `${Math.floor(Math.random() * 40) + 50}%`
  }, [])

  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={cn("flex h-8 items-center gap-2 rounded-md px-2", className)}
      {...props}
    >
      {showIcon && (
        <Skeleton
          className="size-4 rounded-md"
          data-sidebar="menu-skeleton-icon"
        />
      )}
      <Skeleton
        className="h-4 max-w-(--skeleton-width) flex-1"
        data-sidebar="menu-skeleton-text"
        style={
          {
            "--skeleton-width": width,
          } as React.CSSProperties
        }
      />
    </div>
  )
}

function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        "border-sidebar-border mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-l px-2.5 py-0.5",
        "group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuSubItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  )
}

function SidebarMenuSubButton({
  asChild = false,
  size = "md",
  isActive = false,
  className,
  ...props
}: React.ComponentProps<"a"> & {
  asChild?: boolean
  size?: "sm" | "md"
  isActive?: boolean
}) {
  const Comp = asChild ? Slot : "a"

  return (
    <Comp
      data-slot="sidebar-menu-sub-button"
      data-sidebar="menu-sub-button"
      data-size={size}
      data-active={isActive}
      className={cn(
        "text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground [&>svg]:text-sidebar-accent-foreground flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2 outline-hidden focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
        "data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground",
        size === "sm" && "text-xs",
        size === "md" && "text-sm",
        "group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  )
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}

```

--- FILE: src\components\ui\skeleton.tsx ---
```tsx
import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-accent animate-pulse rounded-md", className)}
      {...props}
    />
  )
}

export { Skeleton }

```

--- FILE: src\components\ui\slider.tsx ---
```tsx
"use client"

import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"

import { cn } from "@/lib/utils"

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root>) {
  const _values = React.useMemo(
    () =>
      Array.isArray(value)
        ? value
        : Array.isArray(defaultValue)
          ? defaultValue
          : [min, max],
    [value, defaultValue, min, max]
  )

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-[disabled]:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className={cn(
          "bg-muted relative grow overflow-hidden rounded-full data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5"
        )}
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className={cn(
            "bg-primary absolute data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
          )}
        />
      </SliderPrimitive.Track>
      {Array.from({ length: _values.length }, (_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          className="border-primary ring-ring/50 block size-4 shrink-0 rounded-full border bg-white shadow-sm transition-[color,box-shadow] hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50"
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }

```

--- FILE: src\components\ui\sonner.tsx ---
```tsx
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }

```

--- FILE: src\components\ui\spinner.tsx ---
```tsx
import { Loader2Icon } from "lucide-react"

import { cn } from "@/lib/utils"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }

```

--- FILE: src\components\ui\switch.tsx ---
```tsx
"use client"

import * as React from "react"
import * as SwitchPrimitive from "@radix-ui/react-switch"

import { cn } from "@/lib/utils"

function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer data-[state=checked]:bg-primary data-[state=unchecked]:bg-input focus-visible:border-ring focus-visible:ring-ring/50 dark:data-[state=unchecked]:bg-input/80 inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border border-transparent shadow-xs transition-all outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "bg-background dark:data-[state=unchecked]:bg-foreground dark:data-[state=checked]:bg-primary-foreground pointer-events-none block size-4 rounded-full ring-0 transition-transform data-[state=checked]:translate-x-[calc(100%-2px)] data-[state=unchecked]:translate-x-0"
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }

```

--- FILE: src\components\ui\table.tsx ---
```tsx
import * as React from "react"

import { cn } from "@/lib/utils"

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto"
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "bg-muted/50 border-t font-medium [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("text-muted-foreground mt-4 text-sm", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}

```

--- FILE: src\components\ui\tabs.tsx ---
```tsx
"use client"

import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"

import { cn } from "@/lib/utils"

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function TabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "bg-muted text-muted-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg p-[3px]",
        className
      )}
      {...props}
    />
  )
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "data-[state=active]:bg-background dark:data-[state=active]:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 text-foreground dark:text-muted-foreground inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:shadow-sm [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }

```

--- FILE: src\components\ui\textarea.tsx ---
```tsx
import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }

```

--- FILE: src\components\ui\toggle-group.tsx ---
```tsx
import * as React from "react"
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group"
import { type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { toggleVariants } from "@/components/ui/toggle"

const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleVariants> & {
    spacing?: number
  }
>({
  size: "default",
  variant: "default",
  spacing: 0,
})

function ToggleGroup({
  className,
  variant,
  size,
  spacing = 0,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> &
  VariantProps<typeof toggleVariants> & {
    spacing?: number
  }) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      style={{ "--gap": spacing } as React.CSSProperties}
      className={cn(
        "group/toggle-group flex w-fit items-center gap-[--spacing(var(--gap))] rounded-md data-[spacing=default]:data-[variant=outline]:shadow-xs",
        className
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size, spacing }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  )
}

function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> &
  VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext)

  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      data-variant={context.variant || variant}
      data-size={context.size || size}
      data-spacing={context.spacing}
      className={cn(
        toggleVariants({
          variant: context.variant || variant,
          size: context.size || size,
        }),
        "w-auto min-w-0 shrink-0 px-3 focus:z-10 focus-visible:z-10",
        "data-[spacing=0]:rounded-none data-[spacing=0]:shadow-none data-[spacing=0]:first:rounded-l-md data-[spacing=0]:last:rounded-r-md data-[spacing=0]:data-[variant=outline]:border-l-0 data-[spacing=0]:data-[variant=outline]:first:border-l",
        className
      )}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }

```

--- FILE: src\components\ui\toggle.tsx ---
```tsx
import * as React from "react"
import * as TogglePrimitive from "@radix-ui/react-toggle"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium hover:bg-muted hover:text-muted-foreground disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none transition-[color,box-shadow] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline:
          "border border-input bg-transparent shadow-xs hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        default: "h-9 px-2 min-w-9",
        sm: "h-8 px-1.5 min-w-8",
        lg: "h-10 px-2.5 min-w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }

```

--- FILE: src\components\ui\tooltip.tsx ---
```tsx
"use client"

import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"

import { cn } from "@/lib/utils"

function TooltipProvider({
  delayDuration = 0,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      {...props}
    />
  )
}

function Tooltip({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return (
    <TooltipProvider>
      <TooltipPrimitive.Root data-slot="tooltip" {...props} />
    </TooltipProvider>
  )
}

function TooltipTrigger({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  sideOffset = 0,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "bg-foreground text-background animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-fit origin-(--radix-tooltip-content-transform-origin) rounded-md px-3 py-1.5 text-xs text-balance",
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="bg-foreground fill-foreground z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px]" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }

```

--- FILE: src\constants\index.tsx ---
```tsx
import { Sparkles, Star, FileText, Zap, Layout, Palette, Play, Check, Clock } from 'lucide-react';
import React from 'react';

export interface Template {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: React.ReactNode;
  preview: string;
  font: string;
  pattern: string;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  avatar: string;
  content: string;
  rating: number;
}

export const templates: Template[] = [
  {
    id: 'aurora',
    name: 'Aurora Glass',
    description: 'Deep-space immersive nebula with animated aurora blobs and 16px frosted glass',
    color: 'from-[#0d0221] via-[#1a0533] to-[#0a1628]',
    icon: <Sparkles className="w-5 h-5" />,
    preview: 'bg-gradient-to-br from-[#0d0221] via-[#1a0533] to-[#0a1628]',
    font: 'Syne',
    pattern: 'pattern-grain'
  },
  {
    id: 'royale',
    name: 'Obsidian Royale',
    description: 'Ultra-luxury gold & obsidian. Features floating 24K gold particles and Garamond serif',
    color: 'from-[#08080a] to-[#08080a]',
    icon: <Star className="w-5 h-5" />,
    preview: 'bg-[#08080a] border-t border-[#d4a843]/40',
    font: 'Cormorant Garamond',
    pattern: 'none'
  },
  {
    id: 'editorial',
    name: 'Ivory Editorial',
    description: 'Warm off-white with serif typography and luxury magazine layout',
    color: 'from-[#f5f0e8] to-[#f5f0e8]',
    icon: <FileText className="w-5 h-5" />,
    preview: 'bg-[#f5f0e8] text-[#1a1a1a] border',
    font: 'Playfair Display',
    pattern: 'pattern-academic'
  },
  {
    id: 'ocean',
    name: 'Deep Ocean',
    description: 'Midnight navy with glowing cyan accents and rising bubbles',
    color: 'from-[#000810] via-[#001833] to-[#000810]',
    icon: <Zap className="w-5 h-5" />,
    preview: 'bg-gradient-to-b from-[#000810] via-[#001833] to-[#000810]',
    font: 'Syne',
    pattern: 'none'
  },
  {
    id: 'paper',
    name: 'Warm Paper Stack',
    description: 'Sun-bleached paper tones with stacked layers',
    color: 'from-[#e8e0d0] to-[#e8e0d0]',
    icon: <Layout className="w-5 h-5" />,
    preview: 'bg-[#e8e0d0] shadow-sm',
    font: 'Playfair Display',
    pattern: 'none'
  },
  {
    id: 'holo',
    name: 'Holographic Foil',
    description: 'Pure black with animated prismatic rainbow gradients',
    color: 'from-[#030308] to-[#030308]',
    icon: <Palette className="w-5 h-5" />,
    preview: 'bg-[#030308] border border-white/10',
    font: 'Bebas Neue',
    pattern: 'pattern-holographic'
  },
  {
    id: 'cinema',
    name: 'Crimson Cinema',
    description: 'Deep black with pulsing crimson glow and film grain',
    color: 'from-[#050005] to-[#050005]',
    icon: <Play className="w-5 h-5" />,
    preview: 'bg-[#050005] border-t border-[#dc143c]/40',
    font: 'Cormorant Garamond',
    pattern: 'none'
  },
  {
    id: 'arctic',
    name: 'Arctic Precision',
    description: 'Pure white with electric blue accents and subtle grid lines',
    color: 'from-[#f8fafc] to-[#f8fafc]',
    icon: <Check className="w-5 h-5" />,
    preview: 'bg-[#f8fafc] text-[#0a1628] border',
    font: 'Plus Jakarta Sans',
    pattern: 'pattern-grid-blue'
  },
  {
    id: 'dusk',
    name: 'Copper Dusk',
    description: 'Burnt amber and twilight purple on near-black',
    color: 'from-[#1a0d00] via-[#2d1200] to-[#1a0c20]',
    icon: <Clock className="w-5 h-5" />,
    preview: 'bg-gradient-to-br from-[#1a0d00] via-[#2d1200] to-[#1a0c20]',
    font: 'Outfit',
    pattern: 'none'
  }
];

export const testimonials: Testimonial[] = [
  {
    id: 1,
    name: 'Sarah Chen',
    role: 'Computer Science Student',
    avatar: 'SC',
    content: 'SlideAI saved me hours of work on my final project presentation. The AI-generated content was surprisingly accurate and well-structured!',
    rating: 5
  },
  {
    id: 2,
    name: 'Marcus Johnson',
    role: 'MBA Candidate',
    avatar: 'MJ',
    content: 'I used to spend days on presentations. Now I can create professional slides in under 10 minutes. Game changer for my business school projects.',
    rating: 5
  },
  {
    id: 3,
    name: 'Emily Rodriguez',
    role: 'Psychology Major',
    avatar: 'ER',
    content: 'The templates are beautiful and the AI understands academic context perfectly. My professors have complimented my presentation style.',
    rating: 5
  },
  {
    id: 4,
    name: 'David Kim',
    role: 'Engineering Student',
    avatar: 'DK',
    content: 'Being able to generate data visualizations automatically is incredible. SlideAI makes technical presentations so much easier.',
    rating: 5
  }
];

```

--- FILE: src\hooks\use-mobile.ts ---
```ts
import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return !!isMobile
}

```

--- FILE: src\index.css ---
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=Outfit:wght@300;400;600;800&family=Montserrat:wght@300;400;600;800&family=Syne:wght@400;700;800&family=Cormorant+Garamond:wght@300;400;500;600;700&family=DM+Mono:wght@300;400;500&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

/* Base Layout Fixes */
html, body, #root {
  height: 100%;
  width: 100%;
  margin: 0;
  padding: 0;
}

@layer base {
  :root {
    --background: 0 0% 4%;
    --foreground: 0 0% 98%;
    --card: 0 0% 7%;
    --card-foreground: 0 0% 98%;
    --popover: 0 0% 5%;
    --popover-foreground: 0 0% 98%;
    --primary: 43 65% 55%; /* Gold / #d4a843 */
    --primary-foreground: 0 0% 10%;
    --secondary: 260 15% 12%;
    --secondary-foreground: 0 0% 98%;
    --muted: 260 15% 15%;
    --muted-foreground: 0 0% 60%;
    --accent: 43 65% 55%;
    --accent-foreground: 0 0% 10%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;
    --border: 0 0% 15%;
    --input: 0 0% 12%;
    --ring: 43 65% 55%;
    --radius: 1.25rem;
    
    --gold: 43 65% 55%;
    --gold-glow: 43 65% 55% / 0.3;
    --obsidian: 0 0% 8%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  html {
    scroll-behavior: smooth;
  }
  body {
    @apply bg-background text-foreground font-sans antialiased;
    font-family: 'Inter', system-ui, sans-serif;
  }
}

@layer utilities {
  /* Premium Patterns */
  .pattern-dots {
    background-image: radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px);
    background-size: 24px 24px;
  }
  
  .pattern-grid {
    background-image: 
      linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
    background-size: 40px 40px;
  }
  
  .pattern-tech {
    background: 
      linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px) 0 0,
      linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px) 0 0;
    background-size: 100px 100px;
    background-image: linear-gradient(45deg, rgba(255, 255, 255, 0.02) 25%, transparent 25%, transparent 50%, rgba(255, 255, 255, 0.02) 50%, rgba(255, 255, 255, 0.02) 75%, transparent 75%, transparent);
    background-size: 10px 10px;
  }

  .pattern-organic {
    background-image: radial-gradient(circle at 2px 2px, rgba(255, 255, 255, 0.05) 1px, transparent 0);
    background-size: 32px 32px;
  }

  .pattern-academic {
    background-image: linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px);
    background-size: 100% 30px;
  }

  .pattern-grid-blue {
    background-image:
      linear-gradient(rgba(0,100,200,0.04) 1px,transparent 1px),
      linear-gradient(90deg,rgba(0,100,200,0.04) 1px,transparent 1px);
    background-size: 24px 24px;
  }

  .pattern-holographic {
    background: repeating-linear-gradient(45deg,transparent 0px,transparent 8px,rgba(255,255,255,.012) 8px,rgba(255,255,255,.012) 9px);
  }

  .gradient-text-gold {
    @apply bg-clip-text text-transparent;
    background-image: linear-gradient(135deg, #fde68a 0%, #d4a843 50%, #b48a2e 100%);
  }
  
  .gradient-bg-obsidian {
    background: linear-gradient(160deg, #0f0f0f 0%, #050505 100%);
  }
  
  .gradient-bg {
    background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%);
  }
  
  .gradient-border {
    position: relative;
    background: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%);
  }
  
  .gradient-border::before {
    content: '';
    position: absolute;
    inset: 0;
    padding: 1px;
    border-radius: inherit;
    background: linear-gradient(135deg, #a78bfa 0%, #c084fc 50%, #e879f9 100%);
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
  }
  
  .glass {
    @apply bg-white/5 border border-white/10;
    backdrop-filter: blur(8px);
    transform: translateZ(0);
  }

  .glass-aurora {
    background: rgba(255, 255, 255, 0.07);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow: 0 0 40px -10px rgba(123, 47, 247, 0.3);
    transition: all 0.4s cubic-bezier(0.23, 1, 0.32, 1);
    transform: translateZ(0);
  }

  .glass-aurora:hover {
    transform: translateY(-4px);
    box-shadow: 0 20px 60px -10px rgba(123, 47, 247, 0.5);
    background: rgba(255, 255, 255, 0.1);
  }

  .obsidian-card {
    background: linear-gradient(160deg, rgba(20, 18, 14, 0.9), rgba(12, 10, 8, 0.95));
    border: 1px solid rgba(212, 168, 67, 0.1);
    border-top: 1px solid rgba(212, 168, 67, 0.4);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(212, 168, 67, 0.2);
    transition: all 0.5s ease;
    position: relative;
    overflow: hidden;
  }

  .obsidian-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 60px;
    height: 60px;
    background: radial-gradient(circle at 0 0, rgba(212, 168, 67, 0.3), transparent 70%);
    pointer-events: none;
  }

  .obsidian-card:hover {
    transform: translateY(-4px);
    border-top-color: rgba(212, 168, 67, 0.6);
  }

  .btn-aurora {
    background: linear-gradient(135deg, #7b2ff7 0%, #0bddde 100%);
    @apply rounded-full px-8 py-3 font-bold text-white shadow-lg transition-all duration-300;
  }

  .btn-aurora:hover {
    @apply -translate-y-1 shadow-xl brightness-110;
  }

  .btn-obsidian {
    @apply bg-transparent border border-[#d4a843] text-[#d4a843] px-8 py-3 rounded-none uppercase tracking-[4px] font-mono text-sm transition-all duration-500;
  }

  .btn-obsidian:hover {
    background: rgba(212, 168, 67, 0.08);
    @apply brightness-125;
  }

  
  .glow {
    box-shadow: 0 0 40px -10px rgba(167, 139, 250, 0.3);
  }
  
  .glow-strong {
    box-shadow: 0 0 60px -10px rgba(167, 139, 250, 0.5);
  }
  
  .animate-float {
    animation: float 6s ease-in-out infinite;
  }
  
  .animate-pulse-slow {
    animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }
  
  .animate-shimmer {
    animation: shimmer 2s linear infinite;
  }
  
  .text-balance {
    text-wrap: balance;
  }

  /* Gamma-Style Premium Utilities */
  .gamma-dark-bg {
    background-color: #0f0f0f;
    background-image: 
      radial-gradient(circle at 2px 2px, rgba(255, 255, 255, 0.02) 1px, transparent 0),
      linear-gradient(to bottom, transparent, rgba(0, 0, 0, 0.3));
    background-size: 24px 24px, 100% 100%;
  }

  .text-gamma-gold {
    @apply bg-clip-text text-transparent;
    background-image: linear-gradient(135deg, #fde68a 0%, #fbbf24 50%, #d97706 100%);
  }

  .gamma-glass {
    @apply bg-[#1a1a1a]/40 border border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.5)];
    backdrop-filter: blur(12px);
    transform: translateZ(0);
  }

  .mesh-gradient {
    background-image: 
      radial-gradient(at 0% 0%, hsla(253,16%,7%,1) 0, transparent 50%), 
      radial-gradient(at 50% 0%, hsla(225,39%,30%,0.2) 0, transparent 50%), 
      radial-gradient(at 100% 0%, hsla(339,49%,30%,0.2) 0, transparent 50%);
  }

  .pattern-grain {
    position: relative;
  }

  .pattern-grain::after {
    content: "";
    position: absolute;
    inset: 0;
    opacity: 0.03;
    pointer-events: none;
    z-index: 10;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
  }

  .vignette {
    background: radial-gradient(circle, transparent 40%, rgba(0,0,0,0.4) 100%);
  }

  .aurora-blur {
    filter: blur(80px);
    opacity: 0.6;
    mix-blend-mode: screen;
  }

  .letter-spacing-wide {
    letter-spacing: 6px;
  }

  .font-dm-mono {
    font-family: 'DM Mono', monospace;
  }

  /* Mobile UI Specifics */
  .mobile-nav-bar {
    @apply fixed bottom-0 left-0 right-0 h-20 bg-black/80 backdrop-blur-2xl border-t border-white/5 px-6 flex items-center justify-between z-50 md:hidden;
    box-shadow: 0 -10px 30px rgba(0,0,0,0.5);
  }

  .mobile-nav-item {
    @apply flex flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground transition-all;
  }

  .mobile-nav-item.active {
    @apply text-primary;
  }

  .mobile-fab {
    @apply fixed bottom-24 right-6 w-14 h-14 rounded-2xl bg-primary text-primary-foreground shadow-2xl flex items-center justify-center z-50 md:hidden animate-float;
    box-shadow: 0 8px 24px rgba(212, 168, 67, 0.4);
  }
}


@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-20px);
  }
}

@keyframes aurora { 
  0%{opacity:.7;transform:scale(1) rotate(0deg)}
  100%{opacity:1;transform:scale(1.05) rotate(2deg)} 
}

@keyframes gpfloat {
  0%{bottom:-5px;opacity:0} 
  10%{opacity:1} 
  90%{opacity:.6} 
  100%{bottom:105%;opacity:0}
}

@keyframes brise {
  0%{bottom:-10px;opacity:0}
  10%{opacity:1}
  90%{opacity:1}
  100%{bottom:110%;opacity:0}
}

@keyframes hshift {
  0%{background-position:0 0}
  100%{background-position:40px 40px}
}

@keyframes rainbow {
  0%{background-position:0% 50%}
  50%{background-position:100% 50%}
  100%{background-position:0% 50%}
}

@keyframes crimson-pulse {
  0%{opacity:.5;transform: scale(.9)}
  100%{opacity:1;transform: scale(1.1)}
}

@keyframes blink {
  0%,100%{opacity:1}
  50%{opacity:.3}
}

@keyframes barfill {
  from{width:0}
  to{width:inherit}
}

@keyframes dusk-drift {
  0%{transform:scale(1) translateX(0)}
  100%{transform:scale(1.04) translateX(-10px)}
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: hsl(260 25% 8%);
}

::-webkit-scrollbar-thumb {
  background: hsl(260 15% 25%);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: hsl(265 89% 65%);
}

/* ─────────────────────────────────────────────────────────────────────────────
   PREMIUM THEME CONCEPTS (AS IS FROM ORIGINAL SNIPPET)
   ────────────────────────────────────────────────────────────────────────── */

.theme-card {
  position: relative;
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid rgba(255,255,255,0.08);
  transition: all 0.4s var(--ease);
  cursor: pointer;
  background: #000;
  min-height: 240px;
  display: flex;
  flex-direction: column;
}

.theme-card:hover {
  transform: translateY(-8px);
  border-color: rgba(255,255,255,0.2);
  box-shadow: 0 20px 40px rgba(0,0,0,0.4);
}

.theme-card.selected {
  border-color: #7b2ff7;
  box-shadow: 0 0 0 2px #7b2ff7;
}

/* Theme 1: Aurora Glass */
.t1 { background: #0d0221; }
.t1 .aurora-bg {
  position:absolute;inset:0;
  background:
    radial-gradient(ellipse 60% 40% at 20% 30%,rgba(120,60,255,.45) 0%,transparent 70%),
    radial-gradient(ellipse 50% 50% at 80% 70%,rgba(0,220,180,.35) 0%,transparent 70%),
    radial-gradient(ellipse 40% 60% at 60% 20%,rgba(255,80,180,.25) 0%,transparent 70%);
  animation: aurora 6s ease-in-out infinite alternate;
}
.glass-ui {
  position:relative; z-index:2; padding:24px; height:100%;
  background: rgba(255,255,255,0.03);
  backdrop-filter: blur(12px);
  display:flex; flex-direction:column; justify-content:flex-end;
}

/* Theme 2: Obsidian Royale */
.t2 { background: #08080a; }
.t2 .gold-line {
  position:absolute; top:0; left:0; right:0; height:1px;
  background: linear-gradient(90deg,transparent,#d4a843,transparent);
}
.obsidian-card {
  position:relative; z-index:2; padding:24px; height:100%;
  display:flex; flex-direction:column; justify-content:flex-end;
}

/* Theme 3: Ivory Editorial */
.t3 { background: #f5f0e8; color: #1a1a1a; }
.ed-left {
  position:absolute; left:0; top:0; bottom:0; width:40px;
  border-right: 1px solid rgba(0,0,0,0.05);
  display:flex; align-items:center; justify-content:center;
}
.ed-content {
  margin-left:40px; padding:24px; height:100%;
  display:flex; flex-direction:column; justify-content:center;
}

/* Theme 4: Deep Ocean */
.t4 { background: #000810; }
.ocean-ui {
  padding:24px; height:100%; position:relative; z-index:2;
  display:flex; flex-direction:column; justify-content:flex-end;
}

/* Theme 5: Warm Paper */
.t5 { background: #e8e0d0; color:#3d2b1f; }
.stack-paper {
  position:absolute; inset:12px;
  background: #ddd6c4;
  transform: rotate(-1deg);
  border-radius: 4px; border: 1px solid rgba(0,0,0,0.05);
}

/* Theme 6: Holographic */
.t6 { background: #030308; }
.t6::after {
  content:''; position:absolute; inset:0;
  background: linear-gradient(135deg,rgba(255,255,255,0.05) 0%,transparent 100%);
}
.holo-ui {
  padding:24px; height:100%; position:relative; z-index:2;
  display:flex; flex-direction:column; justify-content:flex-end;
}

/* Theme 7: Crimson Cinema */
.t7 { background: #050005; }
.cinema-ui {
  padding:24px; height:100%; position:relative; z-index:2;
  border-top: 1px solid rgba(220,20,60,0.3);
  display:flex; flex-direction:column; justify-content:flex-end;
}

/* Theme 8: Arctic Precision */
.t8 { background: #f8fafc; color:#0a1628; }
.arctic-ui {
  padding:24px; height:100%; position:relative; z-index:2;
  display:flex; flex-direction:column; justify-content:flex-end;
}

/* Theme 9: Copper Dusk */
.t9 { background: #1a0d00; }
.dusk-ui {
  padding:24px; height:100%; position:relative; z-index:2;
  background: radial-gradient(circle at bottom right, rgba(232,114,12,0.1), transparent 60%);
  display:flex; flex-direction:column; justify-content:flex-end;
}

/* Common UI elements for theme cards */
.theme-badge {
  font-size: 8px; font-weight: 800; letter-spacing: 2px;
  text-transform: uppercase; margin-bottom: 8px; opacity: 0.6;
}
.theme-title {
  font-size: 18px; font-weight: 700; margin-bottom: 4px;
}
.theme-desc {
  font-size: 11px; opacity: 0.5; line-height: 1.4; margin-bottom: 16px;
}
.preview-box {
  margin-top:auto; padding-top:12px; border-top: 1px solid rgba(255,255,255,0.05);
}
.t3 .preview-box, .t5 .preview-box, .t8 .preview-box {
  border-top-color: rgba(0,0,0,0.05);
}

```

--- FILE: src\lib\exportPptx.ts ---
```ts
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/display-name */
import pptxgen from "pptxgenjs";
import type { Slide as StoreSlide } from "../store/slideStore";

// Helper to parse HTML from EditableText to PPTX runs
export const parseHTMLToPptx = (html: string, baseOptions: any = {}) => {
  if (!html) return [{ text: "", options: baseOptions }];
  
  const div = document.createElement('div');
  div.innerHTML = html;
  
  const runs: any[] = [];
  
  const walk = (node: Node, currentOptions: any) => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent) {
        runs.push({ text: node.textContent, options: { ...currentOptions } });
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const nextOptions = { ...currentOptions };
      
      const tag = el.tagName.toLowerCase();
      if (tag === 'b' || tag === 'strong') nextOptions.bold = true;
      if (tag === 'i' || tag === 'em') nextOptions.italic = true;
      if (tag === 'u') nextOptions.underline = true;
      
      // Handle font size from execCommand (1-7)
      if (tag === 'font') {
        const sizeAttr = el.getAttribute('size');
        if (sizeAttr) {
          const sizes: Record<string, number> = {
            '1': 10, '2': 13, '3': 16, '4': 18, '5': 24, '6': 32, '7': 48
          };
          nextOptions.fontSize = sizes[sizeAttr] || currentOptions.fontSize;
        }
      }
      
      node.childNodes.forEach(child => walk(child, nextOptions));
    }
  };
  
  walk(div, baseOptions);
  return runs.length > 0 ? runs : [{ text: html.replace(/<[^>]*>?/gm, ''), options: baseOptions }];
};

export const getThemeBackgroundFill = (theme: string): { color: string } => {
  const darkThemes = ['dark', 'modern', 'business', 'aurora', 'royale', 'ocean', 'holo', 'cinema', 'dusk'];
  const isDark = darkThemes.includes(theme);

  switch (theme) {
    case 'aurora': return { color: '0D0221' };
    case 'royale': return { color: '08080A' };
    case 'cinema': return { color: '050005' };
    case 'holo': return { color: '030308' };
    case 'ocean': return { color: '0A1628' };
    case 'dusk': return { color: '1A0D00' };
    case 'paper': return { color: 'F4EDE4' };
    case 'editorial': return { color: 'F5F0E8' };
    case 'arctic': return { color: 'F8FAFC' };
    default:
      return { color: isDark ? '1A1A2E' : 'FFFFFF' };
  }
};

  export const exportPresentationToPptx = async (slides: StoreSlide[], topic: string, selectedTemplate: string) => {
  console.log("PPTX: exportPresentationToPptx triggered");
    console.log('PPTX: handleDownload triggered');
    if (slides.length === 0) {
      console.warn('PPTX: No slides to export');
      return;
    }

    

    // Helper: Convert an HTTP URL to a base64 data URI (avoids CORS issue inside pptxgenjs)
    const fetchImageAsBase64 = async (url: string): Promise<string | null> => {
      console.log('Fetching image as base64:', url);
      try {
        const response = await fetch(url, { mode: 'cors' });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const blob = await response.blob();
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            console.log('Successfully fetched and converted image:', url);
            resolve(reader.result as string);
          };
          reader.onerror = () => {
            console.error('FileReader error for:', url);
            resolve(null);
          };
          reader.readAsDataURL(blob);
        });
      } catch (err) {
        console.warn('Could not fetch image for PPTX:', url, err);
        return null;
      }
    };

    try {
      const pres = new pptxgen();
      pres.title = topic;
      pres.author = "SlideAI Generator";
      pres.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 widescreen

      // Apply the theme background color logic depending on the template
      const darkThemes = ['dark', 'modern', 'business', 'aurora', 'royale', 'ocean', 'holo', 'cinema', 'dusk'];
      const isDark = darkThemes.includes(selectedTemplate);
      
      let textColor = isDark ? 'FFFFFF' : '1A1A2E';
      let subtextColor = isDark ? 'A1A1AA' : '555555';
      let accentColor = '8B5CF6'; // Default Violet-500
      let cardBg = isDark ? '2A2A3C' : 'FFFFFF';

      // Theme-specific overrides for export
      if (selectedTemplate === 'aurora') {
        accentColor = '7B2FF7';
      } else if (selectedTemplate === 'royale') {
        accentColor = 'D4A843';
        textColor = 'E8D9B0';
      } else if (selectedTemplate === 'cinema') {
        accentColor = 'DC143C';
      } else if (selectedTemplate === 'ocean') {
        accentColor = '00FFC8';
      } else if (selectedTemplate === 'paper') {
        textColor = '3D2B1F';
        subtextColor = '4A3728';
        accentColor = '3D2B1F';
      } else if (selectedTemplate === 'editorial') {
        textColor = '1A1A1A';
        subtextColor = '2D2D2D';
        accentColor = '1A1A1A';
      } else if (selectedTemplate === 'arctic') {
        textColor = '0A1628';
        subtextColor = '1E293B';
        accentColor = '0055CC';
      } else if (selectedTemplate === 'dusk') {
        accentColor = 'E8720C';
        cardBg = '2D1200';
      }

      const slideW = 13.33;

      for (let i = 0; i < slides.length; i++) {
        const slide = slides[i];
        console.log(`PPTX: Processing slide ${i + 1}/${slides.length} (Type: ${slide.type})`);
        const pptSlide = pres.addSlide();
        // Use native pptxgenjs fill instead of SVG data URI
        pptSlide.background = getThemeBackgroundFill(selectedTemplate);

        if (selectedTemplate === 'aurora') {
          pptSlide.addShape(pres.ShapeType.ellipse, { x: -2, y: -2, w: 8, h: 8, fill: { color: '7B2FF7', transparency: 85 } });
          pptSlide.addShape(pres.ShapeType.ellipse, { x: 8, y: 3, w: 7, h: 7, fill: { color: '0BDDDE', transparency: 85 } });
          pptSlide.addShape(pres.ShapeType.ellipse, { x: 3, y: 5, w: 5, h: 5, fill: { color: 'FF50B4', transparency: 90 } });
        } else if (selectedTemplate === 'ocean') {
          for (let r = 0; r < 5; r++) {
            pptSlide.addShape(pres.ShapeType.rect, { x: 2 + r * 2, y: -1, w: 1, h: 10, fill: { color: '00FFC8', transparency: 90 }, rotate: -15 });
          }
          for (let b = 0; b < 15; b++) {
            const size = 0.1 + Math.random() * 0.2;
            const x = Math.random() * 13;
            const y = Math.random() * 7.5;
            pptSlide.addShape(pres.ShapeType.ellipse, { x, y, w: size, h: size, fill: { color: 'FFFFFF', transparency: 80 } });
          }
        } else if (selectedTemplate === 'arctic') {
          for (let g = 0; g < 14; g++) pptSlide.addShape(pres.ShapeType.rect, { x: g, y: 0, w: 0.01, h: 7.5, fill: { color: '0055CC', transparency: 92 } });
          for (let g = 0; g < 8; g++) pptSlide.addShape(pres.ShapeType.rect, { x: 0, y: g, w: 13.33, h: 0.01, fill: { color: '0055CC', transparency: 92 } });
          pptSlide.addShape(pres.ShapeType.rect, { x: 0.5, y: 0.5, w: 0.1, h: 0.1, fill: { color: '0055CC' } });
        } else if (selectedTemplate === 'royale') {
          pptSlide.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.05, fill: { color: 'D4A843' } });
          pptSlide.addShape(pres.ShapeType.rect, { x: 0, y: 7.45, w: 13.33, h: 0.05, fill: { color: 'D4A843' } });
          for (let p = 0; p < 20; p++) {
            const x = Math.random() * 13;
            const y = Math.random() * 7;
            pptSlide.addShape(pres.ShapeType.star5, { x, y, w: 0.1, h: 0.1, fill: { color: 'D4A843', transparency: 70 } });
          }
        } else if (selectedTemplate === 'holo') {
          pptSlide.addShape(pres.ShapeType.ellipse, { x: -1, y: -1, w: 6, h: 6, fill: { color: 'FF0080', transparency: 90 } });
          pptSlide.addShape(pres.ShapeType.ellipse, { x: 8, y: 4, w: 6, h: 6, fill: { color: '00BFFF', transparency: 90 } });
          pptSlide.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 7.5, fill: { color: 'FFFFFF', transparency: 95 } });
        } else if (selectedTemplate === 'cinema') {
          pptSlide.addShape(pres.ShapeType.ellipse, { x: 3, y: 1.5, w: 7, h: 4.5, fill: { color: 'DC143C', transparency: 92 } });
        } else if (selectedTemplate === 'dusk') {
          for (let s = 0; s < 30; s++) {
            pptSlide.addShape(pres.ShapeType.ellipse, { x: Math.random() * 13, y: Math.random() * 7, w: 0.05, h: 0.05, fill: { color: 'FFE080', transparency: 50 } });
          }
          pptSlide.addShape(pres.ShapeType.ellipse, { x: 8, y: -2, w: 8, h: 8, fill: { color: 'E8720C', transparency: 90 } });
        } else if (selectedTemplate === 'paper') {
          pptSlide.addShape(pres.ShapeType.rect, { x: 0.2, y: 0.2, w: 12.9, h: 7.1, fill: { color: 'DDD6C4' }, rotate: 0.5 });
          pptSlide.addShape(pres.ShapeType.rect, { x: 0.3, y: 0.3, w: 12.7, h: 6.9, fill: { color: 'CFC7B5' }, rotate: -0.5 });
        } else if (selectedTemplate === 'editorial') {
          pptSlide.addShape(pres.ShapeType.rect, { x: 0.8, y: 0, w: 0.02, h: 7.5, fill: { color: '1A1A1A', transparency: 85 } });
          pptSlide.addShape(pres.ShapeType.rect, { x: 0, y: 1.2, w: 13.33, h: 0.01, fill: { color: '1A1A1A', transparency: 90 } });
          pptSlide.addText("EDITORIAL VOL. 24", { x: 0.1, y: 5.5, w: 2, h: 0.3, fontSize: 8, color: '1A1A1A', rotate: -90, fontFace: 'Georgia' });
          pptSlide.addText(`PAGE_REF: ${String(slide.id).substring(0, 8)}`, { x: 10, y: 0.5, w: 3, h: 0.3, fontSize: 8, color: '1A1A1A', transparency: 70, align: 'right', fontFace: 'Courier New' });
        }

        // Branding / Watermark
        pptSlide.addText("SLIDE AI", {
          x: 11.5, y: 7.1, w: 1.5, h: 0.3,
          fontSize: 8, fontFace: "Courier New", color: subtextColor,
          transparency: 50, align: 'right'
        });

        // For every slide except title/conclusion, add a header
        if (slide.type !== 'title' && slide.type !== 'conclusion') {
          const headerRuns = parseHTMLToPptx(slide.title || "", { 
            fontSize: 28, bold: true, color: textColor, fontFace: "Times New Roman" 
          });
          pptSlide.addText(headerRuns, {
            x: 0.8, y: 0.4, w: 11.5, h: 0.7, valign: 'middle',
            fit: 'shrink',
            charSpacing: selectedTemplate === 'royale' ? 4 : 0
          });
          
          // Theme-based accent line
          pptSlide.addShape(pres.ShapeType.rect, {
            x: 0.8, y: 1.1, w: 1.2, h: 0.06, fill: { color: accentColor },
            rectRadius: 0.03
          });
        }

        switch (slide.type) {
          case 'title': {
            const titleRuns = parseHTMLToPptx(slide.title || "", { 
              fontSize: 48, bold: true, color: textColor, fontFace: "Times New Roman"
            });
            pptSlide.addText(titleRuns, {
              x: 1.5, y: 1.8, w: slideW - 3, h: 2.0,
              align: "center", valign: "middle",
              fit: 'shrink',
              charSpacing: selectedTemplate === 'royale' ? 8 : 0
            });

            // Center decorative line
            pptSlide.addShape(pres.ShapeType.rect, {
              x: (slideW - 2) / 2, y: 3.9, w: 2.0, h: 0.08, 
              fill: { color: accentColor }, rectRadius: 0.04
            });

            const subtitleText = slide.content.join("  •  ");
            const subtitleRuns = parseHTMLToPptx(subtitleText, {
              fontSize: 18, color: subtextColor, fontFace: "Times New Roman"
            });
            pptSlide.addText(subtitleRuns, {
              x: 2.0, y: 4.2, w: slideW - 4, h: 1.2,
              align: "center", valign: "top",
              fit: 'shrink'
            });

            // Decorative bottom line
            pptSlide.addShape(pres.ShapeType.rect, {
              x: 0.8, y: 7.5 - 0.6, w: 11.73, h: 0.03, 
              fill: { color: accentColor, transparency: 70 }
            });

            // Add a large decorative shape for title slide
            if (selectedTemplate === 'aurora') {
              pptSlide.addShape(pres.ShapeType.ellipse, { x: 10, y: 1, w: 4, h: 4, fill: { color: 'FF50B4', transparency: 90 } });
            } else if (selectedTemplate === 'royale') {
              pptSlide.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.15, fill: { color: 'D4A843' } });
              pptSlide.addShape(pres.ShapeType.rect, { x: 0, y: 7.35, w: 13.33, h: 0.15, fill: { color: 'D4A843' } });
            }
            break;
          }

          case 'bullet': {
            const startY = 1.6;
            const itemHeight = 0.9;

            slide.content.slice(0, 6).forEach((text, i) => {
              const runs = parseHTMLToPptx(text, { 
                fontSize: 17, color: textColor, fontFace: "Times New Roman"
              });
              
              // Custom bullet shape
              let bulletShape = pres.ShapeType.rect;
              let rotation = 45;
              if (selectedTemplate === 'aurora') {
                bulletShape = pres.ShapeType.hexagon;
                rotation = 0;
              } else if (selectedTemplate === 'royale') {
                bulletShape = pres.ShapeType.star5;
                rotation = 0;
              }

              pptSlide.addShape(bulletShape, {
                x: 0.8, y: startY + (i * itemHeight) + 0.25, w: 0.15, h: 0.15,
                fill: { color: accentColor }, rotate: rotation
              });

              pptSlide.addText(runs, {
                x: 1.2, y: startY + (i * itemHeight), w: 10.5, h: itemHeight,
                valign: 'middle',
                fit: 'shrink'
              });
            });
            break;
          }

          case 'content': {
            const cols = 2;
            const cardW = 5.6;
            const cardH = 2.2;
            const gapX = 0.6;
            const gapY = 0.5;
            const startX = (slideW - (cols * cardW + gapX)) / 2;
            const startY = 1.8;

            slide.content.forEach((text, i) => {
              const runs = parseHTMLToPptx(text, { 
                fontSize: 15, color: textColor, fontFace: "Times New Roman"
              });
              const column = i % cols;
              const row = Math.floor(i / cols);
              
              const xPos = startX + column * (cardW + gapX);
              const yPos = startY + row * (cardH + gapY);

              pptSlide.addShape(pres.ShapeType.rect, {
                x: xPos, y: yPos, w: cardW, h: cardH,
                fill: { color: isDark ? '2A2A3C' : 'FFFFFF', transparency: isDark ? 20 : 0 }, 
                rectRadius: 0.15,
                line: { color: isDark ? '3A3A4C' : 'CBD5E1', width: 1 }
              });
              
              // Left accent strip
              pptSlide.addShape(pres.ShapeType.rect, {
                x: xPos + 0.08, y: yPos + 0.35, w: 0.06, h: cardH - 0.7,
                fill: { color: accentColor }
              });

              pptSlide.addText(runs, {
                x: xPos + 0.35, y: yPos + 0.2, w: cardW - 0.55, h: cardH - 0.4,
                valign: "middle", fit: 'shrink'
              });
            });
            break;
          }

          case 'image': {
            let imageData: string | null = slide.image || null;
            const imgX = 0.8, imgY = 1.5, imgW = 5.5, imgH = 4.8;

            // Pre-convert HTTP URLs to base64 to avoid CORS failures in pptxgenjs
            if (imageData && imageData.startsWith('http')) {
              imageData = await fetchImageAsBase64(imageData);
            }

            pptSlide.addShape(pres.ShapeType.rect, {
              x: imgX - 0.08, y: imgY - 0.08, w: imgW + 0.16, h: imgH + 0.16,
              fill: { color: accentColor, transparency: 85 }, rectRadius: 0.1
            });

            if (imageData && imageData.startsWith('data:')) {
              try {
                console.log(`PPTX: Embedding image for slide ${i + 1}`);
                pptSlide.addImage({ data: imageData, x: imgX, y: imgY, w: imgW, h: imgH, rounding: true });
                console.log(`PPTX: Image embedded successfully for slide ${i + 1}`);
              } catch (imgErr) {
                console.error(`PPTX: Image embed failed for slide ${i+1}:`, imgErr);
                pptSlide.addShape(pres.ShapeType.rect, {
                  x: imgX, y: imgY, w: imgW, h: imgH,
                  fill: { color: isDark ? '1A1A2E' : 'F1F5F9' }, rectRadius: 0.1
                });
              }
            } else {
              console.log(`PPTX: No valid image data for slide ${i+1}, using placeholder`);
              pptSlide.addShape(pres.ShapeType.rect, {
                x: imgX, y: imgY, w: imgW, h: imgH,
                fill: { color: isDark ? '1A1A2E' : 'F1F5F9' }, rectRadius: 0.1
              });
            }

            const textStartX = 7.0;
            const textW = 5.5;
            const bulletH = 0.9;

            slide.content.slice(0, 5).forEach((text, i) => {
              const runs = parseHTMLToPptx(text, { 
                fontSize: 15, color: textColor, fontFace: "Times New Roman"
              });
              pptSlide.addText(runs, {
                x: textStartX, y: 1.5 + (i * bulletH), w: textW, h: bulletH,
                bullet: { code: "25B6", color: accentColor } as any,
                valign: 'middle',
                fit: 'shrink'
              });
            });
            break;
          }

          case 'chart': {
            if (slide.chartData && slide.chartData.length > 0) {
              const chartLabels = slide.chartData.map(d => d.label);
              const chartValues = slide.chartData.map(d => d.value);
              
              console.log(`PPTX: Adding chart for slide ${i+1}. Labels:`, chartLabels, 'Values:', chartValues);
              
              // Validate data to prevent pptxgenjs crash
              const hasInvalidData = chartValues.some(v => typeof v !== 'number' || isNaN(v));
              if (hasInvalidData) {
                console.error(`PPTX: Invalid chart data for slide ${i+1}, skipping chart`);
              } else {
                pptSlide.addChart(pres.ChartType.bar, [
                  {
                    name: slide.title || "Data",
                    labels: chartLabels,
                    values: chartValues
                  }
                ], {
                x: 1.0, y: 1.4, w: slideW - 2.0, h: 3.5,
                showValue: true,
                valueFontSize: 11,
                valueFontColor: textColor,
                catAxisLabelColor: textColor,
                catAxisLabelFontSize: 11,
                valAxisLabelColor: subtextColor,
                valAxisLabelFontSize: 10,
                chartColors: [accentColor],
                barGapWidthPct: 60,
                showLegend: false,
                valGridLine: { color: isDark ? '334155' : 'E2E8F0', size: 1 },
                plotArea: { fill: { color: isDark ? '0F172A' : 'F8FAFC', transparency: 50 } },
              } as any);

              // Modern insight bubbles
              const insightStartX = 1.0;
              const insightW = 3.6;
              const insightGap = 0.3;
              const insightY = 5.8;

              slide.content.slice(0, 3).forEach((text, i) => {
                const runs = parseHTMLToPptx(text, { 
                  fontSize: 11, color: textColor, fontFace: "Times New Roman"
                });
                const x = insightStartX + (i * (insightW + insightGap));
                
                pptSlide.addShape(pres.ShapeType.rect, {
                  x: x, y: insightY, w: insightW, h: 1.0,
                  fill: { color: isDark ? '1E293B' : 'FFFFFF', transparency: 30 },
                  rectRadius: 0.1,
                  line: { color: accentColor, width: 1 }
                });
                
                pptSlide.addText(runs, {
                  x: x + 0.1, y: insightY, w: insightW - 0.2, h: 1.0,
                  align: 'center', valign: 'middle',
                  fit: 'shrink'
                });
              });
            }
          }
          break;
        }

          case 'process':
          case 'timeline': {
            console.log(`PPTX: Processing ${slide.type} slide ${i+1}`);
            const maxSteps = Math.min(slide.content.length, 5);
            const startY = 1.6;
            const stepH = 1.0;

            slide.content.slice(0, 5).forEach((text, i) => {
              const runs = parseHTMLToPptx(text, { 
                fontSize: 15, color: textColor, fontFace: "Times New Roman"
              });
              
              // Number badge
              pptSlide.addShape(pres.ShapeType.rect, {
                x: 0.8, y: startY + (i * stepH), w: 0.6, h: 0.6,
                fill: { color: accentColor }, rectRadius: 0.3
              });
              pptSlide.addText((i + 1).toString(), {
                x: 0.8, y: startY + (i * stepH), w: 0.6, h: 0.6,
                align: 'center', valign: 'middle',
                bold: true, fontSize: 18, color: 'FFFFFF'
              });

              // Connector line
              if (i < maxSteps - 1) {
                pptSlide.addShape(pres.ShapeType.rect, {
                  x: 1.07, y: startY + (i * stepH) + 0.6, w: 0.05, h: stepH - 0.6,
                  fill: { color: accentColor, transparency: 60 }
                });
              }

              // Card
              pptSlide.addShape(pres.ShapeType.rect, {
                x: 1.6, y: startY + (i * stepH), w: 10.5, h: 0.8,
                fill: { color: isDark ? '2A2A3C' : 'FFFFFF', transparency: 40 }, 
                rectRadius: 0.1,
                line: { color: isDark ? '334155' : 'E2E8F0', width: 1 }
              });
              
              pptSlide.addText(runs, {
                x: 1.8, y: startY + (i * stepH), w: 10.1, h: 0.8,
                valign: 'middle', fit: 'shrink'
              });
            });
            break;
          }

          case 'comparison': {
            console.log(`PPTX: Processing comparison slide ${i+1}`);
            const colW = 5.2;
            const colH = 4.8;
            const gap = 1.0;
            const startX = (slideW - (2 * colW + gap)) / 2;
            const startY = 1.4;

            // VS badge
            pptSlide.addShape(pres.ShapeType.ellipse, {
              x: (slideW - 0.7) / 2, y: startY + colH / 2 - 0.35, w: 0.7, h: 0.7,
              fill: { color: isDark ? '1A1A2E' : 'FFFFFF' },
              line: { color: accentColor, width: 2 }
            });
            pptSlide.addText("VS", {
              x: (slideW - 0.7) / 2, y: startY + colH / 2 - 0.35, w: 0.7, h: 0.7,
              align: 'center', valign: 'middle',
              fontSize: 12, bold: true, color: accentColor
            });

            // Column A
            pptSlide.addShape(pres.ShapeType.rect, {
              x: startX, y: startY, w: colW, h: colH, 
              fill: { color: cardBg }, rectRadius: 0.15,
              line: { color: accentColor, width: 2 }
            });
            pptSlide.addText("APPROACH A", {
              x: startX, y: startY + 0.2, w: colW, h: 0.5, 
              fontSize: 15, bold: true, color: accentColor, align: 'center'
            });
            const compARuns = parseHTMLToPptx(slide.content[0] || "", {
              fontSize: 13, color: textColor, fontFace: "Times New Roman"
            });
            pptSlide.addText(compARuns, {
              x: startX + 0.3, y: startY + 0.8, w: colW - 0.6, h: colH - 1.1,
              valign: 'top', fit: 'shrink'
            });

            // Column B
            pptSlide.addShape(pres.ShapeType.rect, {
              x: startX + colW + gap, y: startY, w: colW, h: colH, 
              fill: { color: cardBg }, rectRadius: 0.15,
              line: { color: 'AAAAAA', width: 2 }
            });
            pptSlide.addText("APPROACH B", {
              x: startX + colW + gap, y: startY + 0.2, w: colW, h: 0.5, 
              fontSize: 15, bold: true, color: 'AAAAAA', align: 'center'
            });
            const compBRuns = parseHTMLToPptx(slide.content[1] || "", {
              fontSize: 13, color: textColor, fontFace: "Times New Roman"
            });
            pptSlide.addText(compBRuns, {
              x: startX + colW + gap + 0.3, y: startY + 0.8, w: colW - 0.6, h: colH - 1.1,
              valign: 'top', fit: 'shrink'
            });
            break;
          }

          case 'perspective': {
            console.log(`PPTX: Processing perspective slide ${i+1}`);
            const cardW = 3.3;
            const cardH = 4.5;
            const gap = 0.5;
            const totalWidth = 3 * cardW + 2 * gap;
            const startX = (slideW - totalWidth) / 2;
            const startY = 1.6;

            slide.content.slice(0, 3).forEach((item, i) => {
              const xPos = startX + (i * (cardW + gap));
              // Stagger Y to simulate 3D perspective in static PPT
              const yOffset = Math.abs(i - 1) * 0.2;
              
              // Shadow/Glow effect (simulated with a slightly larger rectangle)
              if (i === 1) {
                pptSlide.addShape(pres.ShapeType.rect, {
                  x: xPos - 0.05, y: startY + yOffset - 0.05, w: cardW + 0.1, h: cardH + 0.1,
                  fill: { color: accentColor, transparency: 80 }, rectRadius: 0.2
                });
              }

              // Card background
              pptSlide.addShape(pres.ShapeType.rect, {
                x: xPos, y: startY + yOffset, w: cardW, h: cardH,
                fill: { color: cardBg }, rectRadius: 0.2,
                line: { color: i === 1 ? accentColor : isDark ? '3A3A4C' : 'E0E0E8', width: i === 1 ? 2 : 1 }
              });

              // Number indicator
              pptSlide.addShape(pres.ShapeType.rect, {
                x: xPos + 0.3, y: startY + yOffset + 0.3, w: 0.6, h: 0.6,
                fill: { color: accentColor }, rectRadius: 0.15
              });
              pptSlide.addText(`0${i + 1}`, {
                x: xPos + 0.3, y: startY + yOffset + 0.3, w: 0.6, h: 0.6,
                align: 'center', valign: 'middle',
                bold: true, fontSize: 18, color: 'FFFFFF'
              });

              // Content text
              const contentRuns = parseHTMLToPptx(item, {
                fontSize: 14, color: textColor, fontFace: "Times New Roman", bold: true
              });
              pptSlide.addText(contentRuns, {
                x: xPos + 0.3, y: startY + yOffset + 1.2, w: cardW - 0.6, h: cardH - 1.8,
                valign: 'top', fit: 'shrink'
              });

              // Bottom accent bar
              pptSlide.addShape(pres.ShapeType.rect, {
                x: xPos + 0.3, y: startY + yOffset + cardH - 0.5, w: 1, h: 0.08,
                fill: { color: accentColor }
              });
            });
            break;
          }

          case 'conclusion': {
            console.log(`PPTX: Processing conclusion slide ${i+1}`);
            pptSlide.addShape(pres.ShapeType.ellipse, {
              x: (slideW - 1.3) / 2, y: 1.0, w: 1.3, h: 1.3,
              fill: { color: accentColor }
            });
            pptSlide.addText("✓", {
              x: (slideW - 1.3) / 2, y: 1.0, w: 1.3, h: 1.3,
              align: 'center', valign: 'middle',
              fontSize: 42, color: 'FFFFFF', bold: true
            });
            
            const concTitleRuns = parseHTMLToPptx(slide.title || "", {
              fontSize: 42, bold: true, color: textColor, fontFace: "Times New Roman"
            });
            pptSlide.addText(concTitleRuns, {
              x: 1.5, y: 2.6, w: slideW - 3, h: 1.0, 
              align: 'center', valign: 'middle',
              fit: 'shrink',
              charSpacing: selectedTemplate === 'royale' ? 6 : 0
            });

            const concRuns = parseHTMLToPptx(slide.content.join("  |  "), {
              fontSize: 16, color: subtextColor, fontFace: "Times New Roman"
            });
            pptSlide.addText(concRuns, {
              x: 2.0, y: 4.8, w: slideW - 4, h: 0.8, align: 'center', fit: 'shrink'
            });

            // Decorative bottom line
            pptSlide.addShape(pres.ShapeType.rect, {
              x: 0.8, y: 7.5 - 0.6, w: 11.73, h: 0.03, 
              fill: { color: accentColor, transparency: 70 }
            });

            // Conclusion slide extra flair
            pptSlide.addShape(pres.ShapeType.star5, {
              x: 1.0, y: 1.0, w: 0.5, h: 0.5, fill: { color: accentColor, transparency: 50 }
            });
            pptSlide.addShape(pres.ShapeType.star5, {
              x: 11.8, y: 6.0, w: 0.5, h: 0.5, fill: { color: accentColor, transparency: 50 }
            });
            break;
          }

          default: {
            const defaultRuns = parseHTMLToPptx(slide.content.join("\n"), {
              fontSize: 18, color: textColor, fontFace: "Times New Roman"
            });
            pptSlide.addText(defaultRuns, {
              x: 1.0, y: 2.0, w: slideW - 2.0, h: 4.5, align: 'center'
            });
          }
        }
      }

      // Use blob output + manual download for reliable cross-browser support
      console.log('Generating PPTX blob...');
      const blob = await pres.write({ outputType: 'blob' }) as Blob;
      console.log('Blob generated successfully, size:', blob.size);
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${topic.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'presentation'}.pptx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      
    } catch (e) {
      console.error('CRITICAL PPTX Export Error:', e);
      if (e instanceof Error) {
        console.error('Error Message:', e.message);
        console.error('Error Stack:', e.stack);
      }
      
    } finally {
      
    }
  };

```

--- FILE: src\lib\utils.ts ---
```ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

```

--- FILE: src\main.tsx ---
```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

```

--- FILE: src\store\slideStore.ts ---
```ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface Slide {
  id: number;
  title: string;
  content: string[];
  type: 'title' | 'content' | 'bullet' | 'quote' | 'image' | 'chart' | 'timeline' | 'comparison' | 'process' | 'conclusion' | 'quiz' | 'perspective';
  originalType?: 'title' | 'content' | 'bullet' | 'quote' | 'image' | 'chart' | 'timeline' | 'comparison' | 'process' | 'conclusion' | 'quiz' | 'perspective';
  layout: string;
  imagePrompt?: string;
  stockKeywords?: string;
  image?: string; // For user uploaded images
  icon?: string; // For Lucide icons
  speakerNotes?: string;
  chartData?: { label: string, value: number }[];
  correctAnswer?: number;
}

export interface Presentation {
  id: string;
  topic: string;
  description: string;
  slides: Slide[];
  selectedTemplate: string;
  createdAt: number;
  updatedAt: number;
}

interface User {
  name: string;
  email: string;
}

interface SlideState {
  view: 'landing' | 'editor' | 'dashboard' | 'profile' | 'pricing';
  user: User | null;
  presentations: Presentation[];
  currentPresentationId: string | null;
  
  slides: Slide[];
  currentSlide: number;
  topic: string;
  description: string;
  selectedTemplate: string;
  isPresenterMode: boolean;
  
  setView: (view: 'landing' | 'editor' | 'dashboard' | 'profile' | 'pricing') => void;
  setUser: (user: User | null) => void;
  setSlides: (slides: Slide[]) => void;
  setCurrentSlide: (index: number) => void;
  setTopic: (topic: string) => void;
  setDescription: (desc: string) => void;
  setSelectedTemplate: (template: string) => void;
  setPresenterMode: (isPresenter: boolean) => void;
  
  // Dashboard Actions
  savePresentation: () => void;
  loadPresentation: (id: string) => void;
  deletePresentation: (id: string) => void;
  createNewPresentation: () => void;
  logout: () => void;
  
  updateSlideTitle: (id: number, title: string) => void;
  updateSlideContent: (id: number, content: string[]) => void;
  updateSlideContentItem: (id: number, index: number, item: string) => void;
  updateSlideImage: (id: number, imageBase64: string) => void;
  updateSlideIcon: (id: number, icon: string) => void;
  updateSlideImagePrompt: (id: number, prompt: string) => void;
  updateChartData: (id: number, data: { label: string, value: number }[]) => void;
  updateSlideType: (id: number, type: Slide['type']) => void;
  addSlide: (afterIndex: number) => void;
  deleteSlide: (index: number) => void;
  duplicateSlide: (index: number) => void;
  moveSlide: (oldIndex: number, newIndex: number) => void;
  reset: () => void;
}

export const useSlideStore = create<SlideState>()(
  persist(
    (set, get) => ({
      view: 'landing',
      user: null,
      presentations: [],
      currentPresentationId: null,
      
      slides: [],
      currentSlide: 0,
      topic: '',
      description: '',
      selectedTemplate: 'modern',
      isPresenterMode: false,
      
      setView: (view) => set({ view }),
      setUser: (user) => set({ user }),
      setSlides: (slides) => set({ slides }),
      setCurrentSlide: (currentSlide) => set({ currentSlide }),
      setTopic: (topic) => set({ topic }),
      setDescription: (description) => set({ description }),
      setSelectedTemplate: (selectedTemplate) => set({ selectedTemplate }),
      setPresenterMode: (isPresenterMode) => set({ isPresenterMode }),
      
      savePresentation: () => {
        const { slides, topic, description, selectedTemplate, currentPresentationId, presentations } = get();
        if (slides.length === 0) return;

        const now = Date.now();
        const id = currentPresentationId || Math.random().toString(36).substring(7);
        
        const newPresentation: Presentation = {
          id,
          topic,
          description,
          slides,
          selectedTemplate,
          createdAt: presentations.find(p => p.id === id)?.createdAt || now,
          updatedAt: now
        };

        set((state) => ({
          presentations: [
            newPresentation,
            ...state.presentations.filter(p => p.id !== id)
          ],
          currentPresentationId: id
        }));
      },

      loadPresentation: (id: string) => {
        const presentation = get().presentations.find(p => p.id === id);
        if (presentation) {
          set({
            currentPresentationId: id,
            slides: presentation.slides,
            topic: presentation.topic,
            description: presentation.description,
            selectedTemplate: presentation.selectedTemplate,
            currentSlide: 0
          });
        }
      },

      deletePresentation: (id: string) => {
        set((state) => ({
          presentations: state.presentations.filter(p => p.id !== id),
          currentPresentationId: state.currentPresentationId === id ? null : state.currentPresentationId
        }));
      },

      createNewPresentation: () => {
        set({
          currentPresentationId: null,
          slides: [],
          topic: '',
          description: '',
          selectedTemplate: 'modern',
          currentSlide: 0
        });
      },

      logout: () => {
        set({
          user: null,
          presentations: [],
          currentPresentationId: null,
          slides: [],
          currentSlide: 0,
          topic: '',
          description: '',
          selectedTemplate: 'modern'
        });
      },
      
      updateSlideTitle: (id, title) => set((state) => ({
        slides: state.slides.map(slide => slide.id === id ? { ...slide, title } : slide)
      })),
      
      updateSlideContent: (id, content) => set((state) => ({
        slides: state.slides.map(slide => slide.id === id ? { ...slide, content } : slide)
      })),

      updateSlideContentItem: (id, index, item) => set((state) => ({
        slides: state.slides.map(slide => {
          if (slide.id === id) {
            const newContent = [...slide.content];
            newContent[index] = item;
            return { ...slide, content: newContent };
          }
          return slide;
        })
      })),
      
      updateSlideImage: (id, imageBase64) => set((state) => ({
        slides: state.slides.map(slide => slide.id === id ? { ...slide, image: imageBase64, icon: undefined } : slide)
      })),

      updateSlideIcon: (id, icon) => set((state) => ({
        slides: state.slides.map(slide => slide.id === id ? { ...slide, icon, image: undefined } : slide)
      })),

      updateSlideImagePrompt: (id, prompt) => set((state) => ({
        slides: state.slides.map(slide => slide.id === id ? { ...slide, imagePrompt: prompt } : slide)
      })),
      
      updateChartData: (id, chartData) => set((state) => ({
        slides: state.slides.map(slide => slide.id === id ? { ...slide, chartData } : slide)
      })),

      updateSlideType: (id, type) => set((state) => ({
        slides: state.slides.map(slide => slide.id === id ? { ...slide, type, originalType: undefined } : slide)
      })),

      addSlide: (afterIndex) => set((state) => {
        const newId = Date.now();
        const newSlide: Slide = {
          id: newId,
          title: 'New Slide',
          content: ['Add your content here'],
          type: 'content',
          layout: 'left',
          speakerNotes: '',
        };
        const newSlides = [...state.slides];
        newSlides.splice(afterIndex + 1, 0, newSlide);
        return { slides: newSlides, currentSlide: afterIndex + 1 };
      }),

      deleteSlide: (index) => set((state) => {
        if (state.slides.length <= 1) return state;
        const newSlides = state.slides.filter((_, i) => i !== index);
        const newCurrent = Math.min(state.currentSlide, newSlides.length - 1);
        return { slides: newSlides, currentSlide: newCurrent };
      }),

      duplicateSlide: (index) => set((state) => {
        const original = state.slides[index];
        if (!original) return state;
        const duplicate: Slide = { ...original, id: Date.now() };
        const newSlides = [...state.slides];
        newSlides.splice(index + 1, 0, duplicate);
        return { slides: newSlides, currentSlide: index + 1 };
      }),
      
      moveSlide: (oldIndex, newIndex) => set((state) => {
        const newSlides = [...state.slides];
        const [movedSlide] = newSlides.splice(oldIndex, 1);
        newSlides.splice(newIndex, 0, movedSlide);
        return { slides: newSlides };
      }),
      
      reset: () => set({ slides: [], currentSlide: 0, topic: '', description: '', selectedTemplate: 'modern' }),
    }),
    {
      name: 'slideai-storage',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);

```

--- FILE: src\vite-env.d.ts ---
```ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_OPENAI_API_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
```

--- FILE: electron\main.js ---
```js
const { app, BrowserWindow } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development';

function createWindow() {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false, // Don't show until ready-to-show
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false // Temporarily disabled if you still have CORS issues locally, but better left true in production normally
    },
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#0e0b17', // Match the Slide AI background exactly
      symbolColor: '#a78bfa',
      height: 38
    }
  });

  // the window should cleanly show without flashing white
  mainWindow.once('ready-to-show', () => {
    mainWindow.maximize();
    mainWindow.show();
  });

  if (isDev) {
    // In development mode, point to the Vite dev server
    mainWindow.loadURL('http://localhost:5174');
    mainWindow.webContents.openDevTools();
  } else {
    // In production, point to the built React index.html
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

// This method will be called when Electron has finished initialization
app.whenReady().then(() => {
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Quit when all windows are closed, except on macOS.
app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

```

--- FILE: electron\preload.js ---
```js
const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object to the web page
contextBridge.exposeInMainWorld('electronAPI', {
    // Provide an example ping method if we need to expand desktop functionality later
    ping: () => ipcRenderer.invoke('ping')
});

```
