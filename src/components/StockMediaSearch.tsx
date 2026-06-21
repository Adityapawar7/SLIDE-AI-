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
