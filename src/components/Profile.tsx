import React, { useState, useMemo, useEffect } from 'react';
import {
  User,
  Mail,
  Shield,
  CreditCard,
  LogOut,
  ArrowLeft,
  Check,
  Sparkles,
  Layers,
  FolderOpen,
  Trash2,
  Edit3,
  Copy,
  ExternalLink,
  Palette,
  Sliders,
  Lock,
  Building2,
  Briefcase,
  Search,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Cloud,
  Download,
  Upload,
  RefreshCw,
  BarChart3,
  Share2,
} from 'lucide-react';
import { useSlideStore, type Presentation } from '@/store/slideStore';
import {
  storageService,
  type AccountPlan,
  type CloudSyncConfig,
} from '@/lib/storageService';
import { templates } from '@/constants';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { CursorRing } from './CursorRing';
import { Logo } from './Logo';
import { BrandKitModal } from './BrandKitModal';

interface ProfileProps {
  onBack: () => void;
  onOpenDeck?: (deck: Presentation) => void;
  onNavigatePricing?: () => void;
}

type ProfileSection =
  | 'presentations'
  | 'brand-kit'
  | 'cloud-backup'
  | 'edit-profile'
  | 'security'
  | 'billing';

const NARRATIVE_TONES = [
  { id: 'executive', label: 'Executive Briefing', desc: 'Board-ready clarity, ROI & strategic takeaways' },
  { id: 'persuasive', label: 'Persuasive Pitch', desc: 'High-conviction storytelling for investors & clients' },
  { id: 'technical', label: 'Technical Architecture', desc: 'System topology, benchmarks & deep specifications' },
  { id: 'educational', label: 'Structured Guide', desc: 'Step-by-step frameworks & instructional clarity' },
];

const PLAN_DETAILS: {
  id: AccountPlan;
  price: string;
  period: string;
  badgeColor: string;
  summary: string;
  features: string[];
}[] = [
  {
    id: 'Free Starter',
    price: '$0',
    period: 'forever',
    badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
    summary: 'Essential browser-based presentation creation and native PPTX/PDF export.',
    features: [
      'Unlimited local presentation decks',
      'Client-side PowerPoint (.pptx) & PDF export',
      'Full inline slide & speaker notes editor',
      'Fullscreen presenter & teleprompter mode',
    ],
  },
  {
    id: 'Pro Studio',
    price: '$16',
    period: 'per month',
    badgeColor: 'bg-blue-50 text-[#2563EB] border-blue-200',
    summary: 'Full editorial & spatial studio for founders, product leaders, and consultants.',
    features: [
      'Unlimited AI-synthesized multi-slide decks',
      'All 9 curated 16:9 visual themes',
      'AI Image Studio & procedural 3D visual engine',
      'Custom narrative tone & slide count calibration',
    ],
  },
  {
    id: 'Team Enterprise',
    price: '$39',
    period: 'per seat / month',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    summary: 'Standardized brand governance and shared presentation architecture for teams.',
    features: [
      'Everything in Pro Studio',
      'Shared organization theme & typography defaults',
      'Presentation version history & JSON backups',
      'Priority workspace support',
    ],
  },
];

