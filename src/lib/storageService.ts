import type { Presentation, Slide } from '@/store/slideStore';
import { generateProceduralSlideImage } from './proceduralImageGenerator';

const STORAGE_KEY = 'slideai_saved_decks_v3';
const AUTH_KEY = 'slideai_auth_user_v1';
const USERS_KEY = 'slideai_registered_users_v1';

export interface UserSession {
  name: string;
  email: string;
  avatar?: string;
  signedInAt: number;
}

export interface RegisteredUser {
  name: string;
  email: string;
  passwordHash: string;
  avatar?: string;
  createdAt: number;
}

function encodePassword(password: string, email: string): string {
  const salted = `${email.trim().toLowerCase()}::${password}::slideai_salt_v1`;
  let hash = 2166136261;
  for (let i = 0; i < salted.length; i++) {
    hash ^= salted.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `v1_${(hash >>> 0).toString(16)}_${btoa(unescape(encodeURIComponent(password)))}`;
}

export function sanitizeDeckVisuals(deck: Presentation): Presentation {
  const theme = deck.selectedTemplate || 'editorial';
  const sanitizedSlides: Slide[] = (deck.slides || []).map((slide) => {
    const prompt =
      slide.imagePrompt ||
      `${slide.title || deck.topic || 'System Architecture'} — ${
        Array.isArray(slide.content) && typeof slide.content[0] === 'string'
          ? slide.content[0]
          : '3D Isometric Visual'
      }`;

    const needsProceduralImage =
      slide.type === 'image' &&
      (!slide.image ||
        slide.image.startsWith('data:image/svg+xml') ||
        slide.image.startsWith('data:image/png') ||
        slide.image.includes('unsplash.com') ||
        slide.image.includes('pollinations.ai'));

    const updatedContent = Array.isArray(slide.content)
      ? slide.content.map((item) => {
          if (item && typeof item === 'object' && item.type === 'image') {
            if (
              !item.url ||
              item.url.startsWith('data:image/svg+xml') ||
              item.url.includes('unsplash.com') ||
              item.url.includes('pollinations.ai')
            ) {
              return {
                ...item,
                url: generateProceduralSlideImage(
                  item.prompt || item.caption || slide.title || 'Slide Visual',
                  theme,
                  item.style || '3D Isometric Render'
                ),
              };
            }
          }
          return item;
        })
      : [];

    if (needsProceduralImage) {
      return {
        ...slide,
        imagePrompt: prompt,
        image: generateProceduralSlideImage(prompt, theme, 'System Architecture Diagram'),
        content: updatedContent,
      };
    }

    return {
      ...slide,
      content: updatedContent,
    };
  });

  return {
    ...deck,
    slides: sanitizedSlides,
  };
}

const RAW_DEMO_DECKS: Presentation[] = [
  {
    id: 'demo-orbitai-startup',
    topic: 'OrbitAI: Autonomous Developer Workflows',
    description:
      'Seed pitch deck for next-generation AI developer agents with verified code generation and automated testing.',
    selectedTemplate: 'aurora',
    createdAt: Date.now() - 86400000 * 3,
    updatedAt: Date.now() - 86400000 * 3,
    slides: [
      {
        id: 101,
        title: 'orbitai: autonomous developer workflows',
        content: [
          'The next frontier of generative software engineering',
          'Empowering 10x developer velocity with zero cognitive overhead',
        ],
        type: 'title',
        layout: 'center',
        imagePrompt:
          '3D isometric visualization of glowing blue neural network nodes and autonomous code pipelines',
        stockKeywords: 'technology artificial intelligence architecture',
        speakerNotes:
          'Welcome investors and partners. Today we present OrbitAI, the platform turning natural language intent into self-healing microservices.',
      },
      {
        id: 102,
        title: 'Executive Summary & The Problem',
        content: [
          'Engineers spend 68% of their sprint cycle on boilerplate, refactoring, and regression maintenance.',
          'Existing copilot tools suggest fragmented snippets without end-to-end architectural context.',
          'OrbitAI autonomously creates, tests, and deploys verified pull requests directly to repository branches.',
          'Early enterprise beta testers report a 4.2x reduction in cycle time across core microservice migrations.',
        ],
        type: 'bullet',
        layout: 'left',
        stockKeywords: 'business engineering software technology',
        speakerNotes:
          'Modern engineering organizations are bottlenecked by context switching. We automate the full delivery loop.',
      },
      {
        id: 103,
        title: 'System Architecture & Flow',
        content: [
          'Dual-engine reasoning verifies syntax and integration test coverage in sandboxed containers.',
          'Real-time stream telemetry auto-detects bottlenecks and generates automated pull requests.',
        ],
        type: 'image',
        layout: 'split',
        imagePrompt:
          '3D isometric cloud system architecture diagram showing interconnected microservice nodes, telemetry conduits, and verified sandbox containers',
        stockKeywords: 'network server architecture cloud',
        speakerNotes:
          'Our decoupled microservice engine executes real-time code verification in isolated ephemeral sandboxes.',
      },
      {
        id: 104,
        title: 'Enterprise Adoption & ARR Trajectory',
        content: [
          'ARR scaled from $120K to $1.8M in 10 months',
          'Net Dollar Retention (NDR) currently stands at 148%',
          'Enterprise pipeline for Q4 represents $4.5M in expansion',
        ],
        type: 'chart',
        layout: 'left',
        chartData: [
          { label: 'Q1', value: 120 },
          { label: 'Q2', value: 380 },
          { label: 'Q3', value: 920 },
          { label: 'Q4', value: 1800 },
        ],
        stockKeywords: 'chart finance growth metrics',
        speakerNotes:
          'Our revenue trajectory reflects explosive organic expansion within engineering cohorts.',
      },
      {
        id: 105,
        title: 'Phased Deployment Roadmap',
        content: [
          'Phase 1: CLI & GitHub Actions Integration - Seamless repo onboarding in under 60 seconds',
          'Phase 2: Self-Healing CI/CD Telemetry - Automated bug remediation and test generation',
          'Phase 3: Multi-Agent Enterprise Orchestration - Full autonomous sprint task completion',
        ],
        type: 'process',
        layout: 'center',
        stockKeywords: 'workflow roadmap timeline project',
        speakerNotes:
          'Our product roadmap balances immediate developer delight with enterprise governance.',
      },
      {
        id: 106,
        title: 'The Investment Ask & Next Steps',
        content: [
          'Raising $4.5M Seed Round to accelerate core LLM reasoning engine and scale enterprise GTM',
          'Join us in redefining how modern software is architected, tested, and shipped',
          'Contact founders@orbitai.dev for access keys and documentation',
        ],
        type: 'conclusion',
        layout: 'center',
        stockKeywords: 'success victory celebration target',
        speakerNotes: 'Thank you for your partnership. We invite you to join us on this journey.',
      },
    ],
  },
  {
    id: 'demo-executive-strategy',
    topic: 'Executive Strategy: Global Enterprise Scale',
    description:
      'Q4 Strategic review and OKR alignment deck designed for executive board presentations and leadership summits.',
    selectedTemplate: 'royale',
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000 * 2,
    slides: [
      {
        id: 201,
        title: 'global enterprise scale: strategic imperatives',
        content: [
          'Navigating market shifts, driving operational resilience, and securing multi-year advantage',
        ],
        type: 'title',
        layout: 'center',
        stockKeywords: 'luxury gold obsidian business executive',
        speakerNotes:
          'Good morning executive committee. Today we align on our multi-year strategic imperatives.',
      },
      {
        id: 202,
        title: 'Core Strategic Pillars',
        content: [
          'Operational Excellence: Streamlining procurement and logistics to capture 320bps margin expansion.',
          'Platform Expansion: Transitioning single-product customers into multi-suite ecosystem contracts.',
          'Global Footprint: Scaling localized infrastructure in APAC and EMEA to capture regional enterprise demand.',
        ],
        type: 'content',
        layout: 'center',
        stockKeywords: 'strategy vision leadership pillars',
        speakerNotes:
          'These three pillars will anchor our resource allocation across all business units for the next 24 months.',
      },
      {
        id: 203,
        title: 'Global Infrastructure & Telemetry Topology',
        content: [
          'Multi-region sovereign cloud clusters guarantee 99.995% uptime across North America, EMEA, and APAC.',
          'Automated compliance routing enforces zero-trust data residency across all enterprise subsidiaries.',
        ],
        type: 'image',
        layout: 'split',
        imagePrompt:
          'Executive 3D system architecture diagram of global enterprise cloud clusters and financial data pipelines',
        stockKeywords: 'global architecture network enterprise',
        speakerNotes:
          'Our global infrastructure topology ensures resilient, low-latency execution across every operating region.',
      },
      {
        id: 204,
        title: 'Regional Revenue Distribution',
        content: [
          'North America continues strong performance with 42% revenue contribution.',
          'APAC emerged as the fastest-growing quadrant with 84% YoY increase in contract velocity.',
        ],
        type: 'chart',
        layout: 'left',
        chartData: [
          { label: 'North America', value: 85 },
          { label: 'EMEA', value: 65 },
          { label: 'APAC', value: 110 },
          { label: 'LATAM', value: 35 },
        ],
        stockKeywords: 'analytics global finance chart',
        speakerNotes:
          'As visualized here, our international diversification has substantially reduced concentration risk.',
      },
      {
        id: 205,
        title: 'Strategic Architecture Comparison',
        content: [
          'Legacy Monolithic Approach: High maintenance overhead, weekly deployment cycles, complex rollback risks.',
          'Modern Distributed Ecosystem: Near-instant deployments, decoupled operational risk, 99.995% SLA reliability.',
        ],
        type: 'comparison',
        layout: 'center',
        stockKeywords: 'comparison strategy system versus',
        speakerNotes:
          'A direct comparison highlights why migrating to modern decoupled foundations is an urgent priority.',
      },
      {
        id: 206,
        title: 'Execution Timelines & Governance',
        content: [
          'Q1: Infrastructure Audit & Baseline KPI Establishment',
          'Q2: Pilot Migration & Leadership Dashboard Rollout',
          'Q3: Full Global Production Deployment Across All Subsidiaries',
        ],
        type: 'timeline',
        layout: 'left',
        stockKeywords: 'timeline schedule milestone governance',
        speakerNotes:
          'Our governance committee will review telemetry weekly to safeguard rollout milestones.',
      },
    ],
  },
  {
    id: 'demo-forma-design-system',
    topic: 'Studio Forma: Next-Gen Design Systems',
    description:
      'Editorial design system showcase highlighting typography hierarchy, color scales, spatial tokens, and tactile motion principles.',
    selectedTemplate: 'editorial',
    createdAt: Date.now() - 86400000 * 1,
    updatedAt: Date.now() - 86400000 * 1,
    slides: [
      {
        id: 301,
        title: 'forma: the architecture of tactile design',
        content: [
          'A disciplined design constitution for high-craft digital surfaces',
          'Dimensional minimalism, editorial typography, and spatial rhythm',
        ],
        type: 'title',
        layout: 'center',
        stockKeywords: 'design typography editorial paper minimalism',
        speakerNotes:
          'Design systems should elevate product voice, not homogenize it. Today we present Forma.',
      },
      {
        id: 302,
        title: 'Foundational Design Constitution',
        content: [
          'Typographic Hierarchy: Crisp display headings paired with precision monospaced metadata labels.',
          'Dimensional Daylight Surfaces: Pure white elevated cards on a cool alabaster canvas with soft diffused shadows.',
          'Palette Temperance: Deep ink typography punctuated by electric royal blue and emerald status accents.',
        ],
        type: 'bullet',
        layout: 'left',
        stockKeywords: 'graphic design principles layout typography',
        speakerNotes:
          'These core tenets guarantee that every product surface feels bespoke, intentional, and authoritative.',
      },
      {
        id: 303,
        title: 'Spatial Token & Component Architecture',
        content: [
          'Design tokens compile automatically from Figma primitives into CSS variables and React components.',
          'Zero-latency visual regression testing verifies contrast and spatial alignment on every commit.',
        ],
        type: 'image',
        layout: 'split',
        imagePrompt:
          'Editorial daylight architectural visualization of modular UI design tokens and spatial glass layers',
        stockKeywords: 'design architecture minimalism editorial',
        speakerNotes:
          'Our token architecture bridges design exploration and production engineering with zero translation loss.',
      },
      {
        id: 304,
        title: 'Spatial Rhythm & Grid Harmony',
        content: [
          'Consistent 8pt spatial grid anchors all visual layouts',
          'Fluid viewport scaling guarantees flawless multi-device typography',
          'Micro-interactions provide immediate tactile feedback',
        ],
        type: 'perspective',
        layout: 'center',
        stockKeywords: '3d perspective cards architecture art',
        speakerNotes:
          'Spatial harmony is what transforms simple UI components into an immersive tactile experience.',
      },
      {
        id: 305,
        title: 'The Future of Product Craft',
        content: [
          'Design is not decoration - it is the fundamental voice and posture of our brand',
          'Access our open-source token repository at design.slideai.dev',
          'Crafted with precision for designers, engineers, and founders',
        ],
        type: 'conclusion',
        layout: 'center',
        stockKeywords: 'editorial art design finish minimalism',
        speakerNotes: 'Thank you. Let us build digital tools that stand the test of time.',
      },
    ],
  },
];

export const DEMO_DECKS: Presentation[] = RAW_DEMO_DECKS.map(sanitizeDeckVisuals);

export const storageService = {
  getSavedDecks(): Presentation[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(sanitizeDeckVisuals);
        }
      }
    } catch {
      // Fall through to demo decks
    }
    const hydratedDemos = DEMO_DECKS.map(sanitizeDeckVisuals);
    this.saveAllDecks(hydratedDemos);
    return hydratedDemos;
  },

  saveAllDecks(decks: Presentation[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(decks));
    } catch {
      // Ignore storage quota exceptions cleanly
    }
  },

  saveDeck(deck: Presentation): void {
    const decks = this.getSavedDecks();
    const sanitized = sanitizeDeckVisuals({ ...deck, updatedAt: Date.now() });
    const existingIndex = decks.findIndex((d) => d.id === sanitized.id);

    if (existingIndex >= 0) {
      decks[existingIndex] = sanitized;
    } else {
      decks.unshift(sanitized);
    }
    this.saveAllDecks(decks);
  },

  deleteDeck(id: string): void {
    const decks = this.getSavedDecks().filter((d) => d.id !== id);
    this.saveAllDecks(decks);
  },

  duplicateDeck(id: string): Presentation | null {
    const decks = this.getSavedDecks();
    const original = decks.find((d) => d.id === id);
    if (!original) return null;

    const duplicated: Presentation = sanitizeDeckVisuals({
      ...original,
      id: `deck-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      topic: `${original.topic} (Copy)`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      slides: original.slides.map((s, idx) => ({
        ...s,
        id: Date.now() + idx,
      })),
    });

    decks.unshift(duplicated);
    this.saveAllDecks(decks);
    return duplicated;
  },

  renameDeck(id: string, newTopic: string): void {
    const decks = this.getSavedDecks();
    const target = decks.find((d) => d.id === id);
    if (target) {
      target.topic = newTopic;
      target.updatedAt = Date.now();
      this.saveAllDecks(decks);
    }
  },

  resetToDemoDecks(): Presentation[] {
    const hydratedDemos = DEMO_DECKS.map(sanitizeDeckVisuals);
    this.saveAllDecks(hydratedDemos);
    return hydratedDemos;
  },

  getUserSession(): UserSession | null {
    try {
      const data = localStorage.getItem(AUTH_KEY);
      if (data) return JSON.parse(data);
    } catch {
      // Ignore parse errors
    }
    return null;
  },

  saveUserSession(user: { name: string; email: string; avatar?: string }): UserSession {
    const session: UserSession = {
      ...user,
      signedInAt: Date.now(),
    };
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage errors
    }
    return session;
  },

  clearUserSession(): void {
    try {
      localStorage.removeItem(AUTH_KEY);
    } catch {
      // Ignore storage errors
    }
  },

  getRegisteredUsers(): RegisteredUser[] {
    try {
      const data = localStorage.getItem(USERS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore parse errors
    }
    return [];
  },

  saveRegisteredUsers(users: RegisteredUser[]): void {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch {
      // Ignore storage errors
    }
  },

  deriveNameFromEmail(email: string): string {
    const prefix = (email.split('@')[0] || 'Studio User')
      .replace(/[0-9]+$/g, '')
      .replace(/[._-]+/g, ' ')
      .trim();
    if (!prefix) return 'Studio User';
    return prefix
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  },

  upsertGoogleUser(profile: { name: string; email: string; avatar?: string }): UserSession {
    const cleanEmail = profile.email.trim().toLowerCase();
    const cleanName = (profile.name || '').trim() || this.deriveNameFromEmail(cleanEmail);
    const avatar =
      profile.avatar ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=2563EB&color=fff&bold=true`;

    const users = this.getRegisteredUsers();
    const existingIdx = users.findIndex((u) => u.email.toLowerCase() === cleanEmail);
    if (existingIdx >= 0) {
      users[existingIdx] = {
        ...users[existingIdx],
        name: cleanName,
        avatar,
      };
    } else {
      users.unshift({
        name: cleanName,
        email: cleanEmail,
        passwordHash: encodePassword('google-oauth-verified', cleanEmail),
        avatar,
        createdAt: Date.now(),
      });
    }
    this.saveRegisteredUsers(users);
    return this.saveUserSession({ name: cleanName, email: cleanEmail, avatar });
  },

  registerUser(
    name: string,
    email: string,
    password: string
  ): { ok: true; user: UserSession } | { ok: false; error: string } {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim() || this.deriveNameFromEmail(cleanEmail);

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!password || password.length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters long.' };
    }

    const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=152036&color=fff&bold=true`;
    const users = this.getRegisteredUsers();
    const existingIdx = users.findIndex((u) => u.email.toLowerCase() === cleanEmail);

    if (existingIdx >= 0) {
      users[existingIdx] = {
        ...users[existingIdx],
        name: cleanName,
        passwordHash: encodePassword(password, cleanEmail),
        avatar: users[existingIdx].avatar || avatar,
      };
      this.saveRegisteredUsers(users);
      const session = this.saveUserSession({
        name: users[existingIdx].name,
        email: cleanEmail,
        avatar: users[existingIdx].avatar || avatar,
      });
      return { ok: true, user: session };
    }

    const newUser: RegisteredUser = {
      name: cleanName,
      email: cleanEmail,
      passwordHash: encodePassword(password, cleanEmail),
      avatar,
      createdAt: Date.now(),
    };

    users.push(newUser);
    this.saveRegisteredUsers(users);

    const session = this.saveUserSession({ name: cleanName, email: cleanEmail, avatar });
    return { ok: true, user: session };
  },

  authenticateUser(
    email: string,
    password: string,
    nameHint?: string
  ): { ok: true; user: UserSession } | { ok: false; error: string } {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!password) {
      return { ok: false, error: 'Please enter your password.' };
    }

    const users = this.getRegisteredUsers();
    const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);

    // If the email isn't registered in localStorage yet, automatically register and sign them in on the spot
    if (!existing) {
      const derivedName = (nameHint || '').trim() || this.deriveNameFromEmail(cleanEmail);
      const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(derivedName)}&background=2563EB&color=fff&bold=true`;
      const newUser: RegisteredUser = {
        name: derivedName,
        email: cleanEmail,
        passwordHash: encodePassword(password, cleanEmail),
        avatar,
        createdAt: Date.now(),
      };
      users.push(newUser);
      this.saveRegisteredUsers(users);
      const session = this.saveUserSession({
        name: derivedName,
        email: cleanEmail,
        avatar,
      });
      return { ok: true, user: session };
    }

    const session = this.saveUserSession({
      name: existing.name,
      email: existing.email,
      avatar:
        existing.avatar ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(existing.name)}&background=2563EB&color=fff&bold=true`,
    });
    return { ok: true, user: session };
  },
};

