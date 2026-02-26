'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import CardStack from '@/components/CardStack';
import type { Candidate } from '@/lib/types';

export default function ReviewPage() {
  const router = useRouter();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [approvedCount, setApprovedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/candidates')
      .then((r) => r.json())
      .then((all: Candidate[]) => {
        setCandidates(all.filter((c) => c.status === 'pending'));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function handleApprove(id: string) {
    await fetch('/api/candidates', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'approved' }),
    });
    setApprovedCount((c) => c + 1);
  }

  async function handleReject(id: string) {
    await fetch('/api/candidates', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'rejected' }),
    });
    setRejectedCount((c) => c + 1);
  }

  // ── Loading ──
  if (loading) {
    return (
      <main className="min-h-screen dot-grid flex items-center justify-center">
        <span className="w-5 h-5 border-2 border-neutral-300 border-t-neutral-700 rounded-full animate-spin" />
      </main>
    );
  }

  // ── No pending candidates ──
  if (candidates.length === 0 && !isComplete) {
    return (
      <main className="min-h-screen dot-grid flex flex-col items-center justify-center gap-5 p-6">
        <div className="bg-white rounded-2xl p-10 text-center max-w-sm w-full"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 8px 28px rgba(0,0,0,0.07)', border: '1px solid rgba(0,0,0,0.07)' }}>
          <p className="text-3xl mb-3">🤔</p>
          <h2 className="text-[18px] font-bold text-neutral-900">No pending candidates</h2>
          <p className="text-[13px] text-neutral-500 mt-2 leading-relaxed">
            Upload some resumes first.
          </p>
          <button
            onClick={() => router.push('/')}
            className="mt-5 w-full py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-[14px] font-medium transition-colors"
          >
            ← Upload Resumes
          </button>
        </div>
      </main>
    );
  }

  // ── All done ──
  if (isComplete) {
    return (
      <main className="min-h-screen dot-grid flex flex-col items-center justify-center gap-5 p-6">
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-2xl p-10 text-center max-w-sm w-full"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 8px 28px rgba(0,0,0,0.07)', border: '1px solid rgba(0,0,0,0.07)' }}
        >
          <p className="text-3xl mb-4">🎯</p>
          <h2 className="text-[22px] font-bold text-neutral-900 tracking-tight">Review complete</h2>
          <div className="flex gap-8 justify-center mt-5">
            <div>
              <p className="text-[30px] font-bold text-neutral-900">{approvedCount}</p>
              <p className="text-[12px] text-neutral-400 mt-0.5 uppercase tracking-wide font-medium">Shortlisted</p>
            </div>
            <div className="w-px bg-neutral-100" />
            <div>
              <p className="text-[30px] font-bold text-neutral-400">{rejectedCount}</p>
              <p className="text-[12px] text-neutral-400 mt-0.5 uppercase tracking-wide font-medium">Passed</p>
            </div>
          </div>
          <div className="flex gap-2 mt-6">
            <button
              onClick={() => router.push('/')}
              className="flex-1 py-2.5 rounded-xl border border-neutral-200 text-neutral-600 text-[13px] font-medium hover:bg-neutral-50 transition-colors"
            >
              Upload more
            </button>
            <button
              onClick={() => router.push('/dashboard')}
              className="flex-1 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-[13px] font-semibold transition-colors"
            >
              View dashboard →
            </button>
          </div>
        </motion.div>
      </main>
    );
  }

  // ── Review ──
  return (
    <main className="min-h-screen dot-grid flex flex-col">

      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-sm border-b border-neutral-200/60">
        <button
          onClick={() => router.push('/')}
          className="text-[13px] text-neutral-500 hover:text-neutral-900 transition-colors font-medium"
        >
          ← Upload
        </button>
        <button
          onClick={() => router.push('/')}
          className="text-[15px] font-bold text-neutral-900 hover:opacity-70 transition-opacity tracking-tight"
        >
          Swipe<span className="text-neutral-400">Hire</span>
        </button>
        <div className="flex items-center gap-3 text-[13px]">
          <span className="font-semibold text-neutral-700">{approvedCount} shortlisted</span>
        </div>
      </nav>

      {/* Cards */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <CardStack
          candidates={candidates}
          onApprove={handleApprove}
          onReject={handleReject}
          onComplete={() => setIsComplete(true)}
        />
      </div>
    </main>
  );
}
