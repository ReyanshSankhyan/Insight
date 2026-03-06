import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Target, 
  CheckCircle2, 
  Circle, 
  Calendar, 
  Trash2,
  Clock,
  Flag
} from 'lucide-react';
import { 
  collection, 
  setDoc,
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  deleteDoc,
  updateDoc,
  doc,
  getDoc
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

interface Goal {
  id: string;
  userId: string;
  title: string;
  description?: string;
  deadline?: string; // YYYY-MM-DD
  status: 'active' | 'completed';
  createdAt: any;
}

import ConfirmModal from './ui/ConfirmModal';

export default function GoalSetting() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDescription, setNewGoalDescription] = useState('');
  const [newGoalDeadline, setNewGoalDeadline] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(true);
  const [goalToDelete, setGoalToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const fetchSettings = async () => {
        try {
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists()) {
                const data = userDoc.data();
                if (data.settings && typeof data.settings.confirmDelete === 'boolean') {
                    setConfirmDelete(data.settings.confirmDelete);
                }
            }
        } catch (e) {
            console.error("Error fetching settings", e);
        }
    };
    fetchSettings();

    const q = query(
      collection(db, 'goals'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const goalsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Goal[];
      setGoals(goalsData);
      setLoading(false);
      setError(null);
    }, (err) => {
      console.error("Error fetching goals:", err);
      setError(err.message);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleCreateGoal = async () => {
    if (!newGoalTitle.trim() || !user) return;

    try {
      const newDocRef = doc(collection(db, 'goals'));
      await setDoc(newDocRef, {
        id: newDocRef.id,
        userId: user.uid,
        title: newGoalTitle,
        description: newGoalDescription,
        deadline: newGoalDeadline || null,
        status: 'active',
        createdAt: serverTimestamp(),
      });
      setNewGoalTitle('');
      setNewGoalDescription('');
      setNewGoalDeadline('');
      setIsCreating(false);
    } catch (error) {
      console.error("Error creating goal:", error);
    }
  };

  const toggleGoalStatus = async (goal: Goal) => {
    try {
      await updateDoc(doc(db, 'goals', goal.id), {
        status: goal.status === 'active' ? 'completed' : 'active'
      });
    } catch (error) {
      console.error("Error updating goal:", error);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (confirmDelete) {
      setGoalToDelete(id);
      return;
    }
    
    try {
      await deleteDoc(doc(db, 'goals', id));
    } catch (error) {
      console.error("Error deleting goal:", error);
    }
  };

  const confirmDeleteGoal = async () => {
    if (!goalToDelete) return;
    try {
      await deleteDoc(doc(db, 'goals', goalToDelete));
      setGoalToDelete(null);
    } catch (error) {
      console.error("Error deleting goal:", error);
    }
  };

  const calculateDaysLeft = (deadline: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(deadline);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Due today';
    if (diffDays === 1) return 'Due tomorrow';
    return `${diffDays} days left`;
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-display font-bold text-stone-800">Goals</h2>
          <p className="text-stone-500 mt-1">Set your intentions and track your progress.</p>
        </div>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="bg-stone-800 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-stone-700 transition-colors shadow-sm"
        >
          {isCreating ? <Clock size={20} className="rotate-45" /> : <Plus size={20} />}
          {isCreating ? 'Cancel' : 'New Goal'}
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
                <label className="block text-sm font-medium text-stone-700 mb-1">Goal Title</label>
                <input
                  type="text"
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                  placeholder="e.g., Learn to play guitar"
                  className="w-full p-3 rounded-xl bg-stone-50 border border-stone-200 focus:ring-2 focus:ring-stone-800 focus:border-transparent"
                />
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">Target Date (Optional)</label>
                  <input
                    type="date"
                    value={newGoalDeadline}
                    onChange={(e) => setNewGoalDeadline(e.target.value)}
                    className="w-full p-3 rounded-xl bg-stone-50 border border-stone-200 focus:ring-2 focus:ring-stone-800 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Description (Optional)</label>
                <textarea
                  value={newGoalDescription}
                  onChange={(e) => setNewGoalDescription(e.target.value)}
                  placeholder="Why is this goal important to you?"
                  className="w-full p-3 h-24 rounded-xl bg-stone-50 border border-stone-200 focus:ring-2 focus:ring-stone-800 focus:border-transparent resize-none"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={handleCreateGoal}
                  disabled={!newGoalTitle.trim()}
                  className="bg-stone-800 text-white px-6 py-2 rounded-xl font-medium hover:bg-stone-700 disabled:opacity-50 transition-colors"
                >
                  Set Goal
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
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
          <p className="font-medium">Error loading goals</p>
          <p className="text-sm mt-1">{error}</p>
          {error.includes('index') && (
            <p className="text-sm mt-2">
              Please check the console for a link to create the required index.
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {goals.length === 0 ? (
            <div className="col-span-2 text-center py-12 bg-white rounded-2xl border border-dashed border-stone-200">
              <Target className="mx-auto h-12 w-12 text-stone-300 mb-4" />
              <h3 className="text-lg font-medium text-stone-800">No goals set yet</h3>
              <p className="text-stone-500 mt-1">Start by setting a small, achievable goal.</p>
            </div>
          ) : (
            goals.map((goal) => (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`
                  p-6 rounded-2xl border transition-all group relative
                  ${goal.status === 'completed' 
                    ? 'bg-stone-50 border-stone-100 opacity-75' 
                    : 'bg-white border-stone-100 shadow-sm hover:shadow-md'
                  }
                `}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleGoalStatus(goal)}
                      className={`
                        rounded-full p-1 transition-colors
                        ${goal.status === 'completed' 
                          ? 'text-green-500 bg-green-50' 
                          : 'text-stone-300 hover:text-stone-400'
                        }
                      `}
                    >
                      {goal.status === 'completed' ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                    </button>
                    <h3 className={`font-medium text-lg ${goal.status === 'completed' ? 'text-stone-500 line-through' : 'text-stone-800'}`}>
                      {goal.title}
                    </h3>
                  </div>
                  <button 
                    onClick={() => handleDeleteGoal(goal.id)}
                    className="text-stone-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                {goal.description && (
                  <p className={`text-stone-500 mb-4 pl-10 ${goal.status === 'completed' ? 'line-through opacity-70' : ''}`}>
                    {goal.description}
                  </p>
                )}

                <div className="pl-10 flex items-center gap-4 text-sm">
                  {goal.deadline && (
                    <div className={`flex items-center gap-1.5 ${
                      goal.status === 'completed' ? 'text-stone-400' :
                      calculateDaysLeft(goal.deadline) === 'Overdue' ? 'text-red-500 font-medium' : 'text-stone-500'
                    }`}>
                      <Flag size={14} />
                      <span>{calculateDaysLeft(goal.deadline)}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}
      <ConfirmModal
        isOpen={!!goalToDelete}
        onClose={() => setGoalToDelete(null)}
        onConfirm={confirmDeleteGoal}
        title="Delete Goal"
        message="Are you sure you want to delete this goal? This action cannot be undone."
        confirmText="Delete"
        isDestructive
      />
    </div>
  );
}
