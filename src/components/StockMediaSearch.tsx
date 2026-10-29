import { useState, useMemo } from 'react';
import { Search, Image as ImageIcon, X, Check, Sparkles } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { generateProceduralSlideImage } from '@/lib/proceduralImageGenerator';
import { useSlideStore } from '@/store/slideStore';

interface StockMediaSearchProps {
  onSelect: (url: string, type: 'image' | 'icon') => void;
  onClose: () => void;
  initialQuery?: string;
}

const COMMON_CATEGORIES = [
  'All',
  'Architecture',
  'Technology',
  'Data & AI',
  'Executive',
  'Editorial',
];

const CURATED_VISUALS = [
  {
    id: 'sys-cloud-arch',
    title: 'Cloud Microservice Topology',
    category: 'Architecture',
    prompt: '3D isometric cloud system architecture diagram with interconnected microservice nodes and data conduits',
    style: 'System Architecture Diagram',
  },
  {
    id: 'neural-core-mesh',
    title: 'Autonomous AI Neural Mesh',
    category: 'Data & AI',
    prompt: '3D isometric render of autonomous AI neural nodes and real-time verification pipelines',
    style: '3D Isometric Render',
  },
  {
    id: 'telemetry-growth-art',
    title: 'Enterprise ARR & Telemetry Trajectory',
    category: 'Data & AI',
    prompt: 'Abstract 3D data visualization of enterprise revenue growth and glowing bezier splines',
    style: 'Abstract Data Art',
  },
  {
    id: 'editorial-daylight-studio',
    title: 'Daylight Architectural Glass Studio',
    category: 'Editorial',
    prompt: 'Minimalist daylight architectural glass office workspace with clean geometric proportions',
    style: 'Editorial Photography',
  },
  {
    id: 'zero-trust-security',
    title: 'Zero-Trust Security Perimeter',
    category: 'Technology',
    prompt: '3D system architecture diagram of zero-trust cryptographic shield and distributed cloud clusters',
    style: 'System Architecture Diagram',
  },
  {
    id: 'global-exec-scale',
    title: 'Global Enterprise Infrastructure',
    category: 'Executive',
    prompt: '3D isometric global enterprise network architecture across North America, EMEA, and APAC',
    style: '3D Isometric Render',
  },
];

export function StockMediaSearch({ onSelect, onClose, initialQuery = '' }: StockMediaSearchProps) {
  const { selectedTemplate } = useSlideStore();
  const [activeTab, setActiveTab] = useState<'images' | 'icons'>('images');
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const commonIcons = [
    'Rocket',
    'Target',
    'Zap',
    'Shield',
    'Globe',
    'Cpu',
    'Brain',
    'Users',
    'LineChart',
    'BarChart',
    'PieChart',
    'Clock',
    'Mail',
    'Smartphone',
    'Database',
    'Cloud',
    'Layers',
    'Code',
    'Terminal',
    'Briefcase',
  ];

  const visualItems = useMemo(() => {
    return CURATED_VISUALS.map((item) => ({
      ...item,
      url: generateProceduralSlideImage(item.prompt, selectedTemplate, item.style),
    })).filter((item) => {
      const matchesCat =
        selectedCategory === 'All' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesCat;
      return (
        matchesCat &&
        (item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.prompt.toLowerCase().includes(q))
      );
    });
  }, [selectedTemplate, selectedCategory, searchQuery]);

  const handleSelect = (url: string) => {
    setSelectedItem(url);
    onSelect(url, activeTab === 'images' ? 'image' : 'icon');
    setTimeout(onClose, 180);
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 font-sans">
      <div className="absolute inset-0 bg-[#152036]/35 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-4xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] text-[#152036]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between bg-[#F8FAFC]">
          <div className="flex items-center gap-4">
            <h2 className="text-base font-bold text-[#152036] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
              <span>Visual &amp; Icon Library</span>
            </h2>
            <div className="flex bg-[#F2F6F5] p-1 rounded-xl border border-slate-200/80">
              <button
                type="button"
                onClick={() => setActiveTab('images')}
                className={`px-3.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'images'
                    ? 'bg-white text-[#2563EB] shadow-sm'
                    : 'text-slate-600 hover:text-[#152036]'
                }`}
              >
                16:9 Visuals
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('icons')}
                className={`px-3.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'icons'
                    ? 'bg-white text-[#2563EB] shadow-sm'
                    : 'text-slate-600 hover:text-[#152036]'
                }`}
              >
                Vector Icons
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#152036] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-6 py-4 bg-white border-b border-slate-100">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={
                activeTab === 'images' ? 'Filter visual scenes...' : 'Search vector icons...'
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-xs text-[#152036] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          {activeTab === 'images' && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {COMMON_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#152036] text-white'
                      : 'bg-[#F2F6F5] text-slate-600 hover:text-[#152036]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#F2F6F5]/50">
          {activeTab === 'images' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {visualItems.map((img) => (
                <div
                  key={img.id}
                  onClick={() => handleSelect(img.url)}
                  className={`group relative aspect-video rounded-2xl overflow-hidden cursor-pointer border-2 bg-white shadow-sm transition-all ${
                    selectedItem === img.url
                      ? 'border-[#2563EB] scale-[0.99]'
                      : 'border-white hover:border-[#2563EB]/50'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#152036]/85 via-transparent to-transparent flex flex-col justify-end p-3.5">
                    <span className="text-white text-xs font-bold">{img.title}</span>
                    <span className="text-sky-300 text-[10px] font-mono">{img.category}</span>
                  </div>
                  {selectedItem === img.url && (
                    <div className="absolute inset-0 bg-[#2563EB]/30 flex items-center justify-center">
                      <Check className="w-8 h-8 text-white" />
                    </div>
                  )}
                </div>
              ))}
              {visualItems.length === 0 && (
                <div className="col-span-full py-16 flex flex-col items-center justify-center text-slate-400">
                  <ImageIcon className="w-10 h-10 mb-2 opacity-40" />
                  <p className="text-xs font-medium">No visuals match your filter</p>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
              {commonIcons
                .filter((name) => name.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((name) => {
                  const IconComp = (LucideIcons as any)[name];
                  if (!IconComp) return null;
                  return (
                    <div
                      key={name}
                      onClick={() => handleSelect(name)}
                      className={`aspect-square rounded-2xl bg-white border transition-all cursor-pointer flex flex-col items-center justify-center p-3 group ${
                        selectedItem === name
                          ? 'border-[#2563EB] bg-blue-50'
                          : 'border-slate-200 hover:border-[#2563EB]'
                      }`}
                    >
                      <IconComp
                        className={`w-6 h-6 ${
                          selectedItem === name
                            ? 'text-[#2563EB]'
                            : 'text-slate-600 group-hover:text-[#2563EB]'
                        }`}
                      />
                      <span className="mt-1.5 text-[10px] text-slate-500 font-semibold truncate w-full text-center">
                        {name}
                      </span>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
