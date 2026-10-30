import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Search,
  Image as ImageIcon,
  Sparkles,
  Check,
  TrendingUp,
  BarChart3,
  PieChart,
  Layers,
  Cpu,
  Globe,
  Shield,
  Zap,
  Rocket,
  Target,
  Award,
  Users,
  Briefcase,
  Building2,
  Lightbulb,
  Compass,
  Lock,
  Database,
  Cloud,
  Code,
  Terminal,
  Activity,
  DollarSign,
  LineChart,
  CheckCircle2,
  Flame,
  Heart,
  Star,
  Workflow,
  Boxes,
} from 'lucide-react';
import { useSlideStore } from '@/store/slideStore';
import { Input } from './ui/input';
import { toast } from 'sonner';

interface MediaLibraryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface StockPhotoItem {
  id: string;
  title: string;
  category: 'Architecture' | 'Executive & Strategy' | 'Technology & AI' | 'Finance & Markets' | 'Editorial Minimal';
  url: string;
  photographer: string;
}

const CURATED_STOCK_PHOTOS: StockPhotoItem[] = [
  {
    id: 'arch-1',
    title: 'Daylight Minimalist Concrete & Glass Pavilion',
    category: 'Architecture',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
    photographer: 'R Architecture',
  },
  {
    id: 'arch-2',
    title: 'Modern Corporate Atrium Geometry',
    category: 'Architecture',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85',
    photographer: 'Sean Pollock',
  },
  {
    id: 'arch-3',
    title: 'Warm Editorial Studio Interior',
    category: 'Editorial Minimal',
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=85',
    photographer: 'Nastuh Abootalebi',
  },
  {
    id: 'exec-1',
    title: 'Executive Strategy Boardroom Briefing',
    category: 'Executive & Strategy',
    url: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1400&q=85',
    photographer: 'Campaign Creators',
  },
  {
    id: 'exec-2',
    title: 'Product Design & Architecture Workshop',
    category: 'Executive & Strategy',
    url: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1400&q=85',
    photographer: 'uxindo',
  },
  {
    id: 'tech-1',
    title: 'Silicon Wafer & Neural Compute Infrastructure',
    category: 'Technology & AI',
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=85',
    photographer: 'Alexandre Debiève',
  },
  {
    id: 'tech-2',
    title: 'Quantum Optical Fiber & Telemetry Matrix',
    category: 'Technology & AI',
    url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=85',
    photographer: 'NASA',
  },
  {
    id: 'tech-3',
    title: 'Clean Engineering Workstation Setup',
    category: 'Technology & AI',
    url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=85',
    photographer: 'Christopher Gower',
  },
  {
    id: 'fin-1',
    title: 'Global Financial District Skyline at Dawn',
    category: 'Finance & Markets',
    url: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1400&q=85',
    photographer: 'Pedro Lastra',
  },
  {
    id: 'fin-2',
    title: 'Institutional Analytics & Market Terminal',
    category: 'Finance & Markets',
    url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=85',
    photographer: 'Luke Chesser',
  },
  {
    id: 'ed-1',
    title: 'Tactile Paper & Architectural Blueprint',
    category: 'Editorial Minimal',
    url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=85',
    photographer: 'Hunters Race',
  },
  {
    id: 'ed-2',
    title: 'Nordic Daylight Gallery Space',
    category: 'Editorial Minimal',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=85',
    photographer: 'Sidekix Media',
  },
];

const CURATED_ICONS = [
  { name: 'Sparkles', label: 'AI & Synthesis', Icon: Sparkles },
  { name: 'TrendingUp', label: 'Growth & Velocity', Icon: TrendingUp },
  { name: 'BarChart3', label: 'Telemetry & Metrics', Icon: BarChart3 },
  { name: 'PieChart', label: 'Market Share', Icon: PieChart },
  { name: 'LineChart', label: 'ARR Trajectory', Icon: LineChart },
  { name: 'Layers', label: 'Platform Stack', Icon: Layers },
  { name: 'Cpu', label: 'Compute Engine', Icon: Cpu },
  { name: 'Globe', label: 'Global Scale', Icon: Globe },
  { name: 'Shield', label: 'Enterprise Security', Icon: Shield },
  { name: 'Zap', label: 'Instant Execution', Icon: Zap },
  { name: 'Rocket', label: 'Go-To-Market Launch', Icon: Rocket },
  { name: 'Target', label: 'Strategic North Star', Icon: Target },
  { name: 'Award', label: 'Category Leader', Icon: Award },
  { name: 'Users', label: 'Customer Cohort', Icon: Users },
  { name: 'Briefcase', label: 'Executive Portfolio', Icon: Briefcase },
  { name: 'Building2', label: 'Headquarters', Icon: Building2 },
  { name: 'Lightbulb', label: 'Core Thesis', Icon: Lightbulb },
  { name: 'Compass', label: 'Roadmap Direction', Icon: Compass },
  { name: 'Lock', label: 'Zero-Trust Encryption', Icon: Lock },
  { name: 'Database', label: 'Data Warehouse', Icon: Database },
  { name: 'Cloud', label: 'Cloud Infrastructure', Icon: Cloud },
  { name: 'Code', label: 'Developer API', Icon: Code },
  { name: 'Terminal', label: 'CLI & Automation', Icon: Terminal },
  { name: 'Activity', label: 'Live Diagnostics', Icon: Activity },
  { name: 'DollarSign', label: 'Unit Economics', Icon: DollarSign },
  { name: 'CheckCircle2', label: 'Verified Milestone', Icon: CheckCircle2 },
  { name: 'Flame', label: 'High Momentum', Icon: Flame },
  { name: 'Heart', label: 'Customer Retention', Icon: Heart },
  { name: 'Star', label: 'North Star Metric', Icon: Star },
  { name: 'Workflow', label: 'Orchestration', Icon: Workflow },
  { name: 'Boxes', label: 'Modular Ecosystem', Icon: Boxes },
];

