/* eslint-disable @typescript-eslint/no-unused-vars */
import { motion } from 'framer-motion';
import { themes } from './SlideTheme';

interface BackgroundDecorProps {
  selectedTemplate: string;
  slideId: string | number;
}

export function BackgroundDecor({ selectedTemplate, slideId }: BackgroundDecorProps) {
  const theme = themes[selectedTemplate] || themes.aurora;
  const gradientClass = theme.color;

  const renderThemeElements = () => {
    switch (selectedTemplate) {
      case 'aurora':
        return (
          <div className="absolute inset-0">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/20 blur-[120px] rounded-full animate-pulse" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/10 blur-[100px] rounded-full" />
          </div>
        );
      case 'royale':
        return (
          <div className="absolute inset-0">
            {[...Array(15)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ 
                  y: [0, -100],
                  opacity: [0, 1, 0],
                }}
                transition={{ 
                  duration: 4 + Math.random() * 4,
                  repeat: Infinity,
                  delay: Math.random() * 5,
                  ease: "linear"
                }}
                style={{ left: `${Math.random() * 100}%`, bottom: '-10%' }}
                className="absolute w-1 h-1 rounded-full bg-[#d4a843] shadow-[0_0_8px_rgba(212,168,67,0.8)]"
              />
            ))}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#d4a843]/40 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#d4a843]/40 to-transparent" />
          </div>
        );
      case 'holo':
        return (
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 pattern-holographic opacity-[0.12]" />
            <motion.div 
              animate={{ 
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                opacity: [0.1, 0.25, 0.1]
              }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(135deg,rgba(255,0,128,.4) 0%,rgba(138,43,226,.4) 25%,rgba(0,191,255,.4) 50%,rgba(127,255,0,.4) 75%,rgba(255,0,128,.4) 100%)',
                backgroundSize: '400% 400%',
                filter: 'blur(40px)'
              }}
            />
            <motion.div
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              className="absolute inset-y-0 w-32 bg-white/10 skew-x-12 blur-xl"
            />
            <div className="absolute inset-0 bg-[#030308]/20 backdrop-blur-[1px]" />
          </div>
        );
      case 'cinema':
        return (
          <div className="absolute inset-0 overflow-hidden">
            <motion.div
              animate={{ opacity: [0.4, 0.7, 0.4], scale: [0.95, 1.05, 0.95] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[140px] bg-[#dc143c]/20"
            />
            <div className="absolute inset-0 opacity-[0.1] pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 512 512\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'grain\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23grain)\'/%3E%3C/svg%3E")' }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black opacity-80" />
            <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black opacity-60" />
          </div>
        );
      case 'arctic':
        return (
          <div className="absolute inset-0 overflow-hidden bg-white">
             <div className="absolute inset-0 pattern-grid-blue opacity-100" />
             <motion.div 
               animate={{ y: ['0%', '100%', '0%'] }}
               transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
               className="absolute inset-x-0 h-px bg-[#0055cc]/20 z-10"
             />
             <div className="absolute inset-0 border-[20px] border-[#0055cc]/5 pointer-events-none" />
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-[#0055cc]/10 rounded-full">
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-4 bg-[#0055cc]/20" />
               <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-4 bg-[#0055cc]/20" />
               <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-px bg-[#0055cc]/20" />
               <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-px bg-[#0055cc]/20" />
             </div>
          </div>
        );
      case 'dusk':
        return (
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 bg-[#1a0d00]" />
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ 
                  opacity: [0.2, 0.8, 0.2],
                  scale: [1, 1.2, 1]
                }}
                transition={{ 
                  duration: 2 + Math.random() * 3, 
                  repeat: Infinity, 
                  delay: Math.random() * 5 
                }}
                className="absolute w-0.5 h-0.5 bg-amber-200 rounded-full"
                style={{ 
                  left: `${Math.random() * 100}%`, 
                  top: `${Math.random() * 100}%`,
                  boxShadow: '0 0 4px #e8720c'
                }}
              />
            ))}
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ 
                  transform: ['scale(1) translate(0,0)', 'scale(1.1) translate(-30px,20px)', 'scale(1) translate(0,0)'],
                  opacity: [0.15, 0.3, 0.15]
                }}
                transition={{ 
                  duration: 12 + i * 4, 
                  repeat: Infinity, 
                  ease: "easeInOut" 
                }}
                className="absolute rounded-full blur-[120px]"
                style={{
                  width: 500 + i * 150,
                  height: 500 + i * 150,
                  left: `${10 + i * 25}%`,
                  top: `${20 + i * 20}%`,
                  background: i === 0 ? 'rgba(232,114,12,0.7)' : i === 1 ? 'rgba(150,30,120,0.5)' : 'rgba(232,114,12,0.5)'
                }}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-br from-[#1a0d00]/40 via-transparent to-[#1a0c20]/90" />
          </div>
        );
      case 'ocean':
        return (
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 bg-[#000810]" />
            {/* Light rays */}
            <div className="absolute inset-0 opacity-20">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ 
                    opacity: [0.3, 0.6, 0.3],
                    rotate: [-20 + i * 5, -15 + i * 5, -20 + i * 5]
                  }}
                  transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: i * 0.5 }}
                  className="absolute top-[-50%] left-[20%] w-32 h-[200%] bg-gradient-to-b from-cyan-400/30 to-transparent blur-3xl origin-top"
                  style={{ transform: `rotate(${-20 + i * 5}deg)` }}
                />
              ))}
            </div>
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ bottom: -20, opacity: 0 }}
                animate={{ 
                  bottom: ['-5%', '115%'],
                  opacity: [0, 0.9, 0.9, 0],
                  x: [0, Math.sin(i) * 40, 0],
                  scale: [0.5, 1.2, 0.8]
                }}
                transition={{ 
                  duration: 7 + Math.random() * 7,
                  repeat: Infinity,
                  delay: i * 0.6,
                  ease: "easeInOut"
                }}
                style={{ left: `${(i * 6) % 100}%` }}
                className="absolute w-2 h-2 rounded-full bg-cyan-400/40 blur-[1px] border border-white/20"
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-[#001833]/80 via-transparent to-transparent" />
          </div>
        );
      case 'paper':
        return (
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-4 left-4 right-4 bottom-4 bg-[#ddd6c4] rotate-[1.5deg] rounded-sm transform origin-center shadow-2xl -z-20 border border-black/10" />
            <div className="absolute top-6 left-6 right-6 bottom-6 bg-[#cfc7b5] rotate-[-1.5deg] rounded-sm transform origin-center shadow-2xl -z-30 border border-black/10" />
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/paper-fibers.png")' }} />
            {/* Coffee stain */}
            <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-[#3d2b1f]/10 rounded-full blur-3xl" />
            <div className="absolute top-10 left-10 w-20 h-20 border-2 border-[#3d2b1f]/5 rounded-full" />
          </div>
        );
      case 'editorial':
        return (
          <div className="absolute inset-0 bg-[#f5f0e8]">
            <div className="absolute top-0 bottom-0 left-20 w-[2px] bg-[#1a1a1a]/10" />
            <div className="absolute top-0 bottom-0 left-[21px] w-px bg-[#1a1a1a]/5" />
            <div className="absolute top-24 left-0 right-0 h-px bg-[#1a1a1a]/10" />
            <div className="absolute top-[97px] left-0 right-0 h-[2px] bg-[#1a1a1a]/5" />
            <div className="absolute bottom-16 left-12 transform -rotate-90 origin-left text-[11px] font-serif tracking-[0.3em] font-bold text-[#1a1a1a] opacity-40 uppercase">
              SLIDE AI // EDITORIAL // VOL. 24
            </div>
            <div className="absolute top-8 right-12 text-[10px] font-mono tracking-tighter opacity-30 text-[#1a1a1a]">
              PAGE_REF: {String(slideId).substring(0, 8)}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden rounded-lg z-0 ${theme.isDark ? 'bg-black' : 'bg-white'}`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${gradientClass}`} />
      <div className={`absolute inset-0 ${theme.pattern === 'none' ? '' : theme.pattern} opacity-[0.1]` } />
      {renderThemeElements()}
    </div>
  );
}
