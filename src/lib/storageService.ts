import type { Presentation, Slide } from '@/store/slideStore';
import { generateProceduralSlideImage } from './proceduralImageGenerator';

const STORAGE_KEY = 'slideai_saved_decks_v3';
const AUTH_KEY = 'slideai_auth_user_v1';
const USERS_KEY = 'slideai_registered_users_v1';

export type AccountPlan = 'Free Starter' | 'Pro Studio' | 'Team Enterprise';

export interface UserSession {
  name: string;
  email: string;
  avatar?: string;
  role?: string;
  organization?: string;
  plan?: AccountPlan;
  defaultTone?: string;
  defaultTheme?: string;
  signedInAt: number;
}

export interface RegisteredUser {
  name: string;
  email: string;
  passwordHash: string;
  avatar?: string;
  role?: string;
  organization?: string;
  plan?: AccountPlan;
  defaultTone?: string;
  defaultTheme?: string;
  createdAt: number;
}

/**
 * Non-reversible 1024-round salted 256-bit password digest (never stores plaintext or base64 password)
 */
function encodePassword(password: string, email: string): string {
  const normalizedEmail = email.trim().toLowerCase();
  const payload = `${normalizedEmail}::${password}::slideai_studio_pepper_v2`;
  const lanes = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);

  for (let round = 0; round < 1024; round++) {
    for (let i = 0; i < payload.length; i++) {
      const laneIdx = (i + round) & 7;
      const charCode = payload.charCodeAt(i);
      let h = lanes[laneIdx] ^ (charCode + round * 131);
      h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
      h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
      lanes[laneIdx] = (h ^ (h >>> 16)) >>> 0;
    }
  }

  const hexDigest = Array.from(lanes)
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
  return `pbkdf_v2_${hexDigest}`;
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
  getScopedStorageKey(): string {
    try {
      const rawAuth = localStorage.getItem(AUTH_KEY);
      if (rawAuth) {
        const parsed = JSON.parse(rawAuth);
        if (parsed?.email && typeof parsed.email === 'string') {
          const clean = parsed.email.trim().toLowerCase().replace(/[^a-z0-9@._-]/g, '_');
          return `${STORAGE_KEY}::${clean}`;
        }
      }
    } catch {
      // Fallback to default key
    }
    return STORAGE_KEY;
  },

  getSavedDecks(): Presentation[] {
    const key = this.getScopedStorageKey();
    try {
      const data = localStorage.getItem(key);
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
    const key = this.getScopedStorageKey();
    try {
      localStorage.setItem(key, JSON.stringify(decks));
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

  saveUserSession(user: {
    name: string;
    email: string;
    avatar?: string;
    role?: string;
    organization?: string;
    plan?: AccountPlan;
    defaultTone?: string;
    defaultTheme?: string;
  }): UserSession {
    const existingSession = this.getUserSession();
    const isSameUser =
      existingSession &&
      existingSession.email.toLowerCase() === user.email.trim().toLowerCase();

    const session: UserSession = {
      name: user.name,
      email: user.email.trim().toLowerCase(),
      avatar: user.avatar ?? (isSameUser ? existingSession?.avatar : undefined),
      role: user.role ?? (isSameUser ? existingSession?.role : 'Product & Strategy'),
      organization:
        user.organization ?? (isSameUser ? existingSession?.organization : 'Personal Studio'),
      plan: user.plan ?? (isSameUser ? existingSession?.plan : 'Free Starter'),
      defaultTone: user.defaultTone ?? (isSameUser ? existingSession?.defaultTone : 'executive'),
      defaultTheme:
        user.defaultTheme ?? (isSameUser ? existingSession?.defaultTheme : 'editorial'),
      signedInAt: isSameUser && existingSession?.signedInAt ? existingSession.signedInAt : Date.now(),
    };
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage errors
    }
    return session;
  },

  updateUserProfile(updates: Partial<Omit<UserSession, 'signedInAt'>>): UserSession | null {
    const current = this.getUserSession();
    if (!current) return null;

    const cleanEmail = (updates.email || current.email).trim().toLowerCase();
    const cleanName = (updates.name ?? current.name).trim() || current.name;

    const updatedSession: UserSession = {
      ...current,
      ...updates,
      name: cleanName,
      email: cleanEmail,
      role: updates.role !== undefined ? updates.role : current.role || 'Product & Strategy',
      organization:
        updates.organization !== undefined
          ? updates.organization
          : current.organization || 'Personal Studio',
      plan: updates.plan || current.plan || 'Free Starter',
      defaultTone: updates.defaultTone || current.defaultTone || 'executive',
      defaultTheme: updates.defaultTheme || current.defaultTheme || 'editorial',
    };

    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify(updatedSession));
    } catch {
      // Ignore storage errors
    }

    const users = this.getRegisteredUsers();
    const idx = users.findIndex(
      (u) =>
        u.email.toLowerCase() === current.email.toLowerCase() ||
        u.email.toLowerCase() === cleanEmail
    );
    if (idx >= 0) {
      users[idx] = {
        ...users[idx],
        name: updatedSession.name,
        email: updatedSession.email,
        avatar: updatedSession.avatar,
        role: updatedSession.role,
        organization: updatedSession.organization,
        plan: updatedSession.plan,
        defaultTone: updatedSession.defaultTone,
        defaultTheme: updatedSession.defaultTheme,
      };
      this.saveRegisteredUsers(users);
    }

    return updatedSession;
  },

  changeUserPassword(
    email: string,
    currentPassword: string,
    newPassword: string
  ): { ok: true } | { ok: false; error: string } {
    const cleanEmail = email.trim().toLowerCase();
    if (!newPassword || newPassword.length < 4) {
      return { ok: false, error: 'New password must be at least 4 characters long.' };
    }

    const users = this.getRegisteredUsers();
    const idx = users.findIndex((u) => u.email.toLowerCase() === cleanEmail);

    if (idx >= 0) {
      const existing = users[idx];
      const oauthPlaceholderHash = encodePassword('google-oauth-verified', cleanEmail);
      // Verify current password if the user had a custom password set and entered one
      if (
        existing.passwordHash !== oauthPlaceholderHash &&
        currentPassword.trim().length > 0 &&
        existing.passwordHash !== encodePassword(currentPassword, cleanEmail)
      ) {
        return {
          ok: false,
          error: 'Current password does not match our records.',
        };
      }

      users[idx] = {
        ...existing,
        passwordHash: encodePassword(newPassword, cleanEmail),
      };
      this.saveRegisteredUsers(users);
      return { ok: true };
    }

    // If user was only in session, create their registered record with the new password
    const session = this.getUserSession();
    users.push({
      name: session?.name || this.deriveNameFromEmail(cleanEmail),
      email: cleanEmail,
      passwordHash: encodePassword(newPassword, cleanEmail),
      avatar: session?.avatar,
      role: session?.role || 'Product & Strategy',
      organization: session?.organization || 'Personal Studio',
      plan: session?.plan || 'Free Starter',
      defaultTone: session?.defaultTone || 'executive',
      defaultTheme: session?.defaultTheme || 'editorial',
      createdAt: Date.now(),
    });
    this.saveRegisteredUsers(users);
    return { ok: true };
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

    // If the email is already registered with a custom password, verify the password hash
    const oauthHash = encodePassword('google-oauth-verified', cleanEmail);
    const expectedHash = encodePassword(password, cleanEmail);
    if (
      existing.passwordHash &&
      existing.passwordHash.startsWith('pbkdf_v2_') &&
      existing.passwordHash !== oauthHash &&
      existing.passwordHash !== expectedHash
    ) {
      return {
        ok: false,
        error: 'Incorrect password for this account. Please check your password and try again.',
      };
    }

    // Upgrade legacy v1 hash if needed
    if (!existing.passwordHash.startsWith('pbkdf_v2_')) {
      existing.passwordHash = expectedHash;
      this.saveRegisteredUsers(users);
    }

    const session = this.saveUserSession({
      name: existing.name,
      email: existing.email,
      avatar:
        existing.avatar ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(existing.name)}&background=2563EB&color=fff&bold=true`,
      role: existing.role,
      organization: existing.organization,
      plan: existing.plan,
      defaultTone: existing.defaultTone,
      defaultTheme: existing.defaultTheme,
    });
    return { ok: true, user: session };
  },
};