export function MediaLibraryDrawer({ isOpen, onClose }: MediaLibraryDrawerProps) {
  const {
    slides,
    currentSlide,
    updateSlideImage,
    updateSlideIcon,
    updateSlideType,
    savePresentation,
  } = useSlideStore();

  const [activeTab, setActiveTab] = useState<'photos' | 'icons'>('photos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const activeSlide = slides[currentSlide];

  const categories = [
    'All',
    'Architecture',
    'Executive & Strategy',
    'Technology & AI',
    'Finance & Markets',
    'Editorial Minimal',
  ];

  const filteredPhotos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CURATED_STOCK_PHOTOS.filter((item) => {
      const matchesCat =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.photographer.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [searchQuery, selectedCategory]);

  const filteredIcons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CURATED_ICONS;
    return CURATED_ICONS.filter(
      (i) =>
        i.name.toLowerCase().includes(q) || i.label.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleSelectPhoto = (photo: StockPhotoItem) => {
    if (!activeSlide) return;
    updateSlideImage(activeSlide.id, photo.url);
    if (
      activeSlide.type !== 'image' &&
      activeSlide.type !== 'perspective' &&
      activeSlide.type !== 'title'
    ) {
      updateSlideType(activeSlide.id, 'image');
    }
    savePresentation();
    toast.success(`Inserted "${photo.title}" into Slide ${currentSlide + 1}`);
    onClose();
  };

  const handleSelectIcon = (iconName: string, label: string) => {
    if (!activeSlide) return;
    updateSlideIcon(activeSlide.id, iconName);
    savePresentation();
    toast.success(`Applied ${label} (${iconName}) icon to Slide ${currentSlide + 1}`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#152036]/25 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="relative w-full max-w-lg bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col z-10 font-sans text-[#152036]"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    className="text-lg font-semibold text-[#152036] tracking-tight"
                    style={{ fontFamily: "'Newsreader', 'Playfair Display', Georgia, serif" }}
                  >
                    Stock Photography & Vector Icons
                  </h3>
                  <p className="text-xs text-slate-500">
                    1-click editorial visuals for Slide {currentSlide + 1}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-[#F2F6F5] hover:bg-slate-200/70 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#152036] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs & Search */}
            <div className="px-6 pt-4 pb-3 border-b border-slate-100 space-y-3 bg-[#FAF8F5]/60">
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F2F6F5] border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setActiveTab('photos')}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'photos'
                      ? 'bg-white text-[#152036] shadow-2xs'
                      : 'text-slate-600 hover:text-[#152036]'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Unsplash Editorial Photos</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('icons')}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'icons'
                      ? 'bg-white text-[#152036] shadow-2xs'
                      : 'text-slate-600 hover:text-[#152036]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Vector Icon Library ({CURATED_ICONS.length})</span>
                </button>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    activeTab === 'photos'
                      ? 'Search architecture, boardroom, AI, finance...'
                      : 'Search icons (rocket, chart, shield, cpu...)'
                  }
                  className="pl-9 h-9 bg-white border-slate-200 rounded-xl text-xs"
                />
              </div>

              {activeTab === 'photos' && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#152036] text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:text-[#152036]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'photos' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredPhotos.map((photo) => {
                    const isCurrent = activeSlide?.image === photo.url;
                    return (
                      <div
                        key={photo.id}
                        onClick={() => handleSelectPhoto(photo)}
                        className={`group rounded-2xl overflow-hidden border transition-all cursor-pointer flex flex-col bg-[#FAF8F5] ${
                          isCurrent
                            ? 'border-2 border-[#2563EB] shadow-md'
                            : 'border-slate-200/90 hover:border-[#2563EB] hover:shadow-md'
                        }`}
                      >
                        <div className="relative aspect-16/10 bg-slate-100 overflow-hidden">
                          <img
                            src={photo.url}
                            alt={photo.title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-[10px] font-medium">
                            {photo.category}
                          </div>
                          {isCurrent && (
                            <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#2563EB] text-white flex items-center justify-center shadow-xs">
                              <Check className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </div>
                        <div className="p-3 flex flex-col justify-between flex-1">
                          <div className="text-xs font-semibold text-[#152036] line-clamp-1 group-hover:text-[#2563EB]">
                            {photo.title}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1">
                            Photo by {photo.photographer} · Unsplash
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {filteredIcons.map(({ name, label, Icon }) => {
                    const isCurrent = activeSlide?.icon === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => handleSelectIcon(name, label)}
                        className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col items-start gap-2.5 cursor-pointer ${
                          isCurrent
                            ? 'bg-blue-50/80 border-[#2563EB] text-[#152036] shadow-2xs'
                            : 'bg-[#FAF8F5] border-slate-200/90 hover:bg-white hover:border-[#2563EB]'
                        }`}
                      >
                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/90 flex items-center justify-center text-[#2563EB] shadow-2xs">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-[#152036]">{label}</div>
                          <div className="text-[10px] font-mono text-slate-400">{name}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
