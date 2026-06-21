import React, { useEffect, useState, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Sparkles, Palette, Users, Zap, CheckCircle, ArrowRight, Star, Quote, Layout, Play, BarChart3 } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onSignIn: () => void;
  user: any;
  setView: (view: 'landing' | 'editor' | 'dashboard' | 'profile' | 'pricing') => void;
  children?: React.ReactNode;
}

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.12, duration: 0.7, ease: [0.22, 1, 0.36, 1] }
  })
};

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, onSignIn, user, setView, children }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });

  const heroY = useTransform(scrollYProgress, [0, 0.25], [0, -80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.18], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  const [activeReveals, setActiveReveals] = useState<Set<string>>(new Set());

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveReveals(prev => new Set(prev).add(entry.target.id));
      }),
      { threshold: 0.1, rootMargin: "0px 0px -60px 0px" }
    );
    document.querySelectorAll('.reveal-item').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="relative min-h-screen bg-background overflow-x-hidden">
      {/* ── Animated Background Blobs ── */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-[300px] -right-[200px] w-[800px] h-[800px] rounded-full bg-gradient-to-br from-primary/[0.06] to-secondary/[0.04] blur-[80px] animate-blob-1" />
        <div className="absolute -bottom-[200px] -left-[300px] w-[700px] h-[700px] rounded-full bg-gradient-to-br from-accent/[0.05] to-primary/[0.03] blur-[80px] animate-blob-2" />
        <div className="absolute top-[40%] left-[50%] w-[500px] h-[500px] rounded-full bg-secondary/[0.03] blur-[100px] animate-pulse-slow" />
      </div>

      {/* ── Navigation ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-3">
        <div className="max-w-7xl mx-auto">
          <div className="glass-panel rounded-2xl px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-md shadow-primary/20">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-extrabold text-foreground tracking-tight">SlideAI</span>
            </div>
            <div className="hidden md:flex items-center gap-1">
              <a href="#features" className="text-sm font-medium text-foreground/50 hover:text-foreground px-4 py-2 rounded-xl hover:bg-foreground/[0.03] transition-all">Features</a>
              <button onClick={() => setView('pricing')} className="text-sm font-medium text-foreground/50 hover:text-foreground px-4 py-2 rounded-xl hover:bg-foreground/[0.03] transition-all">Pricing</button>
              {user ? (
                <div className="flex items-center gap-2 ml-2">
                  <button onClick={() => setView('dashboard')} className="text-sm font-medium text-foreground/50 hover:text-foreground px-4 py-2 rounded-xl hover:bg-foreground/[0.03] transition-all">Dashboard</button>
                  <button onClick={() => setView('profile')} className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-secondary text-white text-xs font-bold flex items-center justify-center shadow-sm">
                    {user.name[0]}
                  </button>
                </div>
              ) : (
                <button onClick={onSignIn} className="ml-2 h-10 px-5 rounded-xl bg-foreground text-background text-sm font-semibold hover:opacity-90 transition-all">
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="relative z-10 pt-32">
        {/* ── Hero Section with Parallax ── */}
        <section className="relative px-6 py-16 md:py-28 overflow-hidden">
          <motion.div
            style={{ y: heroY, opacity: heroOpacity, scale: heroScale }}
            className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16"
          >
            <div className="flex-1 space-y-7 z-10">
              <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/[0.06] text-primary border border-primary/10 text-xs font-semibold tracking-wide"
              >
                <Sparkles className="w-3.5 h-3.5" />
                AI-Powered Presentations
              </motion.div>

              <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1}
                className="display-lg text-foreground"
              >
                Create Stunning <br/>Presentations{' '}
                <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">In Minutes</span>
              </motion.h1>

              <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2}
                className="text-lg text-foreground/50 max-w-lg leading-relaxed"
              >
                Transform your ideas into professional, beautifully designed slides with the power of AI. No design skills needed.
              </motion.p>

              <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3}
                className="flex flex-wrap gap-3 pt-2"
              >
                <button
                  onClick={() => { if (user) setView('dashboard'); else onGetStarted(); }}
                  className="signature-glow text-white px-8 py-4 rounded-2xl font-bold text-base flex items-center gap-2.5 transition-all duration-300 active:scale-95 hover:scale-[1.02]"
                >
                  {user ? 'Go to Dashboard' : 'Get Started Free'}
                  <ArrowRight className="w-4.5 h-4.5" />
                </button>
                {!user && (
                  <button onClick={onSignIn} className="px-7 py-4 rounded-2xl text-foreground/60 hover:text-foreground border border-foreground/10 hover:border-foreground/20 hover:bg-foreground/[0.02] transition-all font-medium text-base">
                    Sign In
                  </button>
                )}
              </motion.div>

              {/* Social proof */}
              <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={4}
                className="flex items-center gap-4 pt-4"
              >
                <div className="flex -space-x-2">
                  {['S', 'M', 'E', 'D'].map((l, i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/10 to-secondary/10 border-2 border-background flex items-center justify-center text-[10px] font-bold text-primary/60">
                      {l}
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map(i => <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />)}
                </div>
                <span className="text-xs text-foreground/35 font-medium">Loved by 50,000+ creators</span>
              </motion.div>
            </div>

            {/* ── 3D Parallax Hero Visual ── */}
            <motion.div
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 relative w-full aspect-square md:aspect-[4/3] perspective-container"
            >
              <div className="relative w-full h-full">
                <div className="hero-halo opacity-50" />

                {/* Main Card */}
                <motion.div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] md:w-[380px] aspect-[4/3] bg-white rounded-3xl shadow-2xl z-30 p-7 flex flex-col justify-between border border-foreground/[0.04] overflow-hidden"
                  whileHover={{ rotateY: 4, rotateX: -3, scale: 1.03 }}
                  transition={{ type: "spring", stiffness: 150, damping: 20 }}
                >
                  <div className="space-y-5">
                    <div className="w-full h-32 bg-gradient-to-br from-primary/[0.05] via-background to-secondary/[0.05] rounded-2xl border border-foreground/[0.04] flex items-center justify-center">
                      <Layout className="w-10 h-10 text-primary/20" />
                    </div>
                    <div className="space-y-2.5">
                      <div className="h-2.5 w-3/4 bg-foreground/[0.05] rounded-full" />
                      <div className="h-2.5 w-1/2 bg-foreground/[0.03] rounded-full" />
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-foreground/[0.04]">
                    <div className="flex -space-x-2">
                      <div className="w-7 h-7 rounded-full bg-primary/10 border-2 border-white" />
                      <div className="w-7 h-7 rounded-full bg-secondary/10 border-2 border-white" />
                    </div>
                    <div className="flex gap-1.5">
                      <div className="w-5 h-5 rounded bg-foreground/[0.04]" />
                      <div className="w-5 h-5 rounded bg-primary/10" />
                    </div>
                  </div>
                </motion.div>

                {/* Float Card 1 */}
                <motion.div
                  animate={{ y: [0, -16, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-[5%] -right-4 w-52 bg-white rounded-2xl shadow-xl z-20 p-5 border border-foreground/[0.04]"
                >
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
                      <BarChart3 className="w-4 h-4 text-primary" />
                    </div>
                    <div className="h-2 w-16 bg-foreground/[0.05] rounded-full" />
                  </div>
                  <div className="flex gap-1.5 items-end h-12">
                    {[40, 65, 45, 80, 55, 70].map((h, i) => (
                      <div key={i} className="flex-1 bg-gradient-to-t from-primary/20 to-primary/5 rounded-sm" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </motion.div>

                {/* Float Card 2 */}
                <motion.div
                  animate={{ y: [0, 12, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute bottom-[8%] -left-4 w-48 bg-white rounded-2xl shadow-lg z-20 p-4 border border-foreground/[0.04]"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center">
                      <Play className="w-3 h-3 text-green-600 fill-green-600" />
                    </div>
                    <div>
                      <div className="h-1.5 w-14 bg-foreground/[0.06] rounded-full mb-1" />
                      <div className="h-1.5 w-10 bg-foreground/[0.03] rounded-full" />
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* ── Generator Section Slot ── */}
        <section id="generator-section" className="relative py-20 px-6 overflow-hidden">
          <div className="absolute inset-0 pattern-grid opacity-60 z-0" />
          <div className="relative z-10 max-w-7xl mx-auto">{children}</div>
        </section>

        {/* ── Features Bento ── */}
        <section id="features" className="py-28 px-6 relative overflow-hidden">
          <div className="max-w-7xl mx-auto">
            <div id="features-header" className={`reveal-item mb-16 transition-all duration-700 ${activeReveals.has('features-header') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/[0.06] text-primary border border-primary/10 text-[10px] font-semibold uppercase tracking-widest mb-5">
                <Zap className="w-3.5 h-3.5" /> Powerful Features
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4 tracking-tight">
                Why Choose <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">SlideAI</span>
              </h2>
              <p className="text-lg text-foreground/45 max-w-2xl">Advanced tools for professionals who demand pixel perfection.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div id="feat-1" className={`md:col-span-8 bg-white rounded-3xl p-9 reveal-item transition-all duration-700 border border-foreground/[0.04] hover:shadow-card-hover hover:-translate-y-1 group ${activeReveals.has('feat-1') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                <div className="flex flex-col md:flex-row gap-8 items-center">
                  <div className="flex-1 space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-primary/[0.06] flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                      <Zap className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-2xl font-bold text-foreground">Context-Aware AI Writing</h3>
                    <p className="text-foreground/45 leading-relaxed">Our AI understands your brand voice and context to craft compelling narratives for every slide.</p>
                  </div>
                  <div className="flex-1 w-full rounded-2xl p-4 bg-background border border-foreground/[0.04]">
                    <div className="space-y-3">
                      <div className="p-3.5 bg-white rounded-xl text-sm border-l-3 border-primary text-foreground/70 shadow-xs">"I've adjusted the Q3 slides to focus on growth velocity..."</div>
                      <div className="p-3.5 bg-foreground/[0.02] rounded-xl text-sm italic text-foreground/30">Refining visual metaphors...</div>
                    </div>
                  </div>
                </div>
              </div>

              <div id="feat-2" className={`md:col-span-4 bg-white rounded-3xl p-9 reveal-item transition-all duration-700 border border-foreground/[0.04] hover:shadow-card-hover hover:-translate-y-1 group delay-100 ${activeReveals.has('feat-2') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-secondary/[0.06] flex items-center justify-center group-hover:bg-secondary/10 transition-colors">
                    <Users className="w-6 h-6 text-secondary" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground">Lightning Workflow</h3>
                  <p className="text-foreground/45 leading-relaxed">Go from blank page to polished deck in under 5 minutes.</p>
                </div>
              </div>

              <div id="feat-3" className={`md:col-span-4 bg-white rounded-3xl p-9 reveal-item transition-all duration-700 border border-foreground/[0.04] hover:shadow-card-hover hover:-translate-y-1 group delay-200 ${activeReveals.has('feat-3') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-accent/[0.08] flex items-center justify-center group-hover:bg-accent/[0.12] transition-colors">
                    <Palette className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground">9 Premium Themes</h3>
                  <p className="text-foreground/45 leading-relaxed">From Aurora Glass to Obsidian Royale — stunning designs for every occasion.</p>
                </div>
              </div>

              <div id="feat-4" className={`md:col-span-8 bg-gradient-to-br from-primary to-secondary rounded-3xl p-9 reveal-item transition-all duration-700 hover:-translate-y-1 group delay-300 text-white ${activeReveals.has('feat-4') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                <div className="flex flex-col md:flex-row gap-8 items-center">
                  <div className="flex-1 space-y-4">
                    <h3 className="text-2xl font-bold">Export Anywhere</h3>
                    <p className="text-white/70 leading-relaxed">Download as PPTX, present directly in fullscreen, or share via link. Your presentations, your way.</p>
                    <button onClick={onGetStarted} className="mt-2 bg-white/15 hover:bg-white/25 text-white px-6 py-3 rounded-xl font-semibold text-sm transition-all border border-white/20 inline-flex items-center gap-2">
                      Try it now <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Steps ── */}
        <section className="py-28 px-6 overflow-hidden relative bg-background">
          <div className="max-w-7xl mx-auto">
            <div id="steps-header" className={`text-center mb-20 space-y-3 reveal-item transition-all duration-700 ${activeReveals.has('steps-header') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">Three Steps to <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Perfection</span></h2>
              <p className="text-lg text-foreground/40">From idea to visual masterpiece in minutes.</p>
            </div>

            <div className="relative grid md:grid-cols-3 gap-10 md:gap-14">
              <div className="hidden md:block absolute top-12 left-[18%] right-[18%] h-px bg-gradient-to-r from-transparent via-primary/15 to-transparent" />
              {[
                { step: '01', title: 'Input Your Topic', desc: 'Type your topic and any details. The AI handles the rest.' },
                { step: '02', title: 'AI Generates Slides', desc: 'Beautiful layouts, smart content, and professional visuals — instantly.' },
                { step: '03', title: 'Polish & Export', desc: 'Fine-tune, present in fullscreen, or download as PPTX.' }
              ].map((item, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: i * 0.15, duration: 0.6 }}
                  className="relative z-10 text-center space-y-5"
                >
                  <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary text-white flex items-center justify-center text-2xl font-extrabold shadow-lg shadow-primary/15 hover:scale-110 transition-transform cursor-default">
                    {item.step}
                  </div>
                  <h4 className="text-lg font-bold text-foreground">{item.title}</h4>
                  <p className="text-foreground/40 leading-relaxed max-w-xs mx-auto text-sm">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Testimonials ── */}
        <section className="py-28 px-6 relative overflow-hidden bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-14 space-y-3">
              <h2 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">What Creators Say</h2>
              <p className="text-foreground/40 text-lg">Join thousands of happy users</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { name: 'Sarah Chen', role: 'CS Student', text: 'SlideAI saved me hours of work on my final project. The AI content was surprisingly accurate!' },
                { name: 'Marcus Johnson', role: 'MBA Candidate', text: 'I create professional slides in under 10 minutes now. Absolute game changer.' },
                { name: 'Emily Rodriguez', role: 'Psychology Major', text: 'Beautiful templates and the AI understands academic context perfectly.' },
                { name: 'David Kim', role: 'Engineer', text: 'Auto-generating data visualizations is incredible. Technical presentations are so much easier.' },
              ].map((t, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="bg-background rounded-2xl p-7 border border-foreground/[0.04] hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-500 group"
                >
                  <Quote className="w-7 h-7 text-primary/15 mb-3" />
                  <p className="text-foreground/60 leading-relaxed mb-5 text-[15px]">{t.text}</p>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center text-xs font-bold text-primary/60 border border-foreground/[0.04]">
                      {t.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground">{t.name}</div>
                      <div className="text-xs text-foreground/35">{t.role}</div>
                    </div>
                    <div className="ml-auto flex gap-0.5">
                      {[1,2,3,4,5].map(s => <Star key={s} className="w-3 h-3 text-amber-400 fill-amber-400" />)}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="py-28 px-6 relative overflow-hidden">
          <div className="max-w-5xl mx-auto relative">
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="relative z-10 bg-gradient-to-br from-primary to-secondary rounded-[2.5rem] p-14 md:p-20 text-center space-y-7 overflow-hidden shadow-2xl shadow-primary/15"
            >
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/[0.06] rounded-full blur-[80px] pointer-events-none" />
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white relative z-10">Ready to present <br/><span className="text-white/80 italic">with power?</span></h2>
              <p className="text-lg text-white/60 max-w-2xl mx-auto leading-relaxed relative z-10">Join 50,000+ creators making stunning presentations.</p>
              <div className="flex justify-center pt-2 relative z-10">
                <button onClick={onGetStarted}
                  className="bg-white text-primary px-10 py-4 rounded-2xl font-bold text-lg flex items-center gap-3 hover:scale-[1.03] transition-all duration-300 active:scale-95 shadow-xl"
                >
                  Start Creating For Free <CheckCircle className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="w-full border-t border-foreground/[0.04] relative z-10 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-14 flex flex-col md:flex-row justify-between items-start gap-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-lg font-extrabold text-foreground tracking-tight">SlideAI</span>
            </div>
            <p className="text-foreground/35 max-w-xs text-sm leading-relaxed">Elevating visual communication through AI intelligence.</p>
            <p className="text-xs text-foreground/25">© 2024 SlideAI Inc. All rights reserved.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-14">
            {[
              { title: 'Product', links: [{ label: 'Features', href: '#features' }, { label: 'Templates', href: '#' }, { label: 'API', href: '#' }] },
              { title: 'Legal', links: [{ label: 'Privacy', href: '#' }, { label: 'Terms', href: '#' }] },
              { title: 'Support', links: [{ label: 'Contact', href: '#' }, { label: 'Help', href: '#' }] },
            ].map(col => (
              <div key={col.title} className="space-y-3">
                <h5 className="text-xs font-bold uppercase tracking-widest text-foreground/50">{col.title}</h5>
                <ul className="space-y-2 text-sm text-foreground/35">
                  {col.links.map(l => <li key={l.label}><a className="hover:text-primary transition-colors" href={l.href}>{l.label}</a></li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};
