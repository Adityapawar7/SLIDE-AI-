import { useState } from 'react';
import { 
  User, Mail, Shield, LogOut, CreditCard, Bell, 
  ChevronRight, ArrowLeft, Camera, Key, Smartphone, 
  Globe, Zap, Layout as LayoutIcon, Check, Star, Building2
} from 'lucide-react';
import { useSlideStore } from '@/store/slideStore';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

type SubView = 'menu' | 'profile' | 'email' | 'security' | 'billing' | 'notifications' | 'integrations';

export function Profile({ onBack }: { onBack: () => void }) {
  const { user, setUser, logout, presentations } = useSlideStore();
  const [subView, setSubView] = useState<SubView>('menu');
  const [name, setName] = useState(user?.name || '');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const tiers = [
    {
      name: "Starter",
      description: "For creators beginning their synthesis journey.",
      price: "$0",
      period: "perpetual",
      icon: <Check className="w-5 h-5 text-on-surface/20" />,
      features: [
        "Up to 5 projections/month",
        "Editorial Core Library",
        "Synthesis Image Generation"
      ],
      cta: "Current Plan",
      highlighted: false,
      isCurrent: true
    },
    {
      name: "Professional",
      description: "For synthesis specialists seeking peak intelligence.",
      price: billingCycle === 'monthly' ? "$12" : "$9",
      period: "per month",
      icon: <Star className="w-5 h-5 text-primary" />,
      features: [
        "Unlimited Synthesis Sessions",
        "9 Stratosphere Premium Themes",
        "Intelligence Data Visuals"
      ],
      cta: "Upgrade Session",
      highlighted: true,
      badge: billingCycle === 'yearly' ? "25% SAVINGS" : "POPULAR"
    },
    {
      name: "Enterprise",
      description: "For established collectives and scaling teams.",
      price: billingCycle === 'monthly' ? "$49" : "$39",
      period: "per user/month",
      icon: <Building2 className="w-5 h-5 text-primary" />,
      features: [
        "Everything in Pro",
        "Shared Workspace Nodes",
        "Collective Analytics Hub"
      ],
      cta: "Connect Collective",
      highlighted: false
    }
  ];

  if (!user) return null;

  const handleUpdateProfile = () => {
    setUser({ ...user, name });
    toast.success('System record updated.');
    setSubView('menu');
  };

  const containerVariants = {
    initial: { opacity: 0, y: 15 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface pt-32 pb-20 px-6 relative overflow-hidden font-sans">

      
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[800px] h-[800px] bg-primary/5 rounded-full blur-[140px] animate-pulse-slow opacity-60" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-primary/3 rounded-full blur-[140px] animate-pulse-slow opacity-40" />
      </div>

      <div className="max-w-4xl mx-auto relative z-10 px-4">
        <AnimatePresence mode="wait">
          {subView === 'menu' ? (
            <motion.div 
              key="menu"
              variants={containerVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.6, ease: "circOut" }}
            >
              <div className="flex flex-col md:flex-row items-center justify-between mb-16 gap-8">
                <div className="flex flex-col md:flex-row items-center gap-10 text-center md:text-left">
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    className="w-32 h-32 rounded-[2.5rem] bg-surface-container flex items-center justify-center shadow-2xl shadow-primary/5 border border-white group relative overflow-hidden"
                  >
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-5xl font-black text-primary/20">{user.name.charAt(0).toUpperCase()}</span>
                    )}
                    <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                      <Camera className="w-8 h-8 text-primary" />
                    </div>
                  </motion.div>
                  <div className="space-y-3">
                    <h1 className="display-sm text-on-surface tracking-tight">{user.name}</h1>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                       <p className="text-on-surface/30 font-bold uppercase tracking-widest text-[10px]">{user.email}</p>
                       <span className="w-1.5 h-1.5 bg-primary/20 rounded-full" />
                       <span className="text-[9px] uppercase font-black text-primary bg-primary/5 px-3 py-1 rounded-full border border-primary/10 tracking-[0.2em]">Starter Tier</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={onBack}
                  className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface/40 hover:text-primary transition-colors flex items-center gap-2 px-6 py-3 rounded-2xl bg-white border border-on-surface/5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Exit Nexus
                </button>
              </div>

              <div className="grid gap-12">
                {/* Visual Stats Landscape */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { label: 'Projections', value: presentations.length, icon: <LayoutIcon className="w-5 h-5" />, color: 'primary' },
                    { label: 'Synthesis Volume', value: '1.2 GB', icon: <Globe className="w-5 h-5" />, color: 'primary' },
                    { label: 'Intelligence Credits', value: '12', icon: <Zap className="w-5 h-5" />, color: 'primary' }
                  ].map((stat, i) => (
                    <motion.div 
                      key={stat.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="no-line-card bg-surface-container-low border border-white p-8 group hover:shadow-xl transition-all duration-700"
                    >
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-10 h-10 rounded-2xl bg-primary/5 text-primary flex items-center justify-center transition-transform group-hover:scale-110">
                          {stat.icon}
                        </div>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-on-surface/30 font-black">{stat.label}</span>
                      </div>
                      <div className="text-4xl font-black text-on-surface tracking-tighter">{stat.value}</div>
                    </motion.div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                  <div className="space-y-4">
                    <h3 className="text-[10px] font-black text-on-surface/20 uppercase tracking-[0.3em] px-4">Core Identity</h3>
                    <div className="no-line-card bg-surface-container-low border border-white divide-y divide-on-surface/5 overflow-hidden">
                       <MenuItem icon={<User className="w-5 h-5 text-primary opacity-40" />} label="Refine Identity" onClick={() => setSubView('profile')} />
                       <MenuItem icon={<Mail className="w-5 h-5 text-primary opacity-40" />} label="Communication Nodes" onClick={() => setSubView('email')} />
                       <MenuItem icon={<Shield className="w-5 h-5 text-primary opacity-40" />} label="Security Protocol" onClick={() => setSubView('security')} />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-[10px] font-black text-on-surface/20 uppercase tracking-[0.3em] px-4">Cloud Infrastructure</h3>
                    <div className="no-line-card bg-surface-container-low border border-white divide-y divide-on-surface/5 overflow-hidden">
                       <MenuItem icon={<CreditCard className="w-5 h-5 text-primary opacity-40" />} label="Resource Billing" onClick={() => setSubView('billing')} />
                       <MenuItem icon={<Bell className="w-5 h-5 text-primary opacity-40" />} label="Feedback Stream" onClick={() => setSubView('notifications')} />
                       <MenuItem icon={<Zap className="w-5 h-5 text-primary opacity-40" />} label="Neural Integrations" onClick={() => setSubView('integrations')} />
                    </div>
                  </div>
                </div>

                <div className="pt-8">
                  <button 
                    onClick={() => {
                      logout();
                      onBack();
                    }}
                    className="w-full h-20 bg-surface-container text-on-surface/40 hover:text-red-500 border border-white font-black text-xs uppercase tracking-[0.3em] rounded-[2rem] transition-all hover:bg-red-500/5 hover:border-red-500/10 group flex items-center justify-center gap-4"
                  >
                    <LogOut className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                    Terminate Current Session
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="subview"
              variants={containerVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.6, ease: "circOut" }}
              className="space-y-12"
            >
              <div className="flex items-center gap-8">
                <button 
                  onClick={() => setSubView('menu')}
                  className="rounded-2xl w-14 h-14 bg-white border border-on-surface/5 flex items-center justify-center hover:text-primary transition-all shadow-sm"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <div className="space-y-1">
                  <h2 className="headline-sm text-on-surface tracking-tight capitalize">{subView.replace('-', ' ')}</h2>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface/30">System Configuration Phase</p>
                </div>
              </div>

              {subView === 'profile' && (
                <div className="no-line-card bg-surface-container-low border border-white p-12 space-y-12">
                   <div className="flex flex-col md:flex-row items-center gap-10">
                      <div className="w-40 h-40 rounded-[3rem] bg-surface flex items-center justify-center relative group cursor-pointer overflow-hidden border-2 border-primary/20 shadow-2xl">
                        <span className="text-6xl font-black text-primary/10">{user.name.charAt(0).toUpperCase()}</span>
                        <div className="absolute inset-0 bg-primary/5 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Camera className="w-10 h-10 mb-2 text-primary" />
                          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">Exchange</span>
                        </div>
                      </div>
                      <div className="text-center md:text-left space-y-3">
                        <h4 className="text-2xl font-bold tracking-tight">Identity Visualization</h4>
                        <p className="text-sm text-on-surface/40 font-medium max-w-xs">Update your global synthesis ID across the nexus.</p>
                      </div>
                   </div>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface/40 px-2">Display ID</label>
                        <Input 
                          value={name} 
                          onChange={(e) => setName(e.target.value)}
                          className="h-16 rounded-2xl bg-white border-on-surface/10 focus:border-primary/50 text-base font-bold px-8 shadow-sm"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface/40 px-2">Secure Endpoint</label>
                        <Input 
                          disabled 
                          value={user.email} 
                          className="h-16 rounded-2xl bg-white/50 border-on-surface/5 opacity-50 cursor-not-allowed px-8 font-bold"
                        />
                      </div>
                   </div>

                   <div className="pt-6">
                      <button 
                        onClick={handleUpdateProfile} 
                        className="signature-glow text-white h-18 px-12 rounded-2xl font-bold text-lg flex items-center justify-center gap-4 transition-all hover:scale-[1.02] active:scale-[0.98] w-full md:w-auto"
                      >
                         Confirm Changes
                         <Check className="w-5 h-5" />
                      </button>
                   </div>
                </div>
              )}

              {subView === 'billing' && (
                <div className="space-y-16">
                  {/* Synthesis Cycle Toggle */}
                  <div className="flex flex-col items-center gap-6">
                    <div className="inline-flex items-center p-2 bg-white border border-on-surface/10 rounded-3xl shadow-sm">
                      <button
                        onClick={() => setBillingCycle('monthly')}
                        className={`px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${billingCycle === 'monthly' ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'text-on-surface/30 hover:text-on-surface'}`}
                      >
                        Monthly
                      </button>
                      <button
                        onClick={() => setBillingCycle('yearly')}
                        className={`px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all relative ${billingCycle === 'yearly' ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'text-on-surface/30 hover:text-on-surface'}`}
                      >
                        Yearly
                        {billingCycle !== 'yearly' && (
                          <span className="absolute -top-1 -right-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary/40 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                          </span>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Tier Architecture */}
                  <div className="grid grid-cols-1 gap-8">
                    {tiers.map((tier, idx) => (
                      <motion.div 
                        key={tier.name}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className={`group relative no-line-card rounded-[2.5rem] p-10 border transition-all duration-700 ${tier.highlighted ? 'bg-[#004ac6] text-white shadow-[0_40px_100px_rgba(0,0,0,0.1)]' : 'bg-surface-container-low text-on-surface border-white'}`}
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-10">
                          <div className="flex-1 space-y-6">
                            <div className="flex items-center gap-6">
                              <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center transition-all duration-700 group-hover:scale-110 ${tier.highlighted ? 'bg-white/10 text-white' : 'bg-primary/5 text-primary'}`}>
                                {tier.icon}
                              </div>
                              <div className="space-y-1">
                                <h3 className="text-3xl font-bold tracking-tight">{tier.name}</h3>
                                <p className={`${tier.highlighted ? 'text-white/60' : 'text-on-surface/40'} text-xs font-bold uppercase tracking-[0.1em]`}>{tier.description}</p>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {tier.features.map((feature, i) => (
                                <div key={i} className="flex items-center gap-3">
                                  <Check className={`w-4 h-4 flex-shrink-0 ${tier.highlighted ? 'text-white/40' : 'text-primary'}`} />
                                  <span className={`text-[12px] font-bold uppercase tracking-widest ${tier.highlighted ? 'text-white/80' : 'text-on-surface/40'}`}>{feature}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="flex flex-col items-center md:items-end gap-10 md:min-w-[240px] md:pl-10 md:border-l border-white/10">
                            <div className="text-center md:text-right">
                              <div className="flex items-baseline justify-center md:justify-end gap-2">
                                <span className="text-6xl font-black tracking-tighter">{tier.price}</span>
                                <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${tier.highlighted ? 'text-white/40' : 'text-on-surface/20'}`}>{tier.period === 'forever' ? '/ LIFE' : '/ MO'}</span>
                              </div>
                              {tier.isCurrent && (
                                <div className="mt-4 inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-white bg-white/10 px-4 py-1.5 rounded-full border border-white/20">
                                  System Nominal
                                </div>
                              )}
                            </div>

                            <button 
                              disabled={tier.isCurrent}
                              className={`w-full h-16 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] transition-all duration-500 ${tier.isCurrent 
                                ? 'bg-white/5 border border-white/10 text-white/20 cursor-not-allowed' 
                                : tier.highlighted 
                                  ? 'bg-white text-primary shadow-2xl hover:scale-105 active:scale-98' 
                                  : 'bg-primary text-white shadow-xl hover:scale-105 active:scale-98'}`}
                            >
                              {tier.cta}
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {subView === 'security' && (
                <div className="no-line-card bg-surface-container-low border border-white p-4 divide-y divide-on-surface/5 overflow-hidden">
                   <SecurityItem icon={<Key className="w-5 h-5 text-primary opacity-40" />} title="Synthesis Key" description="Rotate access credentials" />
                   <SecurityItem icon={<Smartphone className="w-5 h-5 text-primary opacity-40" />} title="Neural Verification" description="Enable dual-factor authentication" toggle />
                   <SecurityItem icon={<Globe className="w-5 h-5 text-primary opacity-40" />} title="Nexus Logs" description="Review active intelligence nodes" />
                </div>
              )}

              {(subView === 'notifications' || subView === 'email' || subView === 'integrations') && (
                <div className="no-line-card bg-surface-container-low border border-white p-24 text-center">
                   <motion.div 
                     animate={{ rotate: [0, 10, -10, 0] }}
                     transition={{ repeat: Infinity, duration: 4 }}
                     className="w-24 h-24 rounded-[2rem] bg-surface flex items-center justify-center mx-auto mb-10 border border-on-surface/10 shadow-xl"
                   >
                     {subView === 'notifications' ? <Bell className="w-12 h-12 text-primary" /> : <Mail className="w-12 h-12 text-primary" />}
                   </motion.div>
                   <h3 className="text-3xl font-bold mb-4 tracking-tight">Phase Under Synthesis</h3>
                   <p className="text-on-surface/40 max-w-[340px] mx-auto font-medium">This module is currently being integrated into the Stratosphere network.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function MenuItem({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full px-10 py-8 flex items-center justify-between hover:bg-white/[0.6] transition-all group"
    >
      <div className="flex items-center gap-6">
        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center transition-all group-hover:scale-110 shadow-sm">
          {icon}
        </div>
        <div className="text-left">
          <div className="text-[11px] font-black uppercase tracking-[0.2em] text-on-surface animate-reveal">{label}</div>
        </div>
      </div>
      <ChevronRight className="w-5 h-5 text-on-surface/10 group-hover:text-primary group-hover:translate-x-2 transition-all" />
    </button>
  );
}

function SecurityItem({ icon, title, description, toggle }: { icon: React.ReactNode, title: string, description: string, toggle?: boolean }) {
  const [active, setActive] = useState(false);
  return (
    <div className="w-full px-10 py-8 flex items-center justify-between hover:bg-white/[0.6] transition-all group">
      <div className="flex items-center gap-8 text-left">
        <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
          {icon}
        </div>
        <div className="space-y-1">
          <div className="text-sm font-black uppercase tracking-widest text-on-surface">{title}</div>
          <div className="text-[10px] font-bold text-on-surface/30 uppercase tracking-[0.1em]">{description}</div>
        </div>
      </div>
      {toggle ? (
        <button 
          onClick={() => setActive(!active)}
          className={`w-14 h-8 rounded-full transition-all relative ${active ? 'bg-primary' : 'bg-on-surface/10'}`}
        >
          <motion.div 
            animate={{ x: active ? 28 : 4 }}
            className="absolute top-1.5 left-0 w-5 h-5 bg-white rounded-full shadow-lg"
          />
        </button>
      ) : (
        <button className="text-[9px] font-black uppercase tracking-[0.2em] text-on-surface/20 hover:text-primary px-4 py-2 rounded-xl bg-white transition-all">Config</button>
      )}
    </div>
  );
}
