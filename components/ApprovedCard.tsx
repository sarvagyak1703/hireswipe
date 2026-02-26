'use client';

import { useState } from 'react';
import type { Candidate, NextStep } from '@/lib/types';
import { toDeviconClass } from '@/lib/utils';

const NEXT_STEPS: NextStep[] = [
  'Schedule Interview',
  'Send Assessment',
  'Offer Extended',
  'On Hold',
];

const STEP_STYLES: Record<NextStep, string> = {
  'Schedule Interview': 'bg-emerald-50 border-emerald-200 text-emerald-700',
  'Send Assessment':   'bg-blue-50 border-blue-200 text-blue-700',
  'Offer Extended':    'bg-violet-50 border-violet-200 text-violet-700',
  'On Hold':           'bg-amber-50 border-amber-200 text-amber-700',
};

interface ApprovedCardProps {
  candidate: Candidate;
  onStepChange: (id: string, step: NextStep) => void;
  onRemove: (id: string) => void;
  onViewResume: (candidate: Candidate) => void;
}

export default function ApprovedCard({ candidate, onStepChange, onRemove, onViewResume }: ApprovedCardProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const currentStep = candidate.nextStep;

  async function handleStep(step: NextStep) {
    setIsUpdating(true);
    await onStepChange(candidate.id, step);
    setIsUpdating(false);
  }

  return (
    <div
      className="bg-white rounded-2xl p-5 flex flex-col gap-4"
      style={{
        boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.06)',
        border: '1px solid rgba(0,0,0,0.07)',
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <button
            onClick={() => onViewResume(candidate)}
            className="text-[16px] font-bold text-neutral-900 leading-tight hover:underline text-left"
          >
            {candidate.name}
          </button>
          <p className="text-[13px] text-neutral-500 mt-0.5">{candidate.title}</p>
          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
            <span className="text-[11px] text-neutral-400">
              {candidate.yearsOfExperience} yrs exp
            </span>
            {candidate.companies[0] && (
              <>
                <span className="text-neutral-300 text-[11px]">·</span>
                <span className="text-[11px] text-neutral-400">{candidate.companies[0]}</span>
              </>
            )}
            {candidate.role && (
              <>
                <span className="text-neutral-300 text-[11px]">·</span>
                <span className="text-[11px] font-medium text-neutral-500 bg-neutral-100 px-1.5 py-0.5 rounded-md">
                  {candidate.role}
                </span>
              </>
            )}
          </div>
        </div>
        <span className="shrink-0 w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
          <svg className="w-3.5 h-3.5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
      </div>

      {/* Summary */}
      <p className="text-[13px] text-neutral-500 leading-relaxed line-clamp-2">
        {candidate.summary}
      </p>

      {/* Tech icons */}
      {candidate.techStack.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {candidate.techStack.slice(0, 8).map((tech) => {
            const cls = toDeviconClass(tech);
            return cls ? (
              <span key={tech} title={tech}>
                <i className={`${cls} colored`} style={{ fontSize: 18 }} />
              </span>
            ) : (
              <span key={tech} className="text-[11px] px-2 py-0.5 rounded-md border border-neutral-200 text-neutral-500 font-medium">
                {tech}
              </span>
            );
          })}
        </div>
      )}

      {/* Next step */}
      <div className="pt-3 border-t border-neutral-100">
        <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-neutral-400 mb-2.5">Next Step</p>
        <div className="flex flex-wrap gap-1.5">
          {NEXT_STEPS.map((step) => (
            <button
              key={step}
              disabled={isUpdating}
              onClick={() => handleStep(step)}
              className={`text-[11px] px-3 py-1.5 rounded-lg border font-medium transition-all disabled:opacity-50 ${
                currentStep === step
                  ? STEP_STYLES[step]
                  : 'bg-transparent border-neutral-200 text-neutral-500 hover:border-neutral-300 hover:text-neutral-700'
              }`}
            >
              {step}
            </button>
          ))}
        </div>
      </div>

      {/* Footer actions */}
      <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
        {/* See Resume */}
        <button
          onClick={() => onViewResume(candidate)}
          className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-500 hover:text-neutral-900 transition-colors"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
          See Resume
        </button>

        {/* Remove */}
        {confirmRemove ? (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-neutral-500">Remove?</span>
            <button
              onClick={() => onRemove(candidate.id)}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white transition-colors"
            >
              Yes
            </button>
            <button
              onClick={() => setConfirmRemove(false)}
              className="text-[11px] px-2.5 py-1 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmRemove(true)}
            className="flex items-center gap-1.5 text-[11px] text-neutral-400 hover:text-red-500 transition-colors"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
            Remove
          </button>
        )}
      </div>
    </div>
  );
}
