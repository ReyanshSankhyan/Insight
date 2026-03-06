import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Check, 
  X, 
  Trash2, 
  Calendar,
  RotateCcw
} from 'lucide-react';
import { 
  collection, 
  addDoc, 
  setDoc,
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  deleteDoc,
  updateDoc,
  doc,
  getDocs,
  getDoc
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

interface Habit {
  id: string;
  userId: string;
  title: string;
  description?: string;
  frequency: 'daily' | 'weekly';
  targetDays?: number[]; // 0-6 for weekly
  createdAt: any;
  archived: boolean;
}

interface HabitLog {
  id: string;
  habitId: string;
  userId: string;
  date: string; // YYYY-MM-DD
  completedAt: any;
  notes?: string;
}

import ConfirmModal from './ui/ConfirmModal';

export default function HabitTracker() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<Record<string, HabitLog>>({}); // Key: habitId-date
  const [isCreating, setIsCreating] = useState(false);
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitFrequency, setNewHabitFrequency] = useState<'daily' | 'weekly'>('daily');
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [confirmDelete, setConfirmDelete] = useState(true);
  const [habitToDelete, setHabitToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const fetchSettings = async () => {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
            const data = userDoc.data();
            if (data.settings && typeof data.settings.confirmDelete === 'boolean') {
                setConfirmDelete(data.settings.confirmDelete);
            }
        }
    };
    fetchSettings();

    // Fetch Habits
    const habitsQuery = query(
      collection(db, 'habits'),
      where('userId', '==', user.uid),
      where('archived', '==', false),
      orderBy('createdAt', 'desc')
    );

    const unsubscribeHabits = onSnapshot(habitsQuery, (snapshot) => {
      const habitsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Habit[];
      setHabits(habitsData);
      setLoading(false);
    });

    return () => unsubscribeHabits();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    // Fetch Logs for the current week (simplified to fetch all recent for now)
    // In a real app, you'd want to limit this range
    const logsQuery = query(
      collection(db, 'habitLogs'),
      where('userId', '==', user.uid)
    );

    const unsubscribeLogs = onSnapshot(logsQuery, (snapshot) => {
      const logsData: Record<string, HabitLog> = {};
      snapshot.docs.forEach(doc => {
        const data = doc.data() as HabitLog;
        logsData[`${data.habitId}-${data.date}`] = { ...data, id: doc.id };
      });
      setLogs(logsData);
    });

    return () => unsubscribeLogs();
  }, [user]);

  const handleCreateHabit = async () => {
    if (!newHabitTitle.trim() || !user) return;

    try {
      const newDocRef = doc(collection(db, 'habits'));
      await setDoc(newDocRef, {
        id: newDocRef.id,
        userId: user.uid,
        title: newHabitTitle,
        frequency: newHabitFrequency,
        createdAt: serverTimestamp(),
        archived: false
      });
      setNewHabitTitle('');
      setIsCreating(false);
    } catch (error) {
      console.error("Error creating habit:", error);
    }
  };

  const toggleHabitCompletion = async (habitId: string, dateStr: string) => {
    if (!user) return;
    const logKey = `${habitId}-${dateStr}`;
    const existingLog = logs[logKey];

    try {
      if (existingLog) {
        // Delete log (uncheck)
        await deleteDoc(doc(db, 'habitLogs', existingLog.id));
      } else {
        // Create log (check)
        const newDocRef = doc(collection(db, 'habitLogs'));
        await setDoc(newDocRef, {
          id: newDocRef.id,
          habitId,
          userId: user.uid,
          date: dateStr,
          completedAt: serverTimestamp()
        });

        // Check for milestones
        checkMilestone(habitId);
      }
    } catch (error) {
      console.error("Error toggling habit:", error);
    }
  };

  const checkMilestone = async (habitId: string) => {
    if (!user) return;

    // Fetch user settings
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    const userData = userDoc.data();
    if (userData?.settings && userData.settings.shareMilestones === false) return;

    // Fetch all logs for this habit
    const q = query(
      collection(db, 'habitLogs'),
      where('userId', '==', user.uid),
      where('habitId', '==', habitId),
      orderBy('date', 'desc')
    );
    const snapshot = await getDocs(q);
    const dates = snapshot.docs.map(doc => doc.data().date);
    
    // Add today if not yet in snapshot
    const todayStr = new Date().toISOString().split('T')[0];
    if (!dates.includes(todayStr)) dates.unshift(todayStr);

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Sort dates descending
    dates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    let currentDate = new Date(dates[0]);
    // Check if the most recent log is today or yesterday
    const diffTime = Math.abs(today.getTime() - currentDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    
    if (diffDays <= 1) {
        streak = 1;
        for (let i = 0; i < dates.length - 1; i++) {
            const d1 = new Date(dates[i]);
            const d2 = new Date(dates[i+1]);
            const diff = (d1.getTime() - d2.getTime()) / (1000 * 60 * 60 * 24);
            if (diff === 1) {
                streak++;
            } else {
                break;
            }
        }
    }

    const milestones = [7, 15, 30, 100];
    if (milestones.includes(streak)) {
        const habitTitle = habits.find(h => h.id === habitId)?.title || 'Unknown Habit';

        await addDoc(collection(db, 'posts'), {
            userId: user.uid,
            userDisplayName: user.displayName || 'Anonymous',
            userPhotoURL: user.photoURL || null,
            type: 'milestone',
            habitId,
            habitTitle,
            streak,
            createdAt: serverTimestamp()
        });
    }
  };

  const handleDeleteHabit = async (habitId: string) => {
    if (confirmDelete) {
      setHabitToDelete(habitId);
      return;
    }
    
    try {
      await deleteDoc(doc(db, 'habits', habitId));
    } catch (error) {
      console.error("Error deleting habit:", error);
    }
  };

  const confirmDeleteHabit = async () => {
    if (!habitToDelete) return;
    try {
      await deleteDoc(doc(db, 'habits', habitToDelete));
      setHabitToDelete(null);
    } catch (error) {
      console.error("Error deleting habit:", error);
    }
  };

  const getDatesForView = () => {
    const dates = [];
    // Show last 5 days including today
    for (let i = 4; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d);
    }
    return dates;
  };

  const viewDates = getDatesForView();

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-display font-bold text-stone-800">Habit Tracker</h2>
          <p className="text-stone-500 mt-1">Build consistency with small, daily actions.</p>
        </div>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="bg-stone-800 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-stone-700 transition-colors shadow-sm"
        >
          {isCreating ? <X size={20} /> : <Plus size={20} />}
          {isCreating ? 'Cancel' : 'New Habit'}
        </button>
      </header>

      <AnimatePresence>
        {isCreating && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 overflow-hidden"
          >
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Habit Title</label>
                <input
                  type="text"
                  value={newHabitTitle}
                  onChange={(e) => setNewHabitTitle(e.target.value)}
                  placeholder="e.g., Read 10 pages"
                  className="w-full p-3 rounded-xl bg-stone-50 border border-stone-200 focus:ring-2 focus:ring-stone-800 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Frequency</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setNewHabitFrequency('daily')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      newHabitFrequency === 'daily' 
                        ? 'bg-stone-800 text-white' 
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    Daily
                  </button>
                  <button
                    onClick={() => setNewHabitFrequency('weekly')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      newHabitFrequency === 'weekly' 
                        ? 'bg-stone-800 text-white' 
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    Weekly
                  </button>
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  onClick={handleCreateHabit}
                  disabled={!newHabitTitle.trim()}
                  className="bg-stone-800 text-white px-6 py-2 rounded-xl font-medium hover:bg-stone-700 disabled:opacity-50 transition-colors"
                >
                  Create Habit
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-800"></div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-stone-100 overflow-hidden">
          {/* Header Row */}
          <div className="grid grid-cols-[1fr_repeat(5,minmax(3rem,auto))] gap-4 p-6 border-b border-stone-100 bg-stone-50/50">
            <div className="font-medium text-stone-500 text-sm uppercase tracking-wider">Habit</div>
            {viewDates.map((date) => (
              <div key={date.toISOString()} className="text-center">
                <div className="text-xs text-stone-400 uppercase">{date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                <div className={`text-sm font-medium ${
                  date.toDateString() === new Date().toDateString() ? 'text-stone-900 bg-amber-100 rounded-full w-6 h-6 flex items-center justify-center mx-auto mt-1' : 'text-stone-600 mt-1'
                }`}>
                  {date.getDate()}
                </div>
              </div>
            ))}
          </div>

          {/* Habit Rows */}
          <div className="divide-y divide-stone-100">
            {habits.length === 0 ? (
              <div className="p-12 text-center text-stone-500">
                No habits yet. Create one to get started!
              </div>
            ) : (
              habits.map((habit) => (
                <div key={habit.id} className="grid grid-cols-[1fr_repeat(5,minmax(3rem,auto))] gap-4 p-6 items-center hover:bg-stone-50/30 transition-colors group">
                  <div className="flex items-center justify-between pr-4">
                    <span className="font-medium text-stone-800">{habit.title}</span>
                    <button 
                      onClick={() => handleDeleteHabit(habit.id)}
                      className="text-stone-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                      title="Delete Habit"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  {viewDates.map((date) => {
                    const dateStr = date.toISOString().split('T')[0];
                    const isCompleted = !!logs[`${habit.id}-${dateStr}`];
                    return (
                      <div key={dateStr} className="flex justify-center">
                        <button
                          onClick={() => toggleHabitCompletion(habit.id, dateStr)}
                          className={`
                            w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200
                            ${isCompleted 
                              ? 'bg-green-500 text-white shadow-sm scale-100' 
                              : 'bg-stone-100 text-stone-300 hover:bg-stone-200 scale-90 hover:scale-100'
                            }
                          `}
                        >
                          {isCompleted && <Check size={16} strokeWidth={3} />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}
      <ConfirmModal
        isOpen={!!habitToDelete}
        onClose={() => setHabitToDelete(null)}
        onConfirm={confirmDeleteHabit}
        title="Delete Habit"
        message="Are you sure you want to delete this habit? This action cannot be undone."
        confirmText="Delete"
        isDestructive
      />
    </div>
  );
}
