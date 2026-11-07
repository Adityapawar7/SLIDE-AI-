import React, { useState } from 'react';
import { Logo } from './Logo';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  CreditCard,
  HelpCircle,
  FolderOpen,
  LogOut,
  Settings,
  ExternalLink,
  Keyboard,
  ShieldCheck,
  Mail,
  Check,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

export interface GlassmorphicNavbarProps {
  onScrollToSection: (sectionId: string) => void;
  onFocusGenerator: () => void;
  onOpenPricing: () => void;
  onOpenSavedDecks?: () => void;
  onOpenProfile?: () => void;
  onOpenSignIn?: () => void;
  onSignOut?: () => void;
  savedDecksCount?: number;
  currentUser?: {
    name: string;
    email: string;
    avatar?: string;
    plan?: string;
    role?: string;
  } | null;
}

export const GlassmorphicNavbar: React.FC<GlassmorphicNavbarProps> = ({
  onScrollToSection,
  onFocusGenerator,
  onOpenPricing,
  onOpenSavedDecks,
  onOpenProfile,
  onOpenSignIn,
  onSignOut,
  savedDecksCount = 0,
  currentUser,
}) => {
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopySupportEmail = () => {
    navigator.clipboard.writeText('support@slideai.studio').catch(() => {});
    setCopiedEmail(true);
    toast.success('Support email copied to clipboard: support@slideai.studio');
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const getUserInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return (name[0] || 'U').toUpperCase();
  };

  return (
    <>
      <header className="sticky top-4 z-50 px-4 sm:px-6">
        <nav
          className="max-w-5xl mx-auto rounded-full bg-white border border-slate-200/80 px-5 sm:px-7 py-3 flex items-center justify-between gap-6 shadow-[0_4px_20px_rgba(15,23,42,0.06)]"
          aria-label="Main Navigation"
        >
          {/* ZONE 1: BRAND WORDMARK (Buildify AI layout) */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 cursor-pointer text-left focus:outline-none whitespace-nowrap shrink-0"
          >
            <Logo size="md" />
            <span className="font-sans font-bold text-base sm:text-lg tracking-tight text-[#0F172A]">
              SlideAI
            </span>
          </button>

          {/* ZONE 2: CENTER NAVIGATION LINKS */}
          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => onScrollToSection('features-bento')}
              className="hover:text-[#0F172A] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              About us
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('themes-showcase')}
              className="hover:text-[#0F172A] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              Templates
            </button>
            <button
              type="button"
              onClick={onOpenPricing}
              className="hover:text-[#0F172A] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              Pricing
            </button>
            <button
              type="button"
              onClick={() => setIsSupportModalOpen(true)}
              className="hover:text-[#0F172A] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              Contact
            </button>
            {onOpenSavedDecks && (
              <button
                type="button"
                onClick={onOpenSavedDecks}
                className="hover:text-[#2563EB] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
              >
                <span>Saved</span>
                <span className="text-xs font-mono text-[#2563EB]">({savedDecksCount})</span>
              </button>
            )}
          </div>

          {/* ZONE 3: SIGN IN / ACCOUNT + PRIMARY ACTION PILL */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="h-9 px-3 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-[#0F172A] inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer focus:outline-none whitespace-nowrap shrink-0"
                    aria-label="User Profile Menu"
                  >
                    {currentUser.avatar ? (
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        referrerPolicy="no-referrer"
                        className="w-5 h-5 rounded-full object-cover shrink-0 border border-slate-200"
                      />
                    ) : (
                      <span className="w-5 h-5 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {getUserInitials(currentUser.name)}
                      </span>
                    )}
                    <span className="hidden sm:inline max-w-[100px] truncate">
                      {currentUser.name}
                    </span>
                  </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  className="w-64 bg-white border border-slate-200 rounded-2xl p-2 text-[#0F172A] shadow-lg z-[70]"
                >
                  <DropdownMenuLabel className="font-normal px-2 py-2">
                    <div className="flex flex-col space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-[#0F172A] truncate leading-none">
                          {currentUser.name}
                        </p>
                        <span className="text-[10px] font-mono text-[#2563EB] font-semibold">
                          {currentUser.plan || 'Free Starter'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate leading-none pt-0.5">
                        {currentUser.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-100 my-1" />

                  {onOpenProfile && (
                    <DropdownMenuItem
                      onClick={onOpenProfile}
                      className="rounded-xl px-2.5 py-2 text-xs font-medium cursor-pointer text-slate-700 hover:text-[#0F172A] hover:bg-slate-50"
                    >
                      <Settings className="w-4 h-4 mr-2 text-[#2563EB]" />
                      <span>Account &amp; Brand Kit</span>
                    </DropdownMenuItem>
                  )}

                  {onOpenSavedDecks && (
                    <DropdownMenuItem
                      onClick={onOpenSavedDecks}
                      className="rounded-xl px-2.5 py-2 text-xs font-medium cursor-pointer text-slate-700 hover:text-[#0F172A] hover:bg-slate-50"
                    >
                      <FolderOpen className="w-4 h-4 mr-2 text-slate-500" />
                      <span>My Presentations ({savedDecksCount})</span>
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuItem
                    onClick={onOpenPricing}
                    className="rounded-xl px-2.5 py-2 text-xs font-medium cursor-pointer text-slate-700 hover:text-[#0F172A] hover:bg-slate-50"
                  >
                    <CreditCard className="w-4 h-4 mr-2 text-[#2563EB]" />
                    <span>Subscription &amp; Billing</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => setIsSupportModalOpen(true)}
                    className="rounded-xl px-2.5 py-2 text-xs font-medium cursor-pointer text-slate-700 hover:text-[#0F172A] hover:bg-slate-50"
                  >
                    <HelpCircle className="w-4 h-4 mr-2 text-slate-500" />
                    <span>Support &amp; Shortcuts</span>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="bg-slate-100 my-1" />

                  {onSignOut && (
                    <DropdownMenuItem
                      onClick={() => {
                        onSignOut();
                        toast.success('Signed out');
                      }}
                      className="rounded-xl px-2.5 py-2 text-xs font-medium cursor-pointer text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      <span>Sign Out</span>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <button
                type="button"
                onClick={onOpenSignIn}
                className="text-sm font-semibold text-[#0F172A] hover:text-[#2563EB] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={onFocusGenerator}
              className="px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
          </div>
        </nav>
      </header>

      {/* SUPPORT & SHORTCUTS MODAL */}
      {isSupportModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto"
          onClick={() => setIsSupportModalOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 text-[#0F172A] shadow-xl space-y-6 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A] tracking-tight">
                    SlideAI Support &amp; Shortcuts
                  </h3>
                  <p className="text-xs text-slate-500">
                    Studio keyboard shortcuts, export capabilities, and direct support.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSupportModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close support modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                <Keyboard className="w-4 h-4 text-[#2563EB]" />
                <span>Presenter &amp; Editor Shortcuts</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="font-mono font-bold text-[#2563EB] block">Space / →</span>
                  <span className="text-slate-500 text-[11px]">Next slide</span>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="font-mono font-bold text-[#2563EB] block">← / Backspace</span>
                  <span className="text-slate-500 text-[11px]">Previous slide</span>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="font-mono font-bold text-[#2563EB] block">F</span>
                  <span className="text-slate-500 text-[11px]">Presenter mode</span>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="font-mono font-bold text-[#2563EB] block">Cmd + Enter</span>
                  <span className="text-slate-500 text-[11px]">Generate deck</span>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="font-mono font-bold text-[#2563EB] block">Esc</span>
                  <span className="text-slate-500 text-[11px]">Exit presenter</span>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="font-mono font-bold text-[#2563EB] block">Drag &amp; Drop</span>
                  <span className="text-slate-500 text-[11px]">Reorder slides</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                <span>Technical Capabilities</span>
              </div>
              <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="font-semibold text-[#0F172A] block">
                    Native PowerPoint (.pptx) &amp; Widescreen PDF Export
                  </span>
                  Full 16:9 widescreen geometric rendering. Exported decks open directly in Microsoft PowerPoint, Apple Keynote, and Google Slides.
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Mail className="w-4 h-4 text-[#2563EB]" />
                <span>Need direct assistance?</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySupportEmail}
                  className="px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-[#0F172A] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5 text-[#2563EB]" /> : <ExternalLink className="w-3.5 h-3.5" />}
                  <span>{copiedEmail ? 'Copied email' : 'support@slideai.studio'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsSupportModalOpen(false)}
                  className="px-5 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
