import { Plus, LayoutDashboard, CreditCard, User } from 'lucide-react';

interface MobileNavProps {
  view: string;
  setView: (v: 'landing' | 'editor' | 'dashboard' | 'profile' | 'pricing') => void;
}

export const MobileNav = ({ view, setView }: MobileNavProps) => (
  <div className="mobile-nav-bar bg-[#F6F3EE] border-t border-[#E4DFD5]">
    <button
      onClick={() => setView('landing')}
      className={`mobile-nav-item ${view === 'landing' ? 'active' : ''}`}
    >
      <Plus className="w-5 h-5" />
      <span>Create</span>
    </button>
    <button
      onClick={() => setView('dashboard')}
      className={`mobile-nav-item ${view === 'dashboard' ? 'active' : ''}`}
    >
      <LayoutDashboard className="w-5 h-5" />
      <span>Decks</span>
    </button>
    <button
      onClick={() => setView('pricing')}
      className={`mobile-nav-item ${view === 'pricing' ? 'active' : ''}`}
    >
      <CreditCard className="w-5 h-5" />
      <span>Pricing</span>
    </button>
    <button
      onClick={() => setView('profile')}
      className={`mobile-nav-item ${view === 'profile' ? 'active' : ''}`}
    >
      <User className="w-5 h-5" />
      <span>Profile</span>
    </button>
  </div>
);
