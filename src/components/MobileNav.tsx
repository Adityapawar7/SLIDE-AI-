import React from 'react';

interface MobileNavProps {
  currentView?: string;
  setCurrentView?: (view: any) => void;
  setIsSidebarOpen?: (open: boolean) => void;
  hasSlides?: boolean;
  onOpenSavedDecks?: () => void;
  savedDecksCount?: number;
}

export const MobileNav: React.FC<MobileNavProps> = () => {
  // Bottom navigation bar intentionally removed for clean Daylight Dimensional Minimalism layout
  return null;
};
