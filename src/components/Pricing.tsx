import { Check, ArrowLeft, ArrowRight, Sparkles, User as UserIcon } from 'lucide-react';
import { TiltCard } from './TiltCard';
import { CursorRing } from './CursorRing';
import { Logo } from './Logo';
import type { AccountPlan } from '@/lib/storageService';
import type { User } from '@/store/slideStore';

interface PricingProps {
  onBack: () => void;
  onSignUp: () => void;
  currentUser?: User | null;
  onSelectPlan?: (plan: AccountPlan) => void;
  onOpenProfile?: () => void;
}

export function Pricing({
  onBack,
  onSignUp,
  currentUser,
  onSelectPlan,
  onOpenProfile,
}: PricingProps) {
  const activePlan: AccountPlan | null = currentUser ? currentUser.plan || 'Free Starter' : null;

  const tiers: {
    name: string;
    planId: AccountPlan;
    kicker: string;
    description: string;
    price: string;
    period: string;
    features: string[];
    cta: string;
    highlighted: boolean;
  }[] = [
    {
      name: 'Free Starter',
      planId: 'Free Starter',
      kicker: '01 · INDIVIDUAL',
      description:
        'For individual creators, students, and researchers drafting occasional presentations.',
      price: '$0',
      period: 'forever',
      features: [
        'Unlimited local presentations in browser',
        '3 pre-built executive demo decks',
        'Client-side PDF & PPTX export',
        'Inline slide outline & copy editing',
        'Full keyboard navigation & presenter mode',
      ],
      cta: 'Select Free Starter',
      highlighted: false,
    },
    {
      name: 'Pro Studio',
      planId: 'Pro Studio',
      kicker: '02 · RECOMMENDED',
      description:
        'For founders, consultants, and product leaders who present every week.',
      price: '$16',
      period: 'per month',
      features: [
        'Unlimited AI-synthesized presentations',
        'All 9 spatial & editorial 16:9 themes',
        'Inline Gemini AI custom visual generation',
        'Full export suite (Native PPTX, PDF, JSON)',
        'Tone, slide count, and narrative calibration',
        'Priority low-latency model synthesis',
      ],
      cta: 'Activate Pro Studio',
      highlighted: true,
    },
    {
      name: 'Team Enterprise',
      planId: 'Team Enterprise',
      kicker: '03 · ORGANIZATION',
      description:
        'For engineering and strategy teams standardizing executive deck quality.',
      price: '$39',
      period: 'per seat / month',
      features: [
        'Everything in Pro Studio',
        'Shared team template & asset library',
        'Custom brand typography & color tokens',
        'Presentation version history & JSON backups',
        'Dedicated architecture support',
      ],
      cta: 'Activate Team Enterprise',
      highlighted: false,
    },
  ];

  const handleTierAction = (planId: AccountPlan) => {
    if (currentUser) {
      if (onSelectPlan) {
        onSelectPlan(planId);
      } else {
        onBack();
      }
    } else {
      // Redirect unauthenticated users to SignIn rather than setting any hardcoded user
      onSignUp();
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#152036] relative overflow-x-hidden py-12 px-4 sm:px-6 font-sans">
      <CursorRing />
      <div className="fixed inset-0 architectural-grid pointer-events-none z-0 opacity-60" />

      <div className="relative z-10 max-w-6xl mx-auto space-y-16">
        {/* Top Floating Header Pill */}
        <div className="flex items-center justify-between bg-white/90 backdrop-blur-xl border border-slate-200/90 rounded-full px-5 py-3 shadow-xs">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#2563EB] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Studio</span>
          </button>

          <div className="flex items-center gap-2.5">
            <Logo size="sm" />
            <span className="font-sans font-bold text-sm text-[#152036]">SlideAI Pricing</span>
          </div>

          {currentUser ? (
            <button
              type="button"
              onClick={onOpenProfile || onBack}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-[#152036] transition-colors cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5 text-[#2563EB]" />
              <span className="max-w-[140px] truncate">{currentUser.name}</span>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#2563EB] text-[10px]">
                {activePlan}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignUp}
              className="px-4 py-1.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-all cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>

        {/* Hero Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#2563EB] shadow-2xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Transparent Studio Licensing</span>
          </div>
          <h1
            className="font-semibold tracking-tight text-4xl sm:text-5xl text-[#152036] leading-[1.08]"
            style={{ fontFamily: "'Newsreader', 'Playfair Display', Georgia, serif" }}
          >
            Simple pricing for high-impact presentations.
          </h1>
          <p className="text-base text-[#475569] max-w-xl mx-auto leading-relaxed">
            Start building and exporting presentations in your browser for free, or upgrade your
            account plan for unlimited AI visual synthesis and team collaboration.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
          {tiers.map((tier) => {
            const isCurrentTier = activePlan === tier.planId;
            return (
              <TiltCard key={tier.name} maxTilt={4} className="h-full">
                <div
                  className={`h-full rounded-3xl p-8 flex flex-col justify-between transition-all ${
                    tier.highlighted
                      ? 'bg-white border-2 border-[#2563EB] shadow-[0_24px_60px_rgba(37,99,235,0.12)] relative'
                      : 'bg-white/95 border border-slate-200/90 shadow-[0_12px_32px_-8px_rgba(21,32,54,0.06)]'
                  }`}
                >
                  {tier.highlighted && (
                    <div className="absolute -top-3.5 right-6 px-3.5 py-1 rounded-full bg-[#2563EB] text-white text-[11px] font-semibold tracking-wide shadow-xs">
                      Most Popular
                    </div>
                  )}

                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
                          {tier.kicker}
                        </span>
                        {isCurrentTier && (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-semibold">
                            Current Plan
                          </span>
                        )}
                      </div>
                      <h2 className="font-sans font-semibold text-2xl text-[#152036] tracking-tight">
                        {tier.name}
                      </h2>
                      <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                        {tier.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-baseline gap-2">
                      <span className="font-sans font-bold text-4xl sm:text-5xl text-[#152036] tracking-tight">
                        {tier.price}
                      </span>
                      <span className="text-xs font-medium text-slate-500">/ {tier.period}</span>
                    </div>

                    <ul className="space-y-3 pt-2">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm text-[#152036]">
                          <span className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-200 text-[#10B981] flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3 h-3" />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-8 mt-8 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleTierAction(tier.planId)}
                      className={`w-full py-3.5 px-5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        isCurrentTier
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : tier.highlighted
                          ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-[0_10px_25px_-5px_rgba(37,99,235,0.4)]'
                          : 'bg-[#FAF8F5] hover:bg-[#152036] text-[#152036] hover:text-white border border-slate-200/90'
                      }`}
                    >
                      <span>
                        {isCurrentTier
                          ? `Active Plan (${tier.name})`
                          : currentUser
                          ? `Switch to ${tier.name}`
                          : tier.cta}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </div>
  );
}
