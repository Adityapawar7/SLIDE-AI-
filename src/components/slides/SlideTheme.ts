export interface Theme {
  color: string;
  font: string;
  pattern: string;
  accent: string;
  titleColor: string;
  bodyColor: string;
  isDark: boolean;
}

export const themes: Record<string, Theme> = {
  aurora: { 
    color: 'from-[#0d0221] via-[#1a0533] to-[#0a1628]', 
    font: "'Times New Roman', serif", 
    pattern: 'pattern-grain',
    accent: '#7b2ff7',
    titleColor: 'text-white',
    bodyColor: 'text-white/80',
    isDark: true
  },
  royale: { 
    color: 'from-[#08080a] to-[#08080a]', 
    font: "'Times New Roman', serif", 
    pattern: 'none',
    accent: '#d4a843',
    titleColor: 'text-[#e8d9b0]',
    bodyColor: 'text-[#e8d9b0]/90',
    isDark: true
  },
  editorial: { 
    color: 'from-[#f5f0e8] to-[#f5f0e0]', 
    font: "'Times New Roman', serif", 
    pattern: 'pattern-academic',
    accent: '#1a1a1a',
    titleColor: 'text-[#1a1a1a]',
    bodyColor: 'text-[#2d2d2d]',
    isDark: false
  },
  ocean: { 
    color: 'from-[#000810] via-[#001833] to-[#000810]', 
    font: "'Times New Roman', serif", 
    pattern: 'none',
    accent: '#00ffc8',
    titleColor: 'text-[#00ffc8]',
    bodyColor: 'text-white/90',
    isDark: true
  },
  paper: { 
    color: 'from-[#f4ede4] to-[#e8e0d0]', 
    font: "'Times New Roman', serif", 
    pattern: 'none',
    accent: '#3d2b1f',
    titleColor: 'text-[#3d2b1f]',
    bodyColor: 'text-[#4a3728]',
    isDark: false
  },
  holo: { 
    color: 'from-[#030308] to-[#030308]', 
    font: "'Times New Roman', serif", 
    pattern: 'pattern-holographic',
    accent: '#ff0080',
    titleColor: 'text-white',
    bodyColor: 'text-white/90',
    isDark: true
  },
  cinema: { 
    color: 'from-[#050005] to-[#050005]', 
    font: "'Times New Roman', serif", 
    pattern: 'none',
    accent: '#dc143c',
    titleColor: 'text-white',
    bodyColor: 'text-white/80',
    isDark: true
  },
  arctic: { 
    color: 'from-[#f8fafc] to-[#f1f5f9]', 
    font: "'Times New Roman', serif", 
    pattern: 'pattern-grid-blue',
    accent: '#0055cc',
    titleColor: 'text-[#0a1628]',
    bodyColor: 'text-[#1e293b]',
    isDark: false
  },
  dusk: { 
    color: 'from-[#1a0d00] via-[#2d1200] to-[#1a0c20]', 
    font: "'Times New Roman', serif", 
    pattern: 'none',
    accent: '#e8720c',
    titleColor: 'text-white',
    bodyColor: 'text-white/90',
    isDark: true
  }
};
