import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  Trophy, 
  Flame, 
  Plus, 
  Send,
  User,
  Share2,
  X
} from 'lucide-react';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  where,
  getDocs,
  setDoc,
  doc
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

interface Post {
  id: string;
  userId: string;
  userDisplayName?: string;
  userPhotoURL?: string;
  type: 'text' | 'challenge' | 'milestone';
  content?: string;
  habitId?: string;
  habitTitle?: string;
  streak?: number;
  createdAt: any;
}

interface Habit {
  id: string;
  title: string;
}

export default function CommunityFeed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [postType, setPostType] = useState<'text' | 'challenge'>('text');
  const [userHabits, setUserHabits] = useState<Habit[]>([]);
  const [selectedHabitId, setSelectedHabitId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'posts'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Post[];
      setPosts(postsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user && isCreating && postType === 'challenge') {
      const fetchHabits = async () => {
        const q = query(
          collection(db, 'habits'),
          where('userId', '==', user.uid),
          where('archived', '==', false)
        );
        const snapshot = await getDocs(q);
        const habits = snapshot.docs.map(doc => ({
          id: doc.id,
          title: doc.data().title
        }));
        setUserHabits(habits);
      };
      fetchHabits();
    }
  }, [user, isCreating, postType]);

  const handleCreatePost = async () => {
    if (!user) return;
    if (postType === 'text' && !newPostContent.trim()) return;
    if (postType === 'challenge' && !selectedHabitId) return;

    try {
      const newPostRef = doc(collection(db, 'posts'));
      const postData: any = {
        id: newPostRef.id,
        userId: user.uid,
        userDisplayName: user.displayName || 'Anonymous',
        type: postType,
        createdAt: serverTimestamp()
      };

      if (user.photoURL) {
        postData.userPhotoURL = user.photoURL;
      }

      if (postType === 'text') {
        postData.content = newPostContent;
      } else if (postType === 'challenge') {
        const habit = userHabits.find(h => h.id === selectedHabitId);
        if (habit) {
          postData.habitId = habit.id;
          postData.habitTitle = habit.title;
          
          // Calculate streak for the challenge
          const q = query(
            collection(db, 'habitLogs'),
            where('userId', '==', user.uid),
            where('habitId', '==', habit.id),
            orderBy('date', 'desc')
          );
          const snapshot = await getDocs(q);
          const dates = snapshot.docs.map(doc => doc.data().date);
          
          let streak = 0;
          if (dates.length > 0) {
              // Sort dates descending
              dates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

              const today = new Date();
              today.setHours(0, 0, 0, 0);
              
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
          }
          postData.streak = streak;
        }
      }

      await setDoc(newPostRef, postData);
      setNewPostContent('');
      setSelectedHabitId('');
      setIsCreating(false);
    } catch (error) {
      console.error("Error creating post:", error);
    }
  };

  const handleAddHabit = async (habitTitle: string) => {
    if (!user) return;
    if (!confirm(`Do you want to add "${habitTitle}" to your habits?`)) return;

    try {
      const newDocRef = doc(collection(db, 'habits'));
      await setDoc(newDocRef, {
        id: newDocRef.id,
        userId: user.uid,
        title: habitTitle,
        frequency: 'daily',
        createdAt: serverTimestamp(),
        archived: false
      });
      alert("Habit added successfully!");
    } catch (error) {
      console.error("Error adding habit:", error);
    }
  };

  const getMilestoneStyle = (streak: number) => {
    if (streak >= 100) return "bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 border-amber-300";
    if (streak >= 30) return "bg-gradient-to-r from-purple-100 to-pink-100 border-purple-200";
    if (streak >= 15) return "bg-gradient-to-r from-blue-100 to-cyan-100 border-blue-200";
    return "bg-gradient-to-r from-green-100 to-emerald-100 border-green-200";
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-display font-bold text-stone-800">Community</h2>
          <p className="text-stone-500 mt-1">Share your journey and get inspired.</p>
        </div>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="bg-stone-800 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-stone-700 transition-colors shadow-sm"
        >
          {isCreating ? <X size={20} /> : <Plus size={20} />}
          {isCreating ? 'Cancel' : 'New Post'}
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
            <div className="flex gap-4 mb-4">
              <button
                onClick={() => setPostType('text')}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  postType === 'text' ? 'bg-stone-100 text-stone-900' : 'text-stone-500 hover:bg-stone-50'
                }`}
              >
                Text Post
              </button>
              <button
                onClick={() => setPostType('challenge')}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  postType === 'challenge' ? 'bg-stone-100 text-stone-900' : 'text-stone-500 hover:bg-stone-50'
                }`}
              >
                Share Habit Challenge
              </button>
            </div>

            {postType === 'text' ? (
              <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="Share your progress or thoughts..."
                className="w-full p-3 h-32 rounded-xl bg-stone-50 border border-stone-200 focus:ring-2 focus:ring-stone-800 focus:border-transparent resize-none mb-4"
              />
            ) : (
              <div className="mb-4">
                <label className="block text-sm font-medium text-stone-700 mb-2">Select a habit to share:</label>
                <select
                  value={selectedHabitId}
                  onChange={(e) => setSelectedHabitId(e.target.value)}
                  className="w-full p-3 rounded-xl bg-stone-50 border border-stone-200 focus:ring-2 focus:ring-stone-800 focus:border-transparent"
                >
                  <option value="">Select a habit...</option>
                  {userHabits.map(habit => (
                    <option key={habit.id} value={habit.id}>{habit.title}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex justify-end">
              <button
                onClick={handleCreatePost}
                className="bg-stone-800 text-white px-6 py-2 rounded-xl font-medium hover:bg-stone-700 transition-colors flex items-center gap-2"
              >
                <Send size={18} />
                Post
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-6">
        {posts.map((post) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`
              p-6 rounded-2xl border shadow-sm relative overflow-hidden
              ${post.type === 'milestone' ? getMilestoneStyle(post.streak || 0) : 'bg-white border-stone-100'}
            `}
          >
            <div className="flex items-center gap-3 mb-4">
              {post.userPhotoURL ? (
                <img src={post.userPhotoURL} alt={post.userDisplayName} className="w-10 h-10 rounded-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-stone-200 flex items-center justify-center">
                  <User size={20} className="text-stone-500" />
                </div>
              )}
              <div>
                <h3 className="font-medium text-stone-900">{post.userDisplayName}</h3>
                <p className="text-xs text-stone-500">
                  {post.createdAt?.toDate ? post.createdAt.toDate().toLocaleDateString() : 'Just now'}
                </p>
              </div>
            </div>

            {post.type === 'text' && (
              <p className="text-stone-700 leading-relaxed mb-4">{post.content}</p>
            )}

            {post.type === 'challenge' && (
              <div className="bg-stone-50 rounded-xl p-4 border border-stone-200">
                <div className="flex items-center gap-2 mb-2">
                  <Flame className="text-orange-500" size={20} />
                  <span className="font-medium text-stone-900">Habit Challenge</span>
                </div>
                <h4 className="text-xl font-bold text-stone-800 mb-4">{post.habitTitle}</h4>
                <button
                  onClick={() => post.habitTitle && handleAddHabit(post.habitTitle)}
                  className="w-full bg-white border border-stone-300 text-stone-700 py-2 rounded-lg font-medium hover:bg-stone-50 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus size={18} />
                  Accept Challenge (Add Habit)
                </button>
              </div>
            )}

            {post.type === 'milestone' && (
              <div className="text-center py-4">
                <Trophy className="mx-auto h-12 w-12 text-yellow-500 mb-2" />
                <h3 className="text-2xl font-bold text-stone-800 mb-1">
                  {post.streak} Day Streak!
                </h3>
                <p className="text-stone-600">
                  Just reached a {post.streak}-day streak on <span className="font-medium">{post.habitTitle}</span>
                </p>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
