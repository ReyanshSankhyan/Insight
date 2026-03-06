import React from 'react';
import { motion } from 'motion/react';
import { Construction } from 'lucide-react';

interface ComingSoonProps {
  featureName: string;
}

export default function ComingSoon({ featureName }: ComingSoonProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-stone-100 p-6 rounded-full mb-6"
      >
        <Construction size={48} className="text-stone-400" />
      </motion.div>
      <h2 className="text-2xl font-display font-bold text-stone-800 mb-2">
        {featureName}
      </h2>
      <p className="text-stone-500 max-w-md">
        We're working hard to bring you this feature. Stay tuned for updates!
      </p>
    </div>
  );
}
