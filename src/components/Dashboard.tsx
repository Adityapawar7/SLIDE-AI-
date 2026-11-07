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
    transition: { staggerChildren: 0.06 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2 }
  }
};

export function Dashboard({ onShare }: { onShare?: (id: string) => void }) {
  const { presentations, loadPresentation, deletePresentation, user, setView } = useSlideStore();
  const [search, setSearch] = useState('');

  const filteredPresentations = presentations.filter(p =>
    p.topic.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F2F6F5] text-[#152036] pt-28 pb-24 px-6 relative overflow-hidden font-sans">
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-14">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-bold text-[#152036] leading-[1.1] tracking-tight">
              Welcome back, <span className="text-[#2563EB]">{(user?.name || 'Creator').split(' ')[0]}</span>
            </h1>
            <p className="text-base text-[#475569] max-w-lg">
              Your presentation library is ready.
            </p>
          </div>

          <button
            onClick={() => setView('landing')}
            className="hidden md:flex bg-[#2563EB] hover:bg-[#1D4ED8] text-white h-12 px-7 rounded-xl font-semibold text-sm items-center gap-2.5 transition-colors duration-150 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create presentation
          </button>
        </div>

        {/* Search Bar */}
        <div className="flex flex-wrap items-center gap-4 mb-10">
          <div className="relative flex-1 min-w-[280px] max-w-xl group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-colors duration-150 group-focus-within:text-[#2563EB]" />
            <Input
              placeholder="Search presentations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-11 h-12 bg-white border-slate-200/80 rounded-xl focus:border-[#2563EB] text-[#152036] text-sm placeholder:text-slate-400 transition-colors duration-150"
            />
          </div>
        </div>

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
                  className="group relative rounded-2xl border border-slate-200/80 bg-white hover:border-[#2563EB]/40 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 p-3 flex flex-col justify-between"
                >
                  {/* Visual Stage */}
                  <div
                    className="aspect-[1.5] rounded-xl bg-[#FAF6EF] border border-[#F0E6D8] flex flex-col justify-between p-5 relative cursor-pointer"
                    onClick={() => {
                      loadPresentation(p.id);
                      setView('editor');
                    }}
                  >
                    <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-md bg-[#FFF0E6] border border-[#FFA940]/40 text-[10px] font-mono font-semibold text-[#FA541C]">
                      <Layout className="w-3 h-3" />
                      {p.slides?.length || 0} slides
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-[#1C1917] leading-snug tracking-tight group-hover:text-[#FA541C] transition-colors duration-150">
                        {p.topic || 'Untitled Presentation'}
                      </h3>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="pt-3 px-1 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-mono text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {formatDistanceToNow(new Date(p.updatedAt || Date.now()), { addSuffix: true })}
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors duration-150 text-slate-500 hover:text-[#152036] cursor-pointer">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-1.5 rounded-xl min-w-[160px]">
                        <DropdownMenuItem className="rounded-lg h-9 px-3 focus:bg-slate-100 gap-2.5 cursor-pointer text-[#152036]" onClick={() => {
                          loadPresentation(p.id);
                          setView('editor');
                        }}>
                          <Edit2 className="w-4 h-4 text-[#2563EB]" />
                          <span className="font-medium text-xs">Open deck</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="rounded-lg h-9 px-3 focus:bg-slate-100 gap-2.5 cursor-pointer text-[#152036]" onClick={() => onShare?.(p.id)}>
                          <Share2 className="w-4 h-4 text-[#2563EB]" />
                          <span className="font-medium text-xs">Share link</span>
                        </DropdownMenuItem>
                        <div className="h-px bg-slate-100 my-1 mx-1" />
                        <DropdownMenuItem className="rounded-lg h-9 px-3 focus:bg-red-50 text-red-600 gap-2.5 cursor-pointer font-medium text-xs" onClick={() => deletePresentation(p.id)}>
                          <Trash2 className="w-4 h-4" />
                          Delete deck
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center space-y-5 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <div className="w-16 h-16 rounded-2xl bg-[#F2F6F5] border border-slate-200/80 flex items-center justify-center">
                <Layout className="w-7 h-7 text-slate-400" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-2xl font-bold tracking-tight text-[#152036]">No presentations yet</h3>
                <p className="text-sm text-[#475569] max-w-sm mx-auto">
                  Generate your first presentation deck to get started.
                </p>
              </div>
              <button
                onClick={() => setView('landing')}
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white h-11 px-6 rounded-xl font-semibold text-sm transition-colors duration-150 cursor-pointer"
              >
                Create presentation
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
