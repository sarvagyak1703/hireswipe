'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import type { Candidate } from '@/lib/types';
import { toDeviconClass } from '@/lib/utils';

interface CandidateCardProps {
  candidate: Candidate;
  swipeClass?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export default function CandidateCard({
  candidate,
  swipeClass = '',
  style,
  onClick,
}: CandidateCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  function handleClick() {
    setIsFlipped((p) => !p);
    onClick?.();
  }

  const cardShadow = {
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 8px 28px rgba(0,0,0,0.09)',
    border: '1px solid rgba(0,0,0,0.07)',
  };

  return (
    <div
      className="perspective-1000 w-full h-full cursor-pointer select-none"
      style={style}
      onClick={handleClick}
    >
      <motion.div
        className={`relative w-full h-full transform-style-3d rounded-2xl ${swipeClass}`}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      >

        {/* ─── FRONT ─── */}
        <div
          className="absolute inset-0 backface-hidden rounded-2xl overflow-hidden flex flex-col bg-white"
          style={cardShadow}
        >
          {/* Black accent bar */}
          <div className="h-[3px] w-full bg-neutral-900 shrink-0" />

          <div className="flex flex-col px-7 pt-6 pb-0">

            {/* Company chips */}
            <div className="flex flex-wrap gap-1.5 mb-5">
              {candidate.companies.slice(0, 3).map((co) => (
                <span
                  key={co}
                  className="text-[11px] font-medium tracking-wide text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-lg"
                >
                  {co}
                </span>
              ))}
              {candidate.companies.length === 0 && (
                <span className="text-[11px] text-neutral-300 bg-neutral-50 px-2.5 py-1 rounded-lg">
                  Independent
                </span>
              )}
            </div>

            {/* Name */}
            <h2 className="text-[30px] font-bold tracking-tight text-neutral-900 leading-none">
              {candidate.name}
            </h2>

            {/* Title + exp row */}
            <div className="flex items-baseline gap-2 mt-2 flex-wrap">
              <p className="text-[15px] text-neutral-500 font-medium">{candidate.title}</p>
              <span className="text-neutral-300 text-sm">·</span>
              <p className="text-[13px] text-neutral-400">
                {candidate.yearsOfExperience} {candidate.yearsOfExperience === 1 ? 'yr' : 'yrs'}
              </p>
            </div>

            {/* Divider */}
            <div className="mt-5 h-px bg-neutral-100" />

            {/* Summary — factual 1-liner, 2 lines max */}
            <p className="mt-4 text-[13.5px] text-neutral-600 leading-[1.65] line-clamp-2">
              {candidate.summary}
            </p>

            {/* Divider */}
            <div className="mt-4 h-px bg-neutral-100" />

            {/* Tech stack */}
            {candidate.techStack.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {candidate.techStack.slice(0, 10).map((tech) => {
                  const cls = toDeviconClass(tech);
                  return cls ? (
                    <span key={tech} title={tech}>
                      <i className={`${cls} colored`} style={{ fontSize: 20 }} />
                    </span>
                  ) : (
                    <span
                      key={tech}
                      className="text-[11px] px-2 py-0.5 rounded border border-neutral-200 text-neutral-500 font-medium"
                    >
                      {tech}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="mt-5 mx-7 py-4 border-t border-neutral-100 flex items-center justify-between">
            <span className="text-[11px] text-neutral-400 tracking-wide">
              Tap to view full profile
            </span>
            <svg
              className="w-3.5 h-3.5 text-neutral-400"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </div>
        </div>

        {/* ─── BACK ─── */}
        <div
          className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl overflow-hidden flex flex-col bg-white"
          style={cardShadow}
        >
          <div className="h-[3px] w-full bg-neutral-900 shrink-0" />

          {/* Back header */}
          <div className="px-7 pt-6 pb-5 border-b border-neutral-100 shrink-0">
            <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-neutral-400 mb-1.5">
              Full Profile
            </p>
            <h3 className="text-[22px] font-bold tracking-tight text-neutral-900 leading-tight">
              {candidate.name}
            </h3>
            <p className="text-[13px] text-neutral-500 mt-1">{candidate.title}</p>
          </div>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto px-7 py-5 space-y-5">
            {candidate.detailedExperience && (
              <section>
                <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-neutral-400 mb-2">
                  Experience
                </p>
                <p className="text-[13px] text-neutral-600 leading-relaxed whitespace-pre-line">
                  {candidate.detailedExperience}
                </p>
              </section>
            )}
            {candidate.education && (
              <section>
                <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-neutral-400 mb-2">
                  Education
                </p>
                <p className="text-[13px] text-neutral-600">{candidate.education}</p>
              </section>
            )}
            {candidate.lookingFor && (
              <section>
                <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-neutral-400 mb-2">
                  Looking For
                </p>
                <p className="text-[13px] text-neutral-600 leading-relaxed">{candidate.lookingFor}</p>
              </section>
            )}
            {candidate.techStack.length > 0 && (
              <section>
                <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-neutral-400 mb-2">
                  Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {candidate.techStack.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-neutral-50 border border-neutral-200 text-neutral-600 font-medium"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Footer */}
          <div className="px-7 py-4 border-t border-neutral-100 shrink-0">
            <span className="text-[11px] text-neutral-400">Tap to go back</span>
          </div>
        </div>

      </motion.div>
    </div>
  );
}
