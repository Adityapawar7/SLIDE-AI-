import { Check, ArrowLeft, Sparkles, Zap, Building2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface PricingProps {
  onBack: () => void;
  onSignUp: () => void;
}

export function Pricing({ onBack, onSignUp }: PricingProps) {
  const tiers = [
    {
      name: "Starter",
      description: "For creators beginning their journey.",
      price: "$0",
      period: "FOREVER",
      icon: <Check className="w-5 h-5 text-white/30" />,
      features: [
        "Up to 5 presentations/month",
        "Core template library",
        "AI image generation",
        "Community support",
        "Export to PDF"
      ],
      cta: "Get Started Free",
      highlighted: false,
    },
    {
      name: "Professional",
      description: "For power users seeking full creative control.",
      price: "$12",
      period: "MONTHLY",
      icon: <Sparkles className="w-5 h-5 text-white" />,
      features: [
        "Unlimited presentations",
        "9 premium themes",
        "Advanced data visuals",
        "High-res image generation",
        "Custom brand styles",
        "Full export suite (PPTX, PDF)",
        "Priority AI processing"
      ],
      cta: "Upgrade to Pro",
      highlighted: true,
      badge: "MOST POPULAR"
    },
    {
      name: "Enterprise",
      description: "For teams and organizations at scale.",
      price: "$49",
      period: "PER SEAT",
      icon: <Building2 className="w-5 h-5 text-white/30" />,
      features: [
        "Everything in Professional",
        "Shared team workspace",
        "Analytics dashboard",
        "Centralized brand assets",
        "Single Sign-On (SSO)",
        "Dedicated support",
        "API access"
      ],
      cta: "Contact Sales",
      highlighted: false,
    }
  ];

  return (
    <div className="min-h-screen bg-background relative overflow-hidden py-28 px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] right-[10%] w-[800px] h-[800px] bg-primary/5 rounded-full blur-[140px] animate-pulse-slow opacity-60" />
        <div className="absolute bottom-[10%] left-[10%] w-[600px] h-[600px] bg-secondary/5 rounded-full blur-[140px] animate-pulse-slow opacity-40" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <button 
          className="text-xs font-bold uppercase tracking-widest text-white/30 hover:text-primary transition-colors flex items-center gap-2 mb-12"
          onClick={onBack}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="text-center mb-20 space-y-5">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] font-bold uppercase tracking-widest"
          >
            <Zap className="w-3.5 h-3.5" />
            Simple Pricing
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-white tracking-tight"
          >
            Scale your <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent italic">creativity</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-white/40 max-w-2xl mx-auto"
          >
            Transparent pricing for every need. Start free, upgrade when you're ready.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
          {tiers.map((tier, idx) => (
            <motion.div 
              key={tier.name}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 + 0.3 }}
              className={`relative rounded-2xl p-8 flex flex-col transition-all duration-500 ${
                tier.highlighted 
                  ? 'bg-gradient-to-b from-primary to-primary/80 text-white shadow-2xl shadow-primary/20 z-20 scale-[1.03] border border-white/10' 
                  : 'bg-surface text-white border border-white/[0.06] hover:border-white/10'
              }`}
            >
              {tier.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <div className="bg-white text-primary text-[9px] font-black uppercase tracking-widest py-1 px-4 rounded-full shadow-lg">
                    {tier.badge}
                  </div>
                </div>
              )}
              
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tier.highlighted ? 'bg-white/15' : 'bg-white/5'}`}>
                    {tier.icon}
                  </div>
                  <h3 className="text-xl font-bold tracking-tight">{tier.name}</h3>
                </div>
                <p className={`${tier.highlighted ? 'text-white/70' : 'text-white/35'} text-sm h-10`}>{tier.description}</p>
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-5xl font-black tracking-tighter">{tier.price}</span>
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${tier.highlighted ? 'text-white/50' : 'text-white/20'}`}>{tier.period}</span>
                </div>
              </div>

              <div className="flex-1 space-y-3.5 mb-8">
                {tier.features.map((feature, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Check className={`w-4 h-4 flex-shrink-0 mt-0.5 ${tier.highlighted ? 'text-white/60' : 'text-primary'}`} />
                    <span className={`text-[13px] ${tier.highlighted ? 'text-white/80' : 'text-white/50'}`}>{feature}</span>
                  </div>
                ))}
              </div>

              <button 
                onClick={onSignUp}
                className={`w-full h-13 py-3.5 text-xs font-bold uppercase tracking-widest transition-all duration-300 rounded-xl ${
                  tier.highlighted 
                    ? 'bg-white text-primary hover:bg-white/90 shadow-lg' 
                    : 'signature-glow text-white hover:scale-[1.02]'
                }`}
              >
                {tier.cta}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
