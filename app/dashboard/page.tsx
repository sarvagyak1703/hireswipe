'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import ApprovedCard from '@/components/ApprovedCard';
import type { Candidate, NextStep } from '@/lib/types';
import { toDeviconClass } from '@/lib/utils';

export default function DashboardPage() {
  const router = useRouter();
  const [approved, setApproved] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<string>('All');
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [viewingCandidate, setViewingCandidate] = useState<Candidate | null>(null);

  useEffect(() => {
    fetch('/api/candidates')
      .then((r) => r.json())
      .then((all: Candidate[]) => {
        setApproved(all.filter((c) => c.status === 'approved'));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Close drawer on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setViewingCandidate(null);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  async function handleStepChange(id: string, step: NextStep) {
    await fetch('/api/candidates', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, nextStep: step }),
    });
    setApproved((prev) => prev.map((c) => (c.id === id ? { ...c, nextStep: step } : c)));
    if (viewingCandidate?.id === id) {
      setViewingCandidate((prev) => prev ? { ...prev, nextStep: step } : prev);
    }
  }

  async function handleRemove(id: string) {
    await fetch(`/api/candidates?id=${id}`, { method: 'DELETE' });
    setApproved((prev) => prev.filter((c) => c.id !== id));
    if (viewingCandidate?.id === id) setViewingCandidate(null);
  }

  async function handleDeleteAllForRole() {
    const toDelete = approved.filter((c) => c.role === selectedRole);
    await Promise.all(toDelete.map((c) => fetch(`/api/candidates?id=${c.id}`, { method: 'DELETE' })));
    setApproved((prev) => prev.filter((c) => c.role !== selectedRole));
    setConfirmDeleteAll(false);
    setSelectedRole('All');
  }

  const roles = useMemo(() => {
    const set = new Set<string>();
    approved.forEach((c) => { if (c.role) set.add(c.role); });
    return Array.from(set).sort();
  }, [approved]);

  const hasRoles = roles.length > 0;

  const filtered = useMemo(() => {
    if (selectedRole === 'All') return approved;
    return approved.filter((c) => c.role === selectedRole);
  }, [approved, selectedRole]);

  return (
    <>
      <main className="min-h-screen bg-[#f7f7f5]">

        {/* Nav */}
        <nav className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-white border-b border-neutral-200/70"
          style={{ boxShadow: '0 1px 0 rgba(0,0,0,0.04)' }}>
          <button
            onClick={() => router.push('/review')}
            className="text-[13px] text-neutral-500 hover:text-neutral-900 transition-colors font-medium"
          >
            ← Review
          </button>
          <button
            onClick={() => router.push('/')}
            className="text-[15px] font-bold text-neutral-900 hover:opacity-70 transition-opacity tracking-tight"
          >
            Swipe<span className="text-neutral-400">Hire</span>
          </button>
          <button
            onClick={() => router.push('/')}
            className="text-[13px] font-medium px-3.5 py-1.5 rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-50 transition-colors"
          >
            + Upload
          </button>
        </nav>

        <div className="max-w-5xl mx-auto px-6 py-10">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h2 className="text-[28px] font-bold tracking-tight text-neutral-900">
              Shortlisted
            </h2>
            <p className="text-[14px] text-neutral-500 mt-1">
              {loading ? '—' : `${filtered.length} candidate${filtered.length !== 1 ? 's' : ''}`}
              {' — '}move them through your pipeline below.
            </p>
          </motion.div>

          {/* Role filter tabs + delete-all-for-role */}
          {!loading && hasRoles && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 }}
              className="flex items-center gap-3 mb-8 flex-wrap"
            >
              <div className="flex flex-wrap gap-2 flex-1">
                {(['All', ...roles] as string[]).map((r) => {
                  const count = r === 'All' ? approved.length : approved.filter((c) => c.role === r).length;
                  const active = selectedRole === r;
                  return (
                    <button
                      key={r}
                      onClick={() => { setSelectedRole(r); setConfirmDeleteAll(false); }}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all border"
                      style={{
                        background: active ? '#171717' : '#fff',
                        color: active ? '#fff' : '#525252',
                        borderColor: active ? '#171717' : '#e5e5e5',
                      }}
                    >
                      {r}
                      <span
                        className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full"
                        style={{
                          background: active ? 'rgba(255,255,255,0.18)' : '#f5f5f5',
                          color: active ? '#fff' : '#737373',
                        }}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Delete all for selected role */}
              {selectedRole !== 'All' && (
                <AnimatePresence mode="wait">
                  {confirmDeleteAll ? (
                    <motion.div
                      key="confirm"
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2 shrink-0"
                    >
                      <span className="text-[12px] text-neutral-500">Delete all <span className="font-semibold text-neutral-800">{selectedRole}</span>?</span>
                      <button
                        onClick={handleDeleteAllForRole}
                        className="text-[12px] font-semibold px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white transition-colors"
                      >
                        Yes, delete all
                      </button>
                      <button
                        onClick={() => setConfirmDeleteAll(false)}
                        className="text-[12px] px-3 py-1.5 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-50 transition-colors"
                      >
                        Cancel
                      </button>
                    </motion.div>
                  ) : (
                    <motion.button
                      key="trigger"
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setConfirmDeleteAll(true)}
                      className="shrink-0 flex items-center gap-1.5 text-[12px] text-neutral-400 hover:text-red-500 transition-colors border border-neutral-200 hover:border-red-200 px-3 py-1.5 rounded-full"
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6M14 11v6" />
                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                      </svg>
                      Delete all
                    </motion.button>
                  )}
                </AnimatePresence>
              )}
            </motion.div>
          )}

          {loading ? (
            <div className="flex justify-center py-20">
              <span className="w-5 h-5 border-2 border-neutral-300 border-t-neutral-700 rounded-full animate-spin" />
            </div>
          ) : approved.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24"
            >
              <p className="text-4xl mb-3">👀</p>
              <h3 className="text-[18px] font-bold text-neutral-800">No shortlisted candidates</h3>
              <p className="text-[13px] text-neutral-500 mt-2">
                Swipe right on candidates you like in the review screen.
              </p>
              <button
                onClick={() => router.push('/review')}
                className="mt-5 px-5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-[14px] font-medium transition-colors"
              >
                Go to Review →
              </button>
            </motion.div>
          ) : filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24"
            >
              <p className="text-4xl mb-3">🔍</p>
              <h3 className="text-[18px] font-bold text-neutral-800">No candidates for this role</h3>
              <p className="text-[13px] text-neutral-500 mt-2">
                Switch to a different role tab or upload more resumes.
              </p>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedRole}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="columns-1 sm:columns-2 lg:columns-3 gap-5"
              >
                {filtered.map((candidate, i) => (
                  <motion.div
                    key={candidate.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="break-inside-avoid mb-5"
                  >
                    <ApprovedCard
                      candidate={candidate}
                      onStepChange={handleStepChange}
                      onRemove={handleRemove}
                      onViewResume={setViewingCandidate}
                    />
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </main>

      {/* ── Resume Drawer ── */}
      <AnimatePresence>
        {viewingCandidate && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setViewingCandidate(null)}
              className="fixed inset-0 z-30"
              style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(2px)' }}
            />

            {/* Drawer panel */}
            <motion.div
              key="drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 36 }}
              className="fixed top-0 right-0 h-full z-40 flex flex-col bg-white overflow-hidden"
              style={{
                width: 'min(520px, 100vw)',
                boxShadow: '-4px 0 40px rgba(0,0,0,0.12)',
              }}
            >
              {/* Drawer header */}
              <div className="flex items-start justify-between px-7 pt-7 pb-5 border-b border-neutral-100 shrink-0">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-neutral-400 mb-1">
                    Full Resume
                  </p>
                  <h2 className="text-[22px] font-bold tracking-tight text-neutral-900 leading-tight">
                    {viewingCandidate.name}
                  </h2>
                  <p className="text-[14px] text-neutral-500 mt-0.5">{viewingCandidate.title}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className="text-[12px] text-neutral-400">
                      {viewingCandidate.yearsOfExperience} yrs exp
                    </span>
                    {viewingCandidate.role && (
                      <>
                        <span className="text-neutral-300 text-[12px]">·</span>
                        <span className="text-[12px] font-medium text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded-md">
                          {viewingCandidate.role}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setViewingCandidate(null)}
                  className="mt-1 w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors shrink-0"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Scrollable body */}
              <div className="flex-1 overflow-y-auto px-7 py-6 space-y-7">

                {/* Companies */}
                {viewingCandidate.companies.length > 0 && (
                  <section>
                    <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-neutral-400 mb-2.5">
                      Companies
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {viewingCandidate.companies.map((co) => (
                        <span
                          key={co}
                          className="text-[12px] font-medium text-neutral-600 bg-neutral-100 px-3 py-1 rounded-lg"
                        >
                          {co}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {/* Summary */}
                {viewingCandidate.summary && (
                  <section>
                    <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-neutral-400 mb-2.5">
                      Summary
                    </p>
                    <p className="text-[14px] text-neutral-600 leading-relaxed">
                      {viewingCandidate.summary}
                    </p>
                  </section>
                )}

                {/* Experience */}
                {viewingCandidate.detailedExperience && (
                  <section>
                    <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-neutral-400 mb-2.5">
                      Experience
                    </p>
                    <p className="text-[13.5px] text-neutral-600 leading-[1.75] whitespace-pre-line">
                      {viewingCandidate.detailedExperience}
                    </p>
                  </section>
                )}

                {/* Education */}
                {viewingCandidate.education && (
                  <section>
                    <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-neutral-400 mb-2.5">
                      Education
                    </p>
                    <p className="text-[13.5px] text-neutral-600">{viewingCandidate.education}</p>
                  </section>
                )}

                {/* Looking For */}
                {viewingCandidate.lookingFor && (
                  <section>
                    <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-neutral-400 mb-2.5">
                      Looking For
                    </p>
                    <p className="text-[13.5px] text-neutral-600 leading-relaxed">{viewingCandidate.lookingFor}</p>
                  </section>
                )}

                {/* Tech stack */}
                {viewingCandidate.techStack.length > 0 && (
                  <section>
                    <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-neutral-400 mb-3">
                      Skills
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      {viewingCandidate.techStack.map((tech) => {
                        const cls = toDeviconClass(tech);
                        return cls ? (
                          <span key={tech} className="flex flex-col items-center gap-1" title={tech}>
                            <i className={`${cls} colored`} style={{ fontSize: 24 }} />
                            <span className="text-[10px] text-neutral-400">{tech}</span>
                          </span>
                        ) : (
                          <span
                            key={tech}
                            className="text-[12px] px-2.5 py-1 rounded-lg bg-neutral-50 border border-neutral-200 text-neutral-600 font-medium"
                          >
                            {tech}
                          </span>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>

              {/* Drawer footer — close */}
              <div className="px-7 py-4 border-t border-neutral-100 shrink-0">
                <button
                  onClick={() => setViewingCandidate(null)}
                  className="w-full py-2.5 rounded-xl border border-neutral-200 text-[13px] font-medium text-neutral-600 hover:bg-neutral-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
