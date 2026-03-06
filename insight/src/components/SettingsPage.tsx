import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Settings, 
  Check, 
  X, 
  Trash2, 
  LogOut,
  Bell,
  Shield
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

interface UserSettings {
  confirmDelete: boolean;
  theme: 'light' | 'dark';
  notifications: boolean;
}

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [settings, setSettings] = useState<UserSettings>({
    confirmDelete: true,
    theme: 'light',
    notifications: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          // Merge with defaults
          setSettings(prev => ({ ...prev, ...data.settings }));
        } else {
          // Create user doc if it doesn't exist (though it should ideally be created on signup)
          // For now, just use defaults
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching settings:", error);
        setLoading(false);
      }
    };

    fetchSettings();
  }, [user]);

  const handleSettingChange = async (key: keyof UserSettings, value: any) => {
    if (!user) return;
    
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    setSaving(true);

    try {
      const userRef = doc(db, 'users', user.uid);
      // Use setDoc with merge to update or create
      await setDoc(userRef, { settings: newSettings }, { merge: true });
      setTimeout(() => setSaving(false), 500);
    } catch (error) {
      console.error("Error saving settings:", error);
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to sign out', error);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <header>
        <h2 className="text-3xl font-display font-bold text-stone-800">Settings</h2>
        <p className="text-stone-500 mt-1">Customize your experience.</p>
      </header>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-800"></div>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden"
        >
          {/* General Settings */}
          <div className="p-6 border-b border-stone-100">
            <h3 className="text-lg font-medium text-stone-800 mb-4 flex items-center gap-2">
              <Settings size={20} className="text-stone-400" />
              General
            </h3>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-stone-700">Confirm Deletion</p>
                  <p className="text-sm text-stone-500">Ask for confirmation before deleting entries.</p>
                </div>
                <button
                  onClick={() => handleSettingChange('confirmDelete', !settings.confirmDelete)}
                  className={`
                    relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-stone-400 focus:ring-offset-2
                    ${settings.confirmDelete ? 'bg-stone-800' : 'bg-stone-200'}
                  `}
                >
                  <span
                    className={`
                      inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                      ${settings.confirmDelete ? 'translate-x-6' : 'translate-x-1'}
                    `}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Account */}
          <div className="p-6 bg-stone-50/50">
            <h3 className="text-lg font-medium text-stone-800 mb-6 flex items-center gap-2">
              <Shield size={20} className="text-stone-400" />
              Account
            </h3>
            
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-stone-700">Email Address</p>
                  <p className="text-sm text-stone-500 mt-0.5">{user?.email}</p>
                </div>
                <div className="px-3 py-1.5 bg-stone-200/50 text-stone-600 text-xs font-medium rounded-full uppercase tracking-wide">
                  {user?.tier || 'Beta User'}
                </div>
              </div>

              <div className="pt-6 border-t border-stone-200/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-stone-700">Subscription Plan</p>
                    <p className="text-sm text-stone-500 mt-0.5">You are currently on the Beta plan.</p>
                  </div>
                  <button 
                    disabled
                    className="text-stone-400 text-sm font-medium px-4 py-2 bg-stone-100 border border-stone-200 rounded-lg cursor-not-allowed"
                  >
                    Manage Subscription
                  </button>
                </div>
              </div>

              <div className="pt-6 border-t border-stone-200/50 flex justify-end">
                <button 
                  onClick={handleSignOut}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 text-sm font-medium flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all duration-200"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </div>
            </div>
          </div>

          {/* Save Indicator */}
          <div className="h-1 bg-stone-100">
            {saving && (
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                className="h-full bg-green-500"
              />
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
