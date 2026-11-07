import { useState } from 'react';
import { Check, ArrowLeft, Sparkles, User as UserIcon } from 'lucide-react';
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
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const activePlan: AccountPlan | null = currentUser ? currentUser.plan || 'Free Starter' : null;

  const tiers: {
    name: string;
    planId: AccountPlan;
    subtitle: string;
    monthlyPrice: string;
    annualPrice: string;
    period: string;
    features: string[];
    cta: string;
    highlighted: boolean;
  }[] = [
    {
      name: 'Starter',
      planId: 'Free Starter',
      subtitle: 'Suitable to start creating immediately.',
      monthlyPrice: '$0',
      annualPrice: '$0',
      period: '/mo',
      features: [
        'Unlimited local presentations in browser',
        '3 pre-built executive demo decks',
        'Client-side PDF & PPTX export',
        'Inline slide outline & copy editing',
        'Full keyboard navigation & presenter mode',
      ],
      cta: 'Get started',
      highlighted: false,
    },
    {
      name: 'Pro Studio',
      planId: 'Pro Studio',
      subtitle: 'Suitable to grow steadily.',
      monthlyPrice: '$16',
      annualPrice: '$11',
      period: '/mo',
      features: [
        'Unlimited AI-synthesized presentations',
        '2-stage outline & audience calibration',
        'Inline Gemini AI custom visual generation',
        'Full export suite (Native PPTX, PDF, JSON)',
        'Tone, slide count, and narrative calibration',
        'Priority low-latency model synthesis',
      ],
      cta: 'Get started',
      highlighted: true,
    },
    {
      name: 'Enterprise',
      planId: 'Team Enterprise',
      subtitle: 'For teams standardizing executive deck quality.',
      monthlyPrice: '$39',
      annualPrice: '$27',
      period: '/mo',
      features: [
        'Everything in Pro Studio',
        'Shared team template & asset library',
        'Custom Brand Kit typography & color tokens',
        'Presentation version history & JSON backups',
        'Dedicated architecture support',
      ],
      cta: 'Get started',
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
      onSignUp();
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] relative overflow-x-hidden font-sans pb-24">
      {/* Sky-Blue Hero Header Band */}
      <div className="buildify-hero-bg pb-16 pt-6 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto space-y-12">
          {/* Top White Pill Navbar */}
          <div className="flex items-center justify-between bg-white rounded-full px-5 py-3 shadow-[0_12px_36px_-8px_rgba(15,23,42,0.12)]">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#475569] hover:text-[#2563EB] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Studio</span>
            </button>

            <div className="flex items-center gap-2">
              <Logo size="sm" />
              <span className="font-sans font-bold text-sm text-[#0F172A]">SlideAI</span>
            </div>

            {currentUser ? (
              <button
                type="button"
                onClick={onOpenProfile || onBack}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F4F6FA] hover:bg-blue-50 border border-slate-200 text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5 text-[#2563EB]" />
                <span className="max-w-[140px] truncate">{currentUser.name}</span>
                <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[10px]">
                  {activePlan}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignUp}
                className="px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-all cursor-pointer"
              >
                Get Started
              </button>
            )}
          </div>

          {/* Buildify AI Pricing Header */}
          <div className="text-center max-w-3xl mx-auto space-y-5 pt-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-xs font-semibold text-[#0F172A] shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Pricing</span>
            </div>

            <h1 className="font-sans font-bold tracking-tight text-4xl sm:text-5xl text-white leading-[1.08]">
              Simple, Transparent Pricing
              <span
                className="block font-normal italic text-white/95 mt-1"
                style={{ fontFamily: "'Instrument Serif', 'Playfair Display', Georgia, serif" }}
              >
                That Scales With You
              </span>
            </h1>

            <p className="text-sm sm:text-base text-white/90 max-w-xl mx-auto leading-relaxed">
              Start building for free, and upgrade as you grow. No hidden fees — just powerful AI
              presentation creation and native PowerPoint export.
            </p>

            {/* Monthly / Annual Toggle Pill */}
            <div className="pt-2 flex justify-center">
              <div className="inline-flex items-center p-1.5 rounded-full bg-white shadow-sm border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    billingCycle === 'monthly'
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`px-5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    billingCycle === 'annual'
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <span>Annual</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      billingCycle === 'annual'
                        ? 'bg-white/20 text-white'
                        : 'bg-[#EFF6FF] text-[#2563EB]'
                    }`}
                  >
                    30% off
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-6 space-y-20">
        {/* Uiverse.io by emmanuelh-dev Pricing Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
          {tiers.map((tier) => {
            const isCurrentTier = activePlan === tier.planId;
            const displayPrice =
              billingCycle === 'annual' ? tier.annualPrice : tier.monthlyPrice;

            return (
              <div
                key={tier.name}
                className={`flex flex-col justify-between bg-white rounded-3xl transition-all ${
                  tier.highlighted
                    ? 'border-2 border-[#2563EB] shadow-[0_24px_60px_rgba(37,99,235,0.14)] relative'
                    : 'border border-slate-200/90 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.06)]'
                }`}
              >
                {tier.highlighted && (
                  <div className="absolute -top-3.5 right-6 px-3.5 py-1 rounded-full bg-[#2563EB] text-white text-[11px] font-semibold tracking-wide shadow-xs">
                    Popular
                  </div>
                )}

                <div className="px-6 py-8 sm:p-10 sm:pb-6">
                  <div className="grid items-center justify-center w-full grid-cols-1 text-left">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-lg font-medium tracking-tighter text-gray-600 lg:text-3xl">
                          {tier.name}
                        </h2>
                        {isCurrentTier && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] border border-blue-200 text-[#2563EB] text-[10px] font-semibold">
                            Current Plan
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-gray-500">{tier.subtitle}</p>
                    </div>

                    <div className="mt-6">
                      <p>
                        <span className="text-5xl font-light tracking-tight text-black">
                          {displayPrice}
                        </span>
                        <span className="text-base font-medium text-gray-500">
                          {' '}
                          {tier.period}{' '}
                        </span>
                      </p>
                    </div>
                  </div>

                  <ul className="mt-6 pt-6 border-t border-slate-100 space-y-3">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-[#0F172A]">
                        <span className="w-5 h-5 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3 h-3" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex px-6 pb-8 sm:px-8">
                  <button
                    type="button"
                    onClick={() => handleTierAction(tier.planId)}
                    className={`flex items-center justify-center w-full px-6 py-2.5 text-center duration-200 border-2 rounded-full inline-flex text-sm font-medium focus:outline-none cursor-pointer ${
                      isCurrentTier
                        ? 'bg-[#EFF6FF] text-[#2563EB] border-blue-200'
                        : tier.highlighted
                        ? 'text-white bg-[#2563EB] border-[#2563EB] hover:bg-transparent hover:text-[#2563EB]'
                        : 'text-white bg-black border-black hover:bg-transparent hover:border-black hover:text-black'
                    }`}
                  >
                    {isCurrentTier
                      ? `Active Plan (${tier.name})`
                      : currentUser
                      ? `Switch to ${tier.name}`
                      : tier.cta}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Buildify AI "Compare our plans" Comparison Table */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.05)] space-y-8">
          <div className="space-y-1">
            <h3 className="font-sans font-bold text-2xl text-[#0F172A] tracking-tight">
              Compare our plans
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Detailed breakdown of capabilities across Starter, Pro Studio, and Enterprise.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-[#64748B] uppercase tracking-wider">
                  <th className="py-3.5 pr-4">Features</th>
                  <th className="py-3.5 px-4">Starter</th>
                  <th className="py-3.5 px-4 text-[#2563EB]">Pro Studio</th>
                  <th className="py-3.5 pl-4">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-[#0F172A]">
                {[
                  {
                    feature: 'AI Presentation Generation',
                    starter: 'Standard',
                    pro: 'Unlimited 2-Stage Pipeline',
                    enterprise: 'Unlimited + Priority Models',
                  },
                  {
                    feature: '16:9 Spatial Slide Layouts',
                    starter: 'Included',
                    pro: 'Included',
                    enterprise: 'Included + Custom Tokens',
                  },
                  {
                    feature: 'Native PowerPoint (.pptx) & PDF Export',
                    starter: 'Included',
                    pro: 'Included',
                    enterprise: 'Included',
                  },
                  {
                    feature: 'Document (PDF/DOCX) & URL Ingestion',
                    starter: 'Up to 2MB',
                    pro: 'Unlimited',
                    enterprise: 'Unlimited',
                  },
                  {
                    feature: 'Custom Brand Kit & Logo Watermark',
                    starter: '—',
                    pro: 'Included',
                    enterprise: 'Organization-wide',
                  },
                  {
                    feature: 'Workspace JSON Backup & Cloud Sync',
                    starter: 'Local Browser',
                    pro: 'JSON + Cross-Tab Sync',
                    enterprise: 'Cloud Endpoint + Audit',
                  },
                ].map((row) => (
                  <tr key={row.feature}>
                    <td className="py-4 pr-4 font-medium text-[#0F172A]">{row.feature}</td>
                    <td className="py-4 px-4 text-[#64748B]">{row.starter}</td>
                    <td className="py-4 px-4 font-semibold text-[#2563EB]">{row.pro}</td>
                    <td className="py-4 pl-4 text-[#0F172A]">{row.enterprise}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
