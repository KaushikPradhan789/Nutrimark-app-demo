
import React from 'react';
import { motion } from 'framer-motion';
import { Grade } from '../types';
import { GRADE_COLORS } from '../constants';

interface GradeBadgeProps {
  grade: Grade;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const GradeBadge: React.FC<GradeBadgeProps> = ({ grade, size = 'md' }) => {
  const sizes = {
    'sm': 'w-10 h-10 text-base',
    'md': 'w-16 h-16 text-2xl',
    'lg': 'w-32 h-32 text-5xl',
    'xl': 'w-44 h-44 text-8xl'
  };

  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05, rotate: 2 }}
      whileTap={{ scale: 0.95 }}
      className={`${GRADE_COLORS[grade] || 'bg-slate-400'} ${sizes[size]} rounded-[2rem] flex items-center justify-center text-white font-black shadow-2xl border-b-8 border-black/20 transition-all cursor-default select-none`}
    >
      {grade}
    </motion.div>
  );
};

export default GradeBadge;
