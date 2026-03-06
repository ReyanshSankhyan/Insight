import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Smile, Meh, Frown, CloudRain, Zap, Coffee } from 'lucide-react';

interface JournalEntry {
  id: string;
  userId: string;
  mood: 'happy' | 'neutral' | 'sad' | 'anxious' | 'excited' | 'tired';
  createdAt: any;
}

const moodColors = {
  happy: '#EAB308', // yellow-500
  neutral: '#6B7280', // gray-500
  sad: '#3B82F6', // blue-500
  anxious: '#A855F7', // purple-500
  excited: '#F97316', // orange-500
  tired: '#78716C', // stone-500
};

const moodLabels = {
  happy: 'Happy',
  neutral: 'Neutral',
  sad: 'Sad',
  anxious: 'Anxious',
  excited: 'Excited',
  tired: 'Tired',
};

export default function MoodAnalytics() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);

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
    });

    return () => unsubscribe();
  }, [user]);

  // Prepare data for Pie Chart (Mood Distribution)
  const moodCounts = entries.reduce((acc, entry) => {
    acc[entry.mood] = (acc[entry.mood] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.keys(moodCounts).map(mood => ({
    name: moodLabels[mood as keyof typeof moodLabels],
    value: moodCounts[mood],
    color: moodColors[mood as keyof typeof moodColors],
  }));

  // Prepare data for Bar Chart (Mood over Time - simplified to last 7 entries for now)
  // Ideally, group by day
  const barData = entries.slice(0, 7).reverse().map(entry => ({
    date: entry.createdAt ? new Date(entry.createdAt.seconds * 1000).toLocaleDateString('en-US', { weekday: 'short' }) : 'N/A',
    moodScore: getMoodScore(entry.mood),
    moodLabel: moodLabels[entry.mood],
  }));

  function getMoodScore(mood: string) {
    switch (mood) {
      case 'excited': return 5;
      case 'happy': return 4;
      case 'neutral': return 3;
      case 'tired': return 2;
      case 'anxious': return 1;
      case 'sad': return 0;
      default: return 3;
    }
  }

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-3xl font-display font-bold text-stone-800">Mood Analytics</h2>
        <p className="text-stone-500 mt-1">Visualize your emotional patterns over time.</p>
      </header>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-800"></div>
        </div>
      ) : entries.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-stone-200">
          <p className="text-stone-500">No journal entries yet. Start journaling to see your analytics!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-8">
          {/* Mood Distribution */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100"
          >
            <h3 className="text-lg font-medium text-stone-800 mb-6">Mood Distribution</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Recent Mood Trend */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100"
          >
            <h3 className="text-lg font-medium text-stone-800 mb-6">Recent Mood Trend</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                  <YAxis hide domain={[0, 5]} />
                  <Tooltip 
                    cursor={{ fill: '#F3F4F6' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white p-2 border border-stone-100 shadow-sm rounded-lg text-xs">
                            <p className="font-medium">{payload[0].payload.moodLabel}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="moodScore" radius={[4, 4, 0, 0]}>
                    {barData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={moodColors[Object.keys(moodLabels).find(key => moodLabels[key as keyof typeof moodLabels] === entry.moodLabel) as keyof typeof moodColors]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
