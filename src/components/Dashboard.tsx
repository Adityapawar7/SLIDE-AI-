import { useState } from 'react';
import { Plus, Search, MoreVertical, Layout, Clock, Trash2, Edit2, Share2 } from 'lucide-react';
import { useSlideStore } from '@/store/slideStore';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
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
    transition: { staggerChildren: 0.08 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  show: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 20 } as const
  }
};

export function Dashboard({ onShare }: { onShare?: (id: string) => void }) {
  const { presentations, loadPresentation, deletePresentation, user, setView } = useSlideStore();
  const [search, setSearch] = useState('');

  const filteredPresentations = presentations.filter(p => 
    p.topic.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background text-white pt-28 pb-24 px-6 relative overflow-hidden font-sans">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[800px] h-[800px] bg-primary/5 rounded-full blur-[140px] animate-pulse-slow opacity-60" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-secondary/5 rounded-full blur-[140px] animate-pulse-slow opacity-40" style={{ animationDelay: '3s' }} />
        <div className="absolute inset-0 pattern-grid opacity-20" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "circOut" }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-16"
        >
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest border border-primary/20">
              <Clock className="w-3.5 h-3.5" />
              Creative Studio
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white leading-[1.1] tracking-tight">
              Welcome back, <br/>
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">{(user?.name || 'Creator').split(' ')[0]}</span>
            </h1>
            <p className="text-lg text-white/40 max-w-lg">
              Your presentation library is ready.
            </p>
          </div>

          <button 
            onClick={() => setView('landing')}
            className="hidden md:flex signature-glow text-white h-14 px-10 rounded-xl font-bold text-sm items-center gap-3 transition-all duration-300 active:scale-95 group hover:scale-[1.02]"
          >
            <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
            Create Presentation
          </button>
        </motion.div>

        {/* Search Bar */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="flex flex-wrap items-center gap-4 mb-10"
        >
          <div className="relative flex-1 min-w-[280px] max-w-xl group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 transition-colors group-focus-within:text-primary" />
            <Input 
              placeholder="Search presentations..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-14 bg-surface border-white/[0.06] rounded-xl focus:border-primary/40 text-white text-sm placeholder:text-white/20 transition-all"
            />
          </div>
        </motion.div>

        {/* Projects Grid */}
        <AnimatePresence mode="popLayout">
          {filteredPresentations.length > 0 ? (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredPresentations.map((p) => (
                <motion.div
                  key={p.id}
                  variants={itemVariants}
                  layout
                  className="group relative rounded-2xl overflow-hidden border border-white/[0.06] bg-surface hover:border-primary/20 transition-all duration-500"
                >
                  {/* Visual Stage */}
                  <div 
                    className="aspect-[1.5] bg-background flex items-center justify-center relative overflow-hidden cursor-pointer"
                    onClick={() => {
                      loadPresentation(p.id);
                      setView('editor');
                    }}
                  >
                    <div className="absolute inset-0 pattern-grid opacity-20" />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent opacity-80 z-10" />

                    <div className="absolute inset-x-0 bottom-0 p-6 z-20">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-[9px] font-bold text-primary uppercase tracking-widest mb-2">
                        <Layout className="w-3 h-3" />
                        {p.slides?.length || 0} Slides
                      </div>
                      <h3 className="text-lg font-bold text-white leading-tight tracking-tight group-hover:text-primary transition-colors duration-300">{p.topic || 'Untitled Presentation'}</h3>
                    </div>
                    
                    <div className="absolute inset-0 bg-primary/[0.03] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px] z-30">
                      <button 
                        className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-sm shadow-xl scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-500 hover:scale-105 active:scale-95"
                        onClick={(e) => {
                          e.stopPropagation();
                          loadPresentation(p.id);
                          setView('editor');
                        }}
                      >
                        Open Editor
                      </button>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="px-6 py-4 flex items-center justify-between border-t border-white/[0.04] bg-surface">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-white/25 uppercase tracking-widest">
                      <Clock className="w-3.5 h-3.5 text-primary/40" />
                      {formatDistanceToNow(new Date(p.updatedAt || Date.now()), { addSuffix: true })}
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-white/5 transition-all text-white/20 hover:text-white/60">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-surface border-white/[0.08] shadow-2xl p-1.5 rounded-xl min-w-[180px]">
                        <DropdownMenuItem className="rounded-lg h-10 px-3 focus:bg-white/5 gap-3 cursor-pointer text-white/70" onClick={() => {
                          loadPresentation(p.id);
                          setView('editor');
                        }}>
                          <Edit2 className="w-4 h-4 text-primary" /> 
                          <span className="font-medium text-sm">Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="rounded-lg h-10 px-3 focus:bg-white/5 gap-3 cursor-pointer text-white/70" onClick={() => onShare?.(p.id)}>
                          <Share2 className="w-4 h-4 text-primary" />
                          <span className="font-medium text-sm">Share</span>
                        </DropdownMenuItem>
                        <div className="h-px bg-white/[0.06] my-1 mx-2" />
                        <DropdownMenuItem className="rounded-lg h-10 px-3 focus:bg-red-500/10 text-red-400 gap-3 cursor-pointer font-medium text-sm" onClick={() => deletePresentation(p.id)}>
                          <Trash2 className="w-4 h-4" /> 
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-32 text-center space-y-6"
            >
              <div className="relative w-32 h-32 rounded-3xl bg-surface border border-white/[0.06] flex items-center justify-center mb-4">
                <Layout className="w-12 h-12 text-white/10" />
                <div className="absolute inset-0 animate-pulse bg-primary/5 rounded-full blur-3xl opacity-50" />
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-bold tracking-tight text-white">No Presentations Yet</h3>
                <p className="text-base text-white/30 max-w-sm mx-auto">
                  Create your first AI-powered presentation to get started.
                </p>
              </div>
              <button 
                onClick={() => setView('landing')}
                className="signature-glow text-white h-14 px-10 rounded-xl font-bold text-sm hover:scale-[1.02] transition-all"
              >
                Create Presentation
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
