'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CandidateCard from './CandidateCard';
import type { Candidate } from '@/lib/types';

interface CardStackProps {
  candidates: Candidate[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onComplete: () => void;
}

export default function CardStack({ candidates, onApprove, onReject, onComplete }: CardStackProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipeDir, setSwipeDir] = useState<'left' | 'right' | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const animatingRef = useRef(false);
  const indexRef = useRef(0);
  const totalRef = useRef(candidates.length);
  totalRef.current = candidates.length;

  function swipe(dir: 'left' | 'right') {
    if (animatingRef.current) return;
    const candidate = candidates[indexRef.current];
    if (!candidate) return;

    animatingRef.current = true;
    setIsAnimating(true);
    setSwipeDir(dir);

    if (dir === 'right') onApprove(candidate.id);
    else onReject(candidate.id);

    setTimeout(() => {
      const nextIndex = indexRef.current + 1;
      indexRef.current = nextIndex;
      setCurrentIndex(nextIndex);
      setSwipeDir(null);
      animatingRef.current = false;
      setIsAnimating(false);
      if (nextIndex >= totalRef.current) onComplete();
    }, 380);
  }

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') swipe('right');
      if (e.key === 'ArrowLeft') swipe('left');
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const total = candidates.length;
  const currentCandidate = candidates[currentIndex];
  const stackPreviews = candidates.slice(currentIndex + 1, currentIndex + 3);

  if (!currentCandidate) return null;

  return (
    <div className="flex flex-col items-center gap-6 w-full">

      {/* Progress */}
      <div className="w-full max-w-sm">
        <div className="flex justify-between text-[12px] text-neutral-400 mb-2">
          <span className="font-medium text-neutral-600">{currentIndex + 1} <span className="text-neutral-400 font-normal">of {total}</span></span>
          <span>{total - currentIndex - 1} remaining</span>
        </div>
        <div className="h-[3px] bg-neutral-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-neutral-800 rounded-full"
            animate={{ width: `${(currentIndex / total) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Card stack */}
      <div className="relative w-full max-w-sm" style={{ height: '530px' }}>
        {/* Depth cards behind */}
        {stackPreviews.slice().reverse().map((candidate, revIdx) => {
          const depth = stackPreviews.length - revIdx;
          return (
            <div
              key={candidate.id}
              className="absolute inset-0 rounded-2xl bg-white"
              style={{
                transform: `scale(${1 - depth * 0.035}) translateY(${depth * 9}px)`,
                zIndex: -depth,
                boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 14px rgba(0,0,0,0.06)',
                border: '1px solid rgba(0,0,0,0.07)',
                transition: 'transform 0.3s ease',
              }}
            />
          );
        })}

        {/* Active card */}
        <AnimatePresence mode="popLayout">
          <motion.div
            key={currentCandidate.id}
            className="absolute inset-0"
            initial={{ scale: 0.96, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0, x: 0, rotate: 0 }}
            exit={{
              x: swipeDir === 'right' ? 560 : -560,
              rotate: swipeDir === 'right' ? 16 : -16,
              opacity: 0,
              transition: { duration: 0.32, ease: 'easeIn' },
            }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            style={{ zIndex: 10 }}
          >
            <CandidateCard
              candidate={currentCandidate}
              swipeClass={swipeDir === 'right' ? 'ring-approve' : swipeDir === 'left' ? 'ring-reject' : ''}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => swipe('left')}
          disabled={isAnimating}
          className="group flex flex-col items-center gap-1.5 disabled:opacity-50"
        >
          <span className="w-14 h-14 rounded-full border border-neutral-200 bg-white flex items-center justify-center group-hover:border-red-300 group-hover:bg-red-50 transition-all"
            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
            <svg className="w-5 h-5 text-neutral-400 group-hover:text-red-500 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </span>
          <span className="text-[11px] text-neutral-400">← Pass</span>
        </button>

        <div className="text-[11px] text-neutral-400 text-center px-2 leading-relaxed">
          <p>Arrow keys</p>
          <p>or tap</p>
        </div>

        <button
          onClick={() => swipe('right')}
          disabled={isAnimating}
          className="group flex flex-col items-center gap-1.5 disabled:opacity-50"
        >
          <span className="w-14 h-14 rounded-full border border-neutral-200 bg-white flex items-center justify-center group-hover:border-emerald-300 group-hover:bg-emerald-50 transition-all"
            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
            <svg className="w-5 h-5 text-neutral-400 group-hover:text-emerald-600 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          <span className="text-[11px] text-neutral-400">Shortlist →</span>
        </button>
      </div>
    </div>
  );
}