export function Profile({ onBack, onOpenDeck, onNavigatePricing }: ProfileProps) {
  const {
    user,
    setUser,
    logout,
    presentations,
    loadPresentation,
    deletePresentation,
    selectedTemplate,
    setSelectedTemplate,
    setView,
    reset,
    brandKit,
    setBrandKit,
  } = useSlideStore();

  const [activeTab, setActiveTab] = useState<ProfileSection>('presentations');
  const [isBrandKitModalOpen, setIsBrandKitModalOpen] = useState(false);

  // Saved presentations search & inline rename state
  const [deckSearch, setDeckSearch] = useState('');
  const [editingDeckId, setEditingDeckId] = useState<string | null>(null);
  const [editingDeckTitle, setEditingDeckTitle] = useState('');
  const [localDecks, setLocalDecks] = useState<Presentation[]>(() =>
    storageService.getSavedDecks()
  );

  // Cloud Sync & Workspace Backup state (Feature 10)
  const [cloudConfig, setCloudConfig] = useState<CloudSyncConfig>(() =>
    storageService.getCloudSyncConfig()
  );
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);

  // Sync localDecks whenever store presentations change
  useEffect(() => {
    setLocalDecks(storageService.getSavedDecks());
  }, [presentations]);

  // Edit Profile form state initialized from real logged-in user
  const [nameInput, setNameInput] = useState(user?.name || '');
  const [avatarInput, setAvatarInput] = useState(user?.avatar || '');
  const [roleInput, setRoleInput] = useState(user?.role || 'Product & Strategy Lead');
  const [orgInput, setOrgInput] = useState(user?.organization || 'SlideAI Workspace');
  const [defaultToneInput, setDefaultToneInput] = useState(user?.defaultTone || 'executive');
  const [defaultThemeInput, setDefaultThemeInput] = useState(
    user?.defaultTheme || selectedTemplate || 'aesthetics'
  );

  useEffect(() => {
    if (user) {
      setNameInput(user.name || '');
      setAvatarInput(user.avatar || '');
      setRoleInput(user.role || 'Product & Strategy Lead');
      setOrgInput(user.organization || 'SlideAI Workspace');
      setDefaultToneInput(user.defaultTone || 'executive');
      setDefaultThemeInput(user.defaultTheme || selectedTemplate || 'aesthetics');
    }
  }, [user, selectedTemplate]);

  // Security / Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Real computed metrics from saved presentations (called unconditionally before early return)
  const savedDecksList = localDecks.length > 0 ? localDecks : presentations;
  const totalSavedDecks = savedDecksList.length;
  const totalSlidesCreated = useMemo(
    () =>
      savedDecksList.reduce(
        (sum, deck) => sum + (Array.isArray(deck.slides) ? deck.slides.length : 0),
        0
      ),
    [savedDecksList]
  );

  const filteredDecks = useMemo(() => {
    const q = deckSearch.trim().toLowerCase();
    if (!q) return savedDecksList;
    return savedDecksList.filter(
      (d) =>
        d.topic.toLowerCase().includes(q) ||
        (d.description || '').toLowerCase().includes(q)
    );
  }, [savedDecksList, deckSearch]);

  if (!user) return null;

  const activePlan: AccountPlan = user.plan || 'Free Starter';
  const activePlanInfo =
    PLAN_DETAILS.find((p) => p.id === activePlan) || PLAN_DETAILS[0];

  const currentThemeObj =
    templates.find((t) => t.id === (user.defaultTheme || selectedTemplate)) ||
    templates[0];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameInput.trim();
    if (!cleanName) {
      toast.error('Please enter your display name.');
      return;
    }

    const updated = storageService.updateUserProfile({
      name: cleanName,
      avatar:
        avatarInput.trim() ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=2563EB&color=fff&bold=true`,
      role: roleInput.trim() || 'Product & Strategy Lead',
      organization: orgInput.trim() || 'SlideAI Workspace',
      defaultTone: defaultToneInput,
      defaultTheme: defaultThemeInput,
    });

    if (updated) {
      setUser(updated);
      setSelectedTemplate(defaultThemeInput);
      toast.success('Profile and studio defaults saved.');
    }
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);

    if (!newPassword || newPassword.length < 4) {
      const msg = 'New password must be at least 4 characters long.';
      setPasswordStatus({ type: 'error', message: msg });
      toast.error(msg);
      return;
    }

    if (newPassword !== confirmPassword) {
      const msg = 'New password and confirmation do not match.';
      setPasswordStatus({ type: 'error', message: msg });
      toast.error(msg);
      return;
    }

    const result = storageService.changeUserPassword(
      user.email,
      currentPassword,
      newPassword
    );

    if (!result.ok) {
      setPasswordStatus({ type: 'error', message: result.error });
      toast.error(result.error);
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    const successMsg = 'Your studio password has been updated and hashed securely.';
    setPasswordStatus({ type: 'success', message: successMsg });
    toast.success('Password updated successfully.');
  };

  const handleSelectPlanInProfile = (planId: AccountPlan) => {
    if (planId === activePlan) return;
    const updated = storageService.updateUserProfile({ plan: planId });
    if (updated) {
      setUser(updated);
      toast.success(`Account plan updated to ${planId}.`);
    }
  };

  const handleOpenDeckInEditor = (deck: Presentation) => {
    if (onOpenDeck) {
      onOpenDeck(deck);
      return;
    }
    loadPresentation(deck.id);
    setView('editor');
  };

  const handleStartRename = (deck: Presentation) => {
    setEditingDeckId(deck.id);
    setEditingDeckTitle(deck.topic);
  };

  const handleCommitRename = (id: string) => {
    const trimmed = editingDeckTitle.trim();
    if (trimmed) {
      storageService.renameDeck(id, trimmed);
      const refreshed = storageService.getSavedDecks();
      setLocalDecks(refreshed);
      useSlideStore.setState({ presentations: refreshed });
      toast.success('Presentation renamed.');
    }
    setEditingDeckId(null);
  };

  const handleDuplicateDeck = (deck: Presentation) => {
    storageService.duplicateDeck(deck.id);
    const refreshed = storageService.getSavedDecks();
    setLocalDecks(refreshed);
    useSlideStore.setState({ presentations: refreshed });
    toast.success(`Duplicated "${deck.topic}"`);
  };

  const handleDeleteDeck = (deck: Presentation) => {
    deletePresentation(deck.id);
    setLocalDecks(storageService.getSavedDecks());
    toast.success(`Deleted "${deck.topic}"`);
  };

  const handleCopyShareLink = (deck: Presentation) => {
    const url = `${window.location.origin}${window.location.pathname}?deck=${deck.id}`;
    navigator.clipboard.writeText(url).catch(() => {});
    toast.success(`Copied shareable link for "${deck.topic}"`);
  };

  // Feature 10: Export / Import Workspace Backup & Cloud Sync
  const handleExportBackup = () => {
    storageService.exportWorkspaceBackup();
    toast.success('Exported complete workspace JSON backup!');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const res = storageService.importWorkspaceBackup(reader.result);
        if (res.ok) {
          const refreshed = storageService.getSavedDecks();
          setLocalDecks(refreshed);
          useSlideStore.setState({
            presentations: refreshed,
            brandKit: res.brandKit,
          });
          toast.success(`Imported ${res.count} presentations & brand settings!`);
        } else {
          toast.error(res.error);
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSaveCloudConfig = async () => {
    setIsSyncingCloud(true);
    try {
      const saved = storageService.saveCloudSyncConfig(cloudConfig);
      setCloudConfig(saved);
      const result = await storageService.syncWorkspaceToCloud();
      setCloudConfig(storageService.getCloudSyncConfig());
      if (result.ok) {
        toast.success(
          result.mode === 'cloud'
            ? 'Workspace synced to Supabase cloud endpoint!'
            : 'Workspace snapshot saved & synced across browser tabs!'
        );
      } else {
        toast.error('Cloud sync failed.');
      }
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handleSignOut = () => {
    logout();
    toast.success('Signed out of SlideAI Studio.');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#152036] relative overflow-x-hidden font-sans pb-24">
      <CursorRing />
      <div className="fixed inset-0 architectural-grid pointer-events-none z-0 opacity-60" />

      {/* Top Editorial Navigation Header */}
      <header className="sticky top-0 z-30 bg-[#F8FAFC]/90 backdrop-blur-xl border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200/90 text-xs font-semibold text-slate-600 hover:text-[#152036] shadow-2xs transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Studio</span>
            </button>
            <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <Logo size="sm" />
              <span className="text-xs font-semibold text-[#152036] tracking-tight">
                Account & Studio Settings
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {onNavigatePricing && (
              <button
                type="button"
                onClick={onNavigatePricing}
                className="px-3.5 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200/90 text-xs font-semibold text-[#152036] hover:text-[#2563EB] transition-colors cursor-pointer"
              >
                View Pricing
              </button>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-red-50 border border-slate-200/90 hover:border-red-200 text-xs font-semibold text-slate-600 hover:text-red-600 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-10 space-y-8">
        {/* User Identity Banner */}
        <section className="bg-white rounded-3xl border border-slate-200/90 shadow-[0_12px_36px_-12px_rgba(21,32,54,0.06)] p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 bg-[#F8FAFC] shrink-0 shadow-xs">
                <img
                  src={
                    user.avatar ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=2563EB&color=fff&bold=true`
                  }
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1
                    className="text-2xl sm:text-3xl font-semibold text-[#152036] tracking-tight"
                    style={{ fontFamily: "'Newsreader', 'Playfair Display', Georgia, serif" }}
                  >
                    {user.name}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${activePlanInfo.badgeColor}`}
                  >
                    <Sparkles className="w-3 h-3" />
                    {activePlan}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {user.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    {user.role || 'Product & Strategy Lead'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    {user.organization || 'SlideAI Workspace'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  reset();
                  setView('landing');
                }}
                className="px-4 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Presentation</span>
              </button>
              <button
                type="button"
                onClick={() => setIsBrandKitModalOpen(true)}
                className="px-4 py-2.5 rounded-full bg-[#F8FAFC] hover:bg-blue-50 border border-slate-200/90 text-xs font-semibold text-[#152036] hover:text-[#2563EB] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Palette className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Brand Kit</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('edit-profile')}
                className="px-4 py-2.5 rounded-full bg-[#F8FAFC] hover:bg-slate-200/70 border border-slate-200/90 text-xs font-semibold text-[#152036] transition-colors cursor-pointer"
              >
                Edit Profile
              </button>
            </div>
          </div>

          {/* 4 Real Workspace Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-100">
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-1">
                <span>Saved Decks</span>
                <FolderOpen className="w-4 h-4 text-[#2563EB]" />
              </div>
              <div className="text-2xl font-bold text-[#152036] tracking-tight">
                {totalSavedDecks}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Stored in your browser library
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-1">
                <span>Total Slides Created</span>
                <Layers className="w-4 h-4 text-[#10B981]" />
              </div>
              <div className="text-2xl font-bold text-[#152036] tracking-tight">
                {totalSlidesCreated}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Across {totalSavedDecks} {totalSavedDecks === 1 ? 'presentation' : 'presentations'}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-1">
                <span>Current Default Theme</span>
                <Palette className="w-4 h-4 text-[#2563EB]" />
              </div>
              <div className="text-lg font-bold text-[#152036] tracking-tight truncate">
                {currentThemeObj?.name || 'Editorial Studio'}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 capitalize">
                Brand Kit: {brandKit.enabled ? brandKit.companyName : 'Standard'}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-1">
                <span>Account Plan</span>
                <CreditCard className="w-4 h-4 text-[#2563EB]" />
              </div>
              <div className="text-lg font-bold text-[#152036] tracking-tight">
                {activePlan}
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('billing')}
                className="text-[11px] font-semibold text-[#2563EB] hover:underline mt-0.5 cursor-pointer"
              >
                Manage subscription →
              </button>
            </div>
          </div>
        </section>

        {/* Main Two-Column Settings & Library Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Navigation Rail */}
          <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/90 p-2.5 shadow-2xs space-y-1">
            {[
              {
                id: 'presentations' as const,
                label: 'My Saved Presentations',
                icon: FolderOpen,
                badge: String(totalSavedDecks),
              },
              {
                id: 'brand-kit' as const,
                label: 'Brand Kit & Tokens',
                icon: Palette,
                badge: brandKit.enabled ? 'ON' : undefined,
              },
              {
                id: 'cloud-backup' as const,
                label: 'Cloud Sync & Backup',
                icon: Cloud,
              },
              {
                id: 'edit-profile' as const,
                label: 'Edit Profile & Defaults',
                icon: User,
              },
              {
                id: 'security' as const,
                label: 'Security & Password',
                icon: Shield,
              },
              {
                id: 'billing' as const,
                label: 'Billing & Plan',
                icon: CreditCard,
              },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#152036] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-[#F8FAFC] hover:text-[#152036]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#2563EB]'}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="pt-2 mt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>

          {/* Right Content Area */}
          <div className="lg:col-span-9">
            <AnimatePresence mode="wait">
              {activeTab === 'presentations' && (
                <motion.div
                  key="presentations"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                    <div>
                      <h2
                        className="text-xl sm:text-2xl font-semibold text-[#152036] tracking-tight"
                        style={{ fontFamily: "'Newsreader', 'Playfair Display', Georgia, serif" }}
                      >
                        My Saved Presentations
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Open, rename, duplicate, share, or inspect DocSend-style engagement analytics.
                      </p>
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <Input
                        type="text"
                        placeholder="Filter saved decks..."
                        value={deckSearch}
                        onChange={(e) => setDeckSearch(e.target.value)}
                        className="pl-9 h-9 bg-[#F8FAFC] border-slate-200 text-xs rounded-xl"
                      />
                    </div>
                  </div>

                  {filteredDecks.length === 0 ? (
                    <div className="text-center py-14 px-4 rounded-2xl bg-[#F8FAFC] border border-dashed border-slate-200 space-y-3">
                      <FolderOpen className="w-8 h-8 text-slate-400 mx-auto" />
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-[#152036]">
                          No matching presentations found
                        </h3>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto">
                          Create a new presentation in the studio to save it to your account library.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={onBack}
                        className="px-4 py-2 rounded-full bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition-colors cursor-pointer"
                      >
                        Go to Studio Generator
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredDecks.map((deck) => {
                        const isRenaming = editingDeckId === deck.id;
                        const themeName =
                          templates.find((t) => t.id === deck.selectedTemplate)?.name ||
                          'Editorial';
                        const analytics = storageService.getDeckAnalytics(
                          deck.id,
                          deck.slides?.length || 8
                        );
                        const updatedDate = new Date(
                          deck.updatedAt || Date.now()
                        ).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        });

                        return (
                          <div
                            key={deck.id}
                            className="group rounded-2xl border border-slate-200/90 bg-[#F8FAFC]/60 hover:bg-white hover:border-slate-300 p-5 flex flex-col justify-between gap-4 transition-all shadow-2xs"
                          >
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] text-[11px] font-semibold">
                                    <Layers className="w-3 h-3" />
                                    {deck.slides?.length || 0} slides
                                  </span>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-mono font-semibold">
                                    <BarChart3 className="w-2.5 h-2.5" />
                                    {analytics.totalViews} views · {analytics.avgCompletionRate}%
                                  </span>
                                </div>
                                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                                  <Clock className="w-3 h-3" />
                                  {updatedDate}
                                </span>
                              </div>

                              {isRenaming ? (
                                <div className="flex items-center gap-2 pt-1">
                                  <Input
                                    value={editingDeckTitle}
                                    onChange={(e) => setEditingDeckTitle(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleCommitRename(deck.id);
                                      if (e.key === 'Escape') setEditingDeckId(null);
                                    }}
                                    autoFocus
                                    className="h-8 text-xs bg-white border-slate-300 rounded-lg"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleCommitRename(deck.id)}
                                    className="px-3 h-8 rounded-lg bg-[#2563EB] text-white text-xs font-semibold shrink-0 cursor-pointer"
                                  >
                                    Save
                                  </button>
                                </div>
                              ) : (
                                <h3
                                  onClick={() => handleOpenDeckInEditor(deck)}
                                  className="text-base font-semibold text-[#152036] group-hover:text-[#2563EB] transition-colors line-clamp-2 cursor-pointer"
                                >
                                  {deck.topic}
                                </h3>
                              )}

                              <p className="text-xs text-slate-500 line-clamp-2">
                                {typeof deck.slides?.[0]?.content?.[0] === 'string'
                                  ? deck.slides[0].content[0]
                                  : deck.description || `Theme: ${themeName}`}
                              </p>
                            </div>

                            <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenDeckInEditor(deck)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#152036] hover:bg-[#2563EB] text-white text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>Open in Editor</span>
                              </button>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleCopyShareLink(deck)}
                                  title="Copy Public Share Link"
                                  className="p-2 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-blue-50 transition-colors cursor-pointer"
                                >
                                  <Share2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleStartRename(deck)}
                                  title="Rename Presentation"
                                  className="p-2 rounded-lg text-slate-500 hover:text-[#152036] hover:bg-slate-100 transition-colors cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDuplicateDeck(deck)}
                                  title="Duplicate Presentation"
                                  className="p-2 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-blue-50 transition-colors cursor-pointer"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteDeck(deck)}
                                  title="Delete Presentation"
                                  className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'brand-kit' && (
                <motion.div
                  key="brand-kit"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                    <div>
                      <h2
                        className="text-xl sm:text-2xl font-semibold text-[#152036] tracking-tight"
                        style={{ fontFamily: "'Newsreader', 'Playfair Display', Georgia, serif" }}
                      >
                        Organization Brand Kit & Design Tokens
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Standardize your company watermark, hex colors, and typography across every slide & PPTX export.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsBrandKitModalOpen(true)}
                      className="px-4 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Palette className="w-3.5 h-3.5" />
                      <span>Open Interactive Brand Kit Studio</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-1">
                      <span className="text-[11px] text-slate-500">Organization Name</span>
                      <div className="text-base font-bold text-[#152036]">
                        {brandKit.companyName}
                      </div>
                      <span className="text-[11px] font-mono text-emerald-600">
                        {brandKit.enabled ? 'Watermark Enabled' : 'Watermark Disabled'}
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-2">
                      <span className="text-[11px] text-slate-500">Brand Hex Tokens</span>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold">
                          <span
                            className="w-4 h-4 rounded-full border border-slate-200"
                            style={{ backgroundColor: brandKit.primaryColor }}
                          />
                          {brandKit.primaryColor}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold">
                          <span
                            className="w-4 h-4 rounded-full border border-slate-200"
                            style={{ backgroundColor: brandKit.accentColor }}
                          />
                          {brandKit.accentColor}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-1">
                      <span className="text-[11px] text-slate-500">Typography Pairing</span>
                      <div className="text-xs font-semibold text-[#152036] truncate">
                        {brandKit.headingFont.split(',')[0]}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        Body: {brandKit.bodyFont.split(',')[0]}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
                    <div>
                      <div className="text-xs font-semibold text-[#152036]">
                        Toggle Brand Watermark on All Presentations
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Automatically renders your brand badge and accent line on every slide canvas.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setBrandKit({ enabled: !brandKit.enabled });
                        toast.success(
                          !brandKit.enabled
                            ? 'Brand Kit watermark enabled.'
                            : 'Brand Kit watermark disabled.'
                        );
                      }}
                      className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        brandKit.enabled
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {brandKit.enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                </motion.div>
              )}

              {activeTab === 'cloud-backup' && (
                <motion.div
                  key="cloud-backup"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6"
                >
                  <div className="border-b border-slate-100 pb-5">
                    <h2
                      className="text-xl sm:text-2xl font-semibold text-[#152036] tracking-tight"
                      style={{ fontFamily: "'Newsreader', 'Playfair Display', Georgia, serif" }}
                    >
                      Cloud Sync & Workspace Backup
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Export or import portable JSON workspace backups, or connect an optional Supabase cloud endpoint.
                    </p>
                  </div>

                  {/* Portable JSON Workspace Backup */}
                  <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-[#152036]">
                        Portable Workspace Snapshot (.JSON)
                      </h3>
                      <p className="text-xs text-slate-500">
                        Includes all {totalSavedDecks} saved presentations, Brand Kit tokens, and engagement analytics.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleExportBackup}
                        className="px-4 py-2.5 rounded-full bg-[#152036] hover:bg-[#2563EB] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export JSON Backup</span>
                      </button>

                      <label className="px-4 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-[#152036] inline-flex items-center gap-1.5 transition-colors cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span>Import JSON Backup</span>
                        <input
                          type="file"
                          accept=".json,application/json"
                          onChange={handleImportBackup}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Optional Supabase Cloud Sync */}
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-[#152036] flex items-center gap-2">
                          <Cloud className="w-4 h-4 text-[#2563EB]" />
                          <span>Supabase / REST Cloud Persistence (Optional)</span>
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Real-time cross-tab browser sync is always active. Optionally connect a Supabase project URL to mirror backups.
                        </p>
                      </div>
                      {cloudConfig.lastSyncedAt && (
                        <span className="text-[11px] font-mono text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                          Synced {new Date(cloudConfig.lastSyncedAt).toLocaleTimeString()}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#152036]">
                          Supabase Project URL
                        </label>
                        <Input
                          value={cloudConfig.supabaseUrl}
                          onChange={(e) =>
                            setCloudConfig((prev) => ({
                              ...prev,
                              supabaseUrl: e.target.value,
                            }))
                          }
                          placeholder="https://xyzcompany.supabase.co"
                          className="bg-[#F8FAFC] border-slate-200 rounded-xl h-10 text-xs font-mono"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#152036]">
                          Supabase Public Anon Key
                        </label>
                        <Input
                          type="password"
                          value={cloudConfig.supabaseAnonKey}
                          onChange={(e) =>
                            setCloudConfig((prev) => ({
                              ...prev,
                              supabaseAnonKey: e.target.value,
                            }))
                          }
                          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                          className="bg-[#F8FAFC] border-slate-200 rounded-xl h-10 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        onClick={handleSaveCloudConfig}
                        disabled={isSyncingCloud}
                        className="px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${isSyncingCloud ? 'animate-spin' : ''}`}
                        />
                        <span>{isSyncingCloud ? 'Syncing...' : 'Save & Sync Workspace'}</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'edit-profile' && (
                <motion.div
                  key="edit-profile"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6"
                >
                  <div className="border-b border-slate-100 pb-5">
                    <h2
                      className="text-xl sm:text-2xl font-semibold text-[#152036] tracking-tight"
                      style={{ fontFamily: "'Newsreader', 'Playfair Display', Georgia, serif" }}
                    >
                      Edit Profile & Studio Defaults
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Update your personal details and default presentation preferences. Changes persist immediately.
                    </p>
                  </div>

                  <form onSubmit={handleSaveProfile} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#152036]">Full Name</label>
                        <Input
                          type="text"
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          placeholder="Your full name"
                          className="bg-[#F8FAFC] border-slate-200 rounded-xl h-11 text-sm"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#152036]">
                          Email Address <span className="text-slate-400 font-normal">(Account ID)</span>
                        </label>
                        <Input
                          type="email"
                          value={user.email}
                          disabled
                          className="bg-slate-100 border-slate-200 rounded-xl h-11 text-sm text-slate-500 cursor-not-allowed"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#152036]">Role / Title</label>
                        <Input
                          type="text"
                          value={roleInput}
                          onChange={(e) => setRoleInput(e.target.value)}
                          placeholder="e.g., Founder, Product Lead"
                          className="bg-[#F8FAFC] border-slate-200 rounded-xl h-11 text-sm"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#152036]">Organization</label>
                        <Input
                          type="text"
                          value={orgInput}
                          onChange={(e) => setOrgInput(e.target.value)}
                          placeholder="e.g., Acme Corp"
                          className="bg-[#F8FAFC] border-slate-200 rounded-xl h-11 text-sm"
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-1.5">
                        <label className="text-xs font-semibold text-[#152036]">
                          Avatar Image URL <span className="text-slate-400 font-normal">(optional)</span>
                        </label>
                        <Input
                          type="url"
                          value={avatarInput}
                          onChange={(e) => setAvatarInput(e.target.value)}
                          placeholder="https://..."
                          className="bg-[#F8FAFC] border-slate-200 rounded-xl h-11 text-sm"
                        />
                      </div>
                    </div>

                    {/* Studio Defaults */}
                    <div className="pt-4 border-t border-slate-100 space-y-5">
                      <div className="flex items-center gap-2">
                        <Sliders className="w-4 h-4 text-[#2563EB]" />
                        <h3 className="text-sm font-semibold text-[#152036]">
                          Default Presentation Preferences
                        </h3>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-[#152036]">
                          Default Narrative Tone
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {NARRATIVE_TONES.map((t) => {
                            const selected = defaultToneInput === t.id;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => setDefaultToneInput(t.id)}
                                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                                  selected
                                    ? 'bg-blue-50/70 border-[#2563EB] text-[#152036]'
                                    : 'bg-[#F8FAFC] border-slate-200/90 hover:border-slate-300 text-[#152036]'
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-semibold">{t.label}</span>
                                  {selected && <Check className="w-3.5 h-3.5 text-[#2563EB]" />}
                                </div>
                                <p className="text-[11px] text-slate-500 mt-1">{t.desc}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-[#152036]">
                          Default Visual Theme
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {templates.map((tpl) => {
                            const selected = defaultThemeInput === tpl.id;
                            return (
                              <button
                                key={tpl.id}
                                type="button"
                                onClick={() => setDefaultThemeInput(tpl.id)}
                                className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                                  selected
                                    ? 'bg-blue-50/80 border-[#2563EB] text-[#152036] font-semibold'
                                    : 'bg-[#F8FAFC] border-slate-200/80 hover:border-slate-300 text-slate-700'
                                }`}
                              >
                                <span className="text-xs truncate">{tpl.name}</span>
                                {selected && <Check className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
                      >
                        Save Profile Changes
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

              {activeTab === 'security' && (
                <motion.div
                  key="security"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6"
                >
                  <div className="border-b border-slate-100 pb-5">
                    <h2
                      className="text-xl sm:text-2xl font-semibold text-[#152036] tracking-tight"
                      style={{ fontFamily: "'Newsreader', 'Playfair Display', Georgia, serif" }}
                    >
                      Security & Password
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Update your account password or manage your active browser session.
                    </p>
                  </div>

                  {passwordStatus && (
                    <div
                      className={`p-4 rounded-2xl border flex items-start gap-2.5 text-xs font-medium ${
                        passwordStatus.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-red-50 border-red-200 text-red-700'
                      }`}
                    >
                      {passwordStatus.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <span>{passwordStatus.message}</span>
                    </div>
                  )}

                  <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#152036]">
                        Current Password{' '}
                        <span className="text-slate-400 font-normal">
                          (leave blank if signed in via Google)
                        </span>
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <Input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="••••••••"
                          className="pl-10 bg-[#F8FAFC] border-slate-200 rounded-xl h-11 text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#152036]">New Password</label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <Input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Minimum 4 characters"
                          className="pl-10 bg-[#F8FAFC] border-slate-200 rounded-xl h-11 text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#152036]">
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <Input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter new password"
                          className="pl-10 bg-[#F8FAFC] border-slate-200 rounded-xl h-11 text-sm"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
                    >
                      Update Password
                    </button>
                  </form>

                  <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-[#152036]">Active Studio Session</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Signed in as <span className="font-semibold text-[#152036]">{user.email}</span>. Passwords are salted and hashed with 1,024-round PBKDF digest.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="px-4 py-2 rounded-full bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors shrink-0 cursor-pointer"
                    >
                      Sign Out of Session
                    </button>
                  </div>
                </motion.div>
              )}

              {activeTab === 'billing' && (
                <motion.div
                  key="billing"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                    <div>
                      <h2
                        className="text-xl sm:text-2xl font-semibold text-[#152036] tracking-tight"
                        style={{ fontFamily: "'Newsreader', 'Playfair Display', Georgia, serif" }}
                      >
                        Billing & Account Plan
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Manage your SlideAI Studio tier for <span className="font-semibold text-[#152036]">{user.email}</span>.
                      </p>
                    </div>

                    {onNavigatePricing && (
                      <button
                        type="button"
                        onClick={onNavigatePricing}
                        className="px-4 py-2 rounded-full bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-[#2563EB] transition-colors cursor-pointer"
                      >
                        Compare Full Pricing Page →
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {PLAN_DETAILS.map((plan) => {
                      const isCurrent = activePlan === plan.id;
                      return (
                        <div
                          key={plan.id}
                          className={`rounded-2xl p-5 border flex flex-col justify-between transition-all ${
                            isCurrent
                              ? 'bg-blue-50/40 border-2 border-[#2563EB] shadow-xs'
                              : 'bg-[#F8FAFC] border-slate-200/90'
                          }`}
                        >
                          <div className="space-y-4">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-[#152036]">{plan.id}</span>
                              {isCurrent && (
                                <span className="px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-semibold">
                                  Active Plan
                                </span>
                              )}
                            </div>

                            <div className="flex items-baseline gap-1.5">
                              <span className="text-2xl font-bold text-[#152036]">{plan.price}</span>
                              <span className="text-xs text-slate-500">/ {plan.period}</span>
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed">{plan.summary}</p>

                            <ul className="space-y-2 pt-2 border-t border-slate-200/70">
                              {plan.features.map((feat) => (
                                <li
                                  key={feat}
                                  className="flex items-start gap-2 text-xs text-[#152036]"
                                >
                                  <Check className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
                                  <span>{feat}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <button
                            type="button"
                            disabled={isCurrent}
                            onClick={() => handleSelectPlanInProfile(plan.id)}
                            className={`mt-6 w-full py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                              isCurrent
                                ? 'bg-slate-200/70 text-slate-500 cursor-default'
                                : 'bg-[#152036] hover:bg-[#2563EB] text-white'
                            }`}
                          >
                            {isCurrent ? 'Current Active Plan' : `Switch to ${plan.id}`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <BrandKitModal
        isOpen={isBrandKitModalOpen}
        onClose={() => setIsBrandKitModalOpen(false)}
      />
    </div>
  );
}
