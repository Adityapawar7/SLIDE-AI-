import { Check, ArrowLeft } from 'lucide-react';

interface PricingProps {
  onBack: () => void;
  onSignUp: () => void;
}

export function Pricing({ onBack, onSignUp }: PricingProps) {
  const tiers = [
    {
      name: "Starter",
      description: "For individual creators and students drafting occasional decks.",
      price: "$0",
      period: "forever",
      features: [
        "Up to 5 presentations per month",
        "3 core editorial templates",
        "Export to PDF",
        "Basic slide outline editing",
        "Community support"
      ],
      cta: "Get Started Free",
      highlighted: false,
    },
    {
      name: "Professional",
      description: "For founders, consultants, and leaders who present weekly.",
      price: "$16",
      period: "per month",
      features: [
        "Unlimited presentations",
        "All 9 editorial and luxury themes",
        "Full export suite (PPTX & PDF)",
        "Advanced data visualization formatting",
        "Tone and narrative customization",
        "Priority model generation"
      ],
      cta: "Start 14-day trial",
      highlighted: true,
      pill: "Recommended"
    },
    {
      name: "Team",
      description: "For cross-functional teams standardizing deck quality.",
      price: "$39",
      period: "per user / month",
      features: [
        "Everything in Professional",
        "Shared team workspace & asset library",
        "Custom typography & color tokens",
        "Slide deck version history",
        "Single Sign-On (SSO)",
        "Dedicated onboarding support"
      ],
      cta: "Contact Sales",
      highlighted: false,
    }
  ];

  return (
    <div className="min-h-screen bg-[#F6F3EE] text-[#14130F] font-sans py-16 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Back navigation */}
        <button 
          onClick={onBack}
          className="text-[14px] font-medium text-[#6B675E] hover:text-[#14130F] transition-colors inline-flex items-center gap-2 mb-12 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to presentation generator
        </button>

        {/* Section Header */}
        <div className="max-w-2xl mb-16">
          <span className="text-[13px] font-medium text-[#6B675E] uppercase tracking-wider block mb-2">
            Pricing
          </span>
          <h1 className="font-serif text-[40px] sm:text-[52px] text-[#14130F] font-normal tracking-tight leading-[1.05]">
            Simple, predictable pricing.
          </h1>
          <p className="text-[16px] text-[#6B675E] leading-relaxed mt-4">
            Transparent plans for individuals and teams. Every plan includes clean editorial formatting and native exports.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-6xl">
          {tiers.map((tier) => (
            <div 
              key={tier.name}
              className={`bg-white rounded-[10px] p-8 flex flex-col justify-between transition-all duration-200 border ${
                tier.highlighted
                  ? 'border-[#14130F] shadow-sm relative'
                  : 'border-[#E4DFD5]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-serif text-[26px] text-[#14130F] font-normal">
                    {tier.name}
                  </h3>
                  {tier.pill && (
                    <span className="text-[11px] font-medium text-[#E8552D] bg-[#F6F3EE] border border-[#E4DFD5] px-2.5 py-0.5 rounded-full">
                      {tier.pill}
                    </span>
                  )}
                </div>

                <p className="text-[13px] text-[#6B675E] min-h-[38px] leading-relaxed mb-6">
                  {tier.description}
                </p>

                <div className="flex items-baseline gap-1.5 pb-6 border-b border-[#E4DFD5]">
                  <span className="font-serif text-[44px] text-[#14130F] leading-none">
                    {tier.price}
                  </span>
                  <span className="text-[13px] text-[#6B675E]">
                    / {tier.period}
                  </span>
                </div>

                <ul className="space-y-3.5 my-8">
                  {tier.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3 text-[14px] text-[#14130F]">
                      <Check className="w-4 h-4 text-[#14130F] shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={onSignUp}
                className={`w-full h-12 rounded-[10px] text-[15px] font-medium transition-colors cursor-pointer flex items-center justify-center ${
                  tier.highlighted
                    ? 'bg-[#E8552D] text-white hover:bg-[#D4441F]'
                    : 'bg-[#F6F3EE] text-[#14130F] hover:bg-[#ECE6DE] border border-[#E4DFD5]'
                }`}
              >
                {tier.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
