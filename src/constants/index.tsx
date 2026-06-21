import { Sparkles, Star, FileText, Zap, Layout, Palette, Play, Check, Clock } from 'lucide-react';
import React from 'react';

export interface Template {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: React.ReactNode;
  preview: string;
  font: string;
  pattern: string;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  avatar: string;
  content: string;
  rating: number;
}

export const templates: Template[] = [
  {
    id: 'aurora',
    name: 'Aurora Glass',
    description: 'Deep-space immersive nebula with animated aurora blobs and 16px frosted glass',
    color: 'from-[#0d0221] via-[#1a0533] to-[#0a1628]',
    icon: <Sparkles className="w-5 h-5" />,
    preview: 'bg-gradient-to-br from-[#0d0221] via-[#1a0533] to-[#0a1628]',
    font: 'Syne',
    pattern: 'pattern-grain'
  },
  {
    id: 'royale',
    name: 'Obsidian Royale',
    description: 'Ultra-luxury gold & obsidian. Features floating 24K gold particles and Garamond serif',
    color: 'from-[#08080a] to-[#08080a]',
    icon: <Star className="w-5 h-5" />,
    preview: 'bg-[#08080a] border-t border-[#d4a843]/40',
    font: 'Cormorant Garamond',
    pattern: 'none'
  },
  {
    id: 'editorial',
    name: 'Ivory Editorial',
    description: 'Warm off-white with serif typography and luxury magazine layout',
    color: 'from-[#f5f0e8] to-[#f5f0e8]',
    icon: <FileText className="w-5 h-5" />,
    preview: 'bg-[#f5f0e8] text-[#1a1a1a] border',
    font: 'Playfair Display',
    pattern: 'pattern-academic'
  },
  {
    id: 'ocean',
    name: 'Deep Ocean',
    description: 'Midnight navy with glowing cyan accents and rising bubbles',
    color: 'from-[#000810] via-[#001833] to-[#000810]',
    icon: <Zap className="w-5 h-5" />,
    preview: 'bg-gradient-to-b from-[#000810] via-[#001833] to-[#000810]',
    font: 'Syne',
    pattern: 'none'
  },
  {
    id: 'paper',
    name: 'Warm Paper Stack',
    description: 'Sun-bleached paper tones with stacked layers',
    color: 'from-[#e8e0d0] to-[#e8e0d0]',
    icon: <Layout className="w-5 h-5" />,
    preview: 'bg-[#e8e0d0] shadow-sm',
    font: 'Playfair Display',
    pattern: 'none'
  },
  {
    id: 'holo',
    name: 'Holographic Foil',
    description: 'Pure black with animated prismatic rainbow gradients',
    color: 'from-[#030308] to-[#030308]',
    icon: <Palette className="w-5 h-5" />,
    preview: 'bg-[#030308] border border-white/10',
    font: 'Bebas Neue',
    pattern: 'pattern-holographic'
  },
  {
    id: 'cinema',
    name: 'Crimson Cinema',
    description: 'Deep black with pulsing crimson glow and film grain',
    color: 'from-[#050005] to-[#050005]',
    icon: <Play className="w-5 h-5" />,
    preview: 'bg-[#050005] border-t border-[#dc143c]/40',
    font: 'Cormorant Garamond',
    pattern: 'none'
  },
  {
    id: 'arctic',
    name: 'Arctic Precision',
    description: 'Pure white with electric blue accents and subtle grid lines',
    color: 'from-[#f8fafc] to-[#f8fafc]',
    icon: <Check className="w-5 h-5" />,
    preview: 'bg-[#f8fafc] text-[#0a1628] border',
    font: 'Plus Jakarta Sans',
    pattern: 'pattern-grid-blue'
  },
  {
    id: 'dusk',
    name: 'Copper Dusk',
    description: 'Burnt amber and twilight purple on near-black',
    color: 'from-[#1a0d00] via-[#2d1200] to-[#1a0c20]',
    icon: <Clock className="w-5 h-5" />,
    preview: 'bg-gradient-to-br from-[#1a0d00] via-[#2d1200] to-[#1a0c20]',
    font: 'Outfit',
    pattern: 'none'
  }
];

export const testimonials: Testimonial[] = [
  {
    id: 1,
    name: 'Sarah Chen',
    role: 'Computer Science Student',
    avatar: 'SC',
    content: 'SlideAI saved me hours of work on my final project presentation. The AI-generated content was surprisingly accurate and well-structured!',
    rating: 5
  },
  {
    id: 2,
    name: 'Marcus Johnson',
    role: 'MBA Candidate',
    avatar: 'MJ',
    content: 'I used to spend days on presentations. Now I can create professional slides in under 10 minutes. Game changer for my business school projects.',
    rating: 5
  },
  {
    id: 3,
    name: 'Emily Rodriguez',
    role: 'Psychology Major',
    avatar: 'ER',
    content: 'The templates are beautiful and the AI understands academic context perfectly. My professors have complimented my presentation style.',
    rating: 5
  },
  {
    id: 4,
    name: 'David Kim',
    role: 'Engineering Student',
    avatar: 'DK',
    content: 'Being able to generate data visualizations automatically is incredible. SlideAI makes technical presentations so much easier.',
    rating: 5
  }
];
