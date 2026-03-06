import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Smile, 
  Meh, 
  Frown, 
  CloudRain, 
  Zap, 
  Coffee,
  Calendar,
  Trash2,
  ChevronRight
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
  doc,
  getDoc,
  updateDoc
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

interface JournalEntry {
  id: string;
  userId: string;
  content: string;
  mood: 'happy' | 'neutral' | 'sad' | 'anxious' | 'excited' | 'tired';
  createdAt: any; // Firestore Timestamp
}

const moodIcons = {
  happy: { icon: Smile, color: 'text-yellow-500', bg: 'bg-yellow-50' },
  neutral: { icon: Meh, color: 'text-gray-500', bg: 'bg-gray-50' },
  sad: { icon: Frown, color: 'text-blue-500', bg: 'bg-blue-50' },
  anxious: { icon: CloudRain, color: 'text-purple-500', bg: 'bg-purple-50' },
  excited: { icon: Zap, color: 'text-orange-500', bg: 'bg-orange-50' },
  tired: { icon: Coffee, color: 'text-stone-500', bg: 'bg-stone-50' },
};

export default function ReflectiveJournaling() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isWriting, setIsWriting] = useState(false);
  const [newEntryContent, setNewEntryContent] = useState('');
  const [selectedMood, setSelectedMood] = useState<keyof typeof moodIcons>('neutral');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'journals'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const journalData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as JournalEntry[];
      setEntries(journalData);
      setLoading(false);
    }, (err) => {
      console.error("Error fetching journals:", err);
      setError("Failed to load journal entries.");
      setLoading(false);
    });

    // Fetch user settings
    const fetchSettings = async () => {
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists() && userDoc.data().settings) {
          setConfirmDelete(userDoc.data().settings.confirmDelete ?? true);
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
      }
    };
    fetchSettings();

    return () => unsubscribe();
  }, [user]);

  const handleSaveEntry = async () => {
    if (!newEntryContent.trim() || !user) return;

    try {
      const newDocRef = doc(collection(db, 'journals'));
      await setDoc(newDocRef, {
        id: newDocRef.id,
        userId: user.uid,
        content: newEntryContent,
        mood: selectedMood,
        createdAt: serverTimestamp(),
      });
      setNewEntryContent('');
      setIsWriting(false);
      setSelectedMood('neutral');
    } catch (err) {
      console.error("Error saving journal:", err);
      setError("Failed to save journal entry.");
    }
  };

  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const handleDeleteClick = (id: string) => {
    if (confirmDelete) {
      setShowDeleteConfirm(id);
    } else {
      handleDeleteEntry(id);
    }
  };

  const handleDeleteEntry = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'journals', id));
      setShowDeleteConfirm(null);
      
      if (dontShowAgain && user) {
        await setDoc(doc(db, 'users', user.uid), {
          settings: { confirmDelete: false }
        }, { merge: true });
        setConfirmDelete(false);
      }
    } catch (err) {
      console.error("Error deleting journal:", err);
      setError("Failed to delete journal entry.");
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    return new Date(timestamp.seconds * 1000).toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-8">
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowDeleteConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl border border-stone-100"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-stone-800 mb-2">Delete Entry?</h3>
              <p className="text-stone-600 mb-6">Are you sure you want to delete this journal entry? This action cannot be undone.</p>
              
              <div className="flex items-center gap-2 mb-6">
                <input 
                  type="checkbox" 
                  id="dontShowAgain"
                  checked={dontShowAgain}
                  onChange={(e) => setDontShowAgain(e.target.checked)}
                  className="rounded border-stone-300 text-stone-800 focus:ring-stone-800"
                />
                <label htmlFor="dontShowAgain" className="text-sm text-stone-600 cursor-pointer select-none">
                  Don't show this again
                </label>
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="px-4 py-2 text-stone-600 hover:bg-stone-50 rounded-xl transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteEntry(showDeleteConfirm)}
                  className="px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl transition-colors font-medium"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-display font-bold text-stone-800">Reflective Journal</h2>
          <p className="text-stone-500 mt-1">Capture your thoughts and track your emotional journey.</p>
        </div>
        <button
          onClick={() => setIsWriting(!isWriting)}
          className="bg-stone-800 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-stone-700 transition-colors shadow-sm"
        >
          {isWriting ? <XIcon /> : <Plus size={20} />}
          {isWriting ? 'Cancel' : 'New Entry'}
        </button>
      </header>

      <AnimatePresence>
        {isWriting && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100"
          >
            <div className="mb-4">
              <label className="block text-sm font-medium text-stone-700 mb-2">How are you feeling?</label>
              <div className="flex gap-2 flex-wrap">
                {(Object.keys(moodIcons) as Array<keyof typeof moodIcons>).map((mood) => {
                  const Icon = moodIcons[mood].icon;
                  const isSelected = selectedMood === mood;
                  return (
                    <button
                      key={mood}
                      onClick={() => setSelectedMood(mood)}
                      className={`
                        flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all
                        ${isSelected 
                          ? `${moodIcons[mood].bg} ${moodIcons[mood].color} ring-2 ring-offset-1 ring-${moodIcons[mood].color.split('-')[1]}-200` 
                          : 'bg-stone-50 text-stone-500 hover:bg-stone-100'
                        }
                      `}
                    >
                      <Icon size={16} />
                      {mood.charAt(0).toUpperCase() + mood.slice(1)}
                    </button>
                  );
                })}
              </div>
            </div>

            <textarea
              value={newEntryContent}
              onChange={(e) => setNewEntryContent(e.target.value)}
              placeholder="Write your thoughts here..."
              className="w-full h-40 p-4 rounded-xl bg-stone-50 border border-stone-200 focus:ring-2 focus:ring-stone-800 focus:border-transparent resize-none font-sans text-stone-800 placeholder-stone-400"
            />

            <div className="mt-4 flex justify-end">
              <button
                onClick={handleSaveEntry}
                disabled={!newEntryContent.trim()}
                className="bg-stone-800 text-white px-6 py-2 rounded-xl font-medium hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Save Entry
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 flex items-center gap-2">
          <CloudRain size={20} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-800"></div>
        </div>
      ) : (
        <div className="grid gap-6">
          {entries.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-stone-200">
              <BookOpenIcon className="mx-auto h-12 w-12 text-stone-300 mb-4" />
              <h3 className="text-lg font-medium text-stone-800">No entries yet</h3>
              <p className="text-stone-500 mt-1">Start writing your first journal entry today.</p>
            </div>
          ) : (
            entries.map((entry) => {
              const MoodIcon = moodIcons[entry.mood]?.icon || Smile;
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 hover:shadow-md transition-shadow group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${moodIcons[entry.mood]?.bg || 'bg-stone-100'}`}>
                        <MoodIcon size={20} className={moodIcons[entry.mood]?.color || 'text-stone-500'} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-stone-500 flex items-center gap-1">
                          <Calendar size={14} />
                          {formatDate(entry.createdAt)}
                        </p>
                        <p className="text-xs text-stone-400 capitalize">{entry.mood}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteClick(entry.id)}
                      className="text-stone-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2"
                      title="Delete entry"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <p className="text-stone-800 whitespace-pre-wrap leading-relaxed font-serif text-lg">
                    {entry.content}
                  </p>
                </motion.div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

function XIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  );
}

function BookOpenIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
    </svg>
  );
}
