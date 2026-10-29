import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  FolderOpen,
  Plus,
  Search,
  Copy,
  Trash2,
  Edit2,
  Download,
  Upload,
  RotateCcw,
  Clock,
  Layers,
  ArrowRight,
  Check,
} from 'lucide-react';
import { storageService, DEMO_DECKS } from '@/lib/storageService';
import type { Presentation } from '@/store/slideStore';
import { toast } from 'sonner';

interface SavedDecksDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDeck: (deck: Presentation) => void;
  onCreateNew: () => void;
  currentDeckId?: string | null;
}

export const SavedDecksDrawer: React.FC<SavedDecksDrawerProps> = ({
  isOpen,
  onClose,
  onOpenDeck,
  onCreateNew,
  currentDeckId,
}) => {
  const [decks, setDecks] = useState<Presentation[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'custom' | 'demos'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTopic, setEditTopic] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDecksFromStorage = () => {
    const loaded = storageService.getSavedDecks();
    setDecks(loaded);
  };

  useEffect(() => {
    if (isOpen) {
      loadDecksFromStorage();
    }
  }, [isOpen]);

  const demoIds = useMemo(() => new Set(DEMO_DECKS.map((d) => d.id)), []);

  const filteredDecks = useMemo(() => {
    return decks.filter((deck) => {
      const isDemo = demoIds.has(deck.id);
      if (activeTab === 'demos' && !isDemo) return false;
      if (activeTab === 'custom' && isDemo) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        deck.topic.toLowerCase().includes(q) ||
        (deck.description && deck.description.toLowerCase().includes(q)) ||
        deck.selectedTemplate.toLowerCase().includes(q)
      );
    });
  }, [decks, activeTab, searchQuery, demoIds]);

  const handleOpen = (deck: Presentation) => {
    onOpenDeck(deck);
    toast.success(`Loaded "${deck.topic}"`);
    onClose();
  };

  const handleDuplicate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const dup = storageService.duplicateDeck(id);
    if (dup) {
      loadDecksFromStorage();
      toast.success('Deck duplicated');
    }
  };

  const handleDelete = (id: string, _topic: string, e: React.MouseEvent) => {
    e.stopPropagation();
    storageService.deleteDeck(id);
    loadDecksFromStorage();
    toast.info('Deck removed from library');
  };

  const startRename = (deck: Presentation, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(deck.id);
    setEditTopic(deck.topic);
  };

  const saveRename = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (editTopic.trim()) {
      storageService.renameDeck(id, editTopic.trim());
      loadDecksFromStorage();
      toast.success('Deck renamed');
    }
    setEditingId(null);
  };

  const handleExportJson = (deck: Presentation, e: React.MouseEvent) => {
    e.stopPropagation();
    const blob = new Blob([JSON.stringify(deck, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${deck.topic.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'deck'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported presentation JSON');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Presentation;
      if (!parsed || !Array.isArray(parsed.slides)) {
        throw new Error('Invalid presentation JSON format');
      }
      const imported: Presentation = {
        ...parsed,
        id: parsed.id || `deck-${Date.now()}`,
        topic: parsed.topic || 'Imported Presentation',
        createdAt: parsed.createdAt || Date.now(),
        updatedAt: Date.now(),
      };
      storageService.saveDeck(imported);
      loadDecksFromStorage();
      toast.success(`Imported "${imported.topic}"`);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to import JSON file');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleResetDemos = () => {
    storageService.resetToDemoDecks();
    loadDecksFromStorage();
    toast.success('Restored default demo decks');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Light Frosted Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#152036]/25 backdrop-blur-sm transition-opacity"
      />

      {/* Crisp White Drawer */}
      <div className="relative z-10 w-full max-w-lg bg-white h-full border-l border-slate-200 shadow-[0_0_60px_rgba(21,32,54,0.12)] flex flex-col justify-between overflow-hidden">
        {/* Top Header */}
        <div className="p-6 border-b border-slate-200/80 space-y-4 bg-[#F8FAFC]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center">
                <FolderOpen className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-sans font-semibold text-lg text-[#152036] tracking-tight">
                  Saved Presentations
                </h2>
                <p className="text-xs text-slate-500">
                  Stored locally in your browser · {decks.length} total decks
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-[#152036] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search & Tabs */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search saved decks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200/90 text-xs text-[#152036] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[#F2F6F5] border border-slate-200/80">
              {(['all', 'custom', 'demos'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                    activeTab === tab
                      ? 'bg-white text-[#2563EB] shadow-sm'
                      : 'text-slate-600 hover:text-[#152036]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Deck List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-[#F2F6F5]/60">
          {filteredDecks.length === 0 ? (
            <div className="text-center py-16 px-4 bg-white rounded-2xl border border-slate-200/80 space-y-3">
              <Layers className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="text-sm font-semibold text-[#152036]">No presentations found</div>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Create a new presentation or restore the built-in executive demo decks.
              </p>
              <button
                type="button"
                onClick={handleResetDemos}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Demo Decks</span>
              </button>
            </div>
          ) : (
            filteredDecks.map((deck) => {
              const isCurrent = currentDeckId === deck.id;
              const isDemo = demoIds.has(deck.id);

              return (
                <div
                  key={deck.id}
                  onClick={() => handleOpen(deck)}
                  className={`group rounded-2xl p-4 bg-white border transition-all cursor-pointer ${
                    isCurrent
                      ? 'border-[#2563EB] ring-2 ring-[#2563EB]/10 shadow-md'
                      : 'border-slate-200/90 hover:border-[#2563EB]/50 shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded-full bg-[#F2F6F5] border border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                          {deck.selectedTemplate}
                        </span>
                        {isDemo && (
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-100 text-[10px] font-semibold text-[#2563EB]">
                            Demo Deck
                          </span>
                        )}
                        {isCurrent && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-[#10B981]">
                            Active
                          </span>
                        )}
                      </div>

                      {editingId === deck.id ? (
                        <div
                          className="flex items-center gap-2 mt-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            value={editTopic}
                            onChange={(e) => setEditTopic(e.target.value)}
                            className="flex-1 px-2.5 py-1 rounded-lg border border-[#2563EB] text-xs font-semibold text-[#152036] bg-white focus:outline-none"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={(e) => saveRename(deck.id, e)}
                            className="p-1.5 rounded-lg bg-[#10B981] text-white"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <h3 className="text-sm font-semibold text-[#152036] group-hover:text-[#2563EB] transition-colors truncate">
                          {deck.topic}
                        </h3>
                      )}

                      <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Layers className="w-3 h-3" />
                          {deck.slides.length} slides
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(deck.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Action Icons */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => startRename(deck, e)}
                        title="Rename"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#152036] hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDuplicate(deck.id, e)}
                        title="Duplicate"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#2563EB] hover:bg-blue-50 transition-colors cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleExportJson(deck, e)}
                        title="Export JSON"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#152036] hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDelete(deck.id, deck.topic, e)}
                        title="Delete"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
                    <span>Open in Slide Editor</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Actions Footer */}
        <div className="p-5 border-t border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F2F6F5] hover:bg-slate-200/70 text-xs font-semibold text-[#152036] transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import JSON</span>
            </button>
            <button
              type="button"
              onClick={handleResetDemos}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F2F6F5] hover:bg-slate-200/70 text-xs font-semibold text-slate-600 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demos</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onCreateNew();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Presentation</span>
          </button>
        </div>
      </div>
    </div>
  );
};
