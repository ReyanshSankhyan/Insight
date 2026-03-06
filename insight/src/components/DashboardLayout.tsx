import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  CheckSquare, 
  BarChart2, 
  Target, 
  Users, 
  Settings, 
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import BetaNoticeModal from './ui/BetaNoticeModal';

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeFeature: string;
  onFeatureChange: (feature: string) => void;
}

export default function DashboardLayout({ children, activeFeature, onFeatureChange }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'journal', label: 'Reflective Journaling', icon: BookOpen },
    { id: 'habits', label: 'Habit Tracker', icon: CheckSquare },
    { id: 'analytics', label: 'Mood Analytics', icon: BarChart2 },
    { id: 'goals', label: 'Goal Setting', icon: Target },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSignOut = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to sign out', error);
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 flex">
      {/* Mobile Menu Button */}
      <button 
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-md shadow-md"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <AnimatePresence>
        {(isMobileMenuOpen || window.innerWidth >= 1024) && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className={`
              fixed lg:static inset-y-0 left-0 z-40
              w-64 bg-white border-r border-stone-200 shadow-sm
              flex flex-col
              ${isMobileMenuOpen ? 'block' : 'hidden lg:flex'}
            `}
          >
            <div className="p-6 border-b border-stone-100">
              <h1 className="font-display text-2xl font-semibold text-stone-800">Insight</h1>
              <p className="text-xs text-stone-500 mt-1">Welcome, {user?.displayName || 'User'}</p>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeFeature === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onFeatureChange(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`
                      w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors
                      ${isActive 
                        ? 'bg-stone-800 text-white shadow-md' 
                        : 'text-stone-600 hover:bg-stone-100'
                      }
                    `}
                  >
                    <Icon size={18} />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-stone-100">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut size={18} />
                Sign Out
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen w-full">
        <div className="max-w-5xl mx-auto p-6 lg:p-10 pt-20 lg:pt-10">
          {children}
        </div>
      </main>

      <BetaNoticeModal />
    </div>
  );
}
