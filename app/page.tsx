'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import UploadZone from '@/components/UploadZone';

const STORAGE_KEY = 'swipehire_recent_roles';

function getRecentRoles(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch { return []; }
}

function saveRole(role: string) {
  const existing = getRecentRoles().filter((r) => r !== role);
  localStorage.setItem(STORAGE_KEY, JSON.stringify([role, ...existing].slice(0, 8)));
}

export default function UploadPage() {
  const router = useRouter();
  const [role, setRole] = useState('');
  const [roleInput, setRoleInput] = useState('');
  const [recentRoles, setRecentRoles] = useState<string[]>([]);
  const [processedCount, setProcessedCount] = useState(0);

  useEffect(() => {
    setRecentRoles(getRecentRoles());
  }, []);

  function confirmRole(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return;
    setRole(trimmed);
    setRoleInput('');
    saveRole(trimmed);
    setRecentRoles(getRecentRoles());
  }

  function handleRoleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') confirmRole(roleInput);
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg space-y-5">

        {/* Wordmark */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-[42px] font-bold tracking-tight text-neutral-900 leading-none">
            Swipe<span className="text-neutral-400">Hire</span>
          </h1>
          <p className="mt-3 text-[15px] text-neutral-500">
            Upload resumes. Review like a pro.
          </p>
        </motion.div>

        {/* Step 1 — Role */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="bg-white rounded-2xl p-6"
          style={{
            boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 8px 28px rgba(0,0,0,0.07)',
            border: '1px solid rgba(0,0,0,0.07)',
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="w-5 h-5 rounded-full bg-neutral-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0">1</span>
            <p className="text-[13px] font-semibold text-neutral-700 uppercase tracking-wide">Role you're hiring for</p>
          </div>

          <AnimatePresence mode="wait">
            {role ? (
              /* Role set — show as chip with edit button */
              <motion.div
                key="set"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <span className="flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-900 text-white text-[14px] font-semibold">
                  {role}
                </span>
                <button
                  onClick={() => { setRole(''); setRoleInput(role); }}
                  className="text-[12px] text-neutral-400 hover:text-neutral-600 transition-colors px-2 py-1"
                >
                  Change
                </button>
              </motion.div>
            ) : (
              /* Role input */
              <motion.div key="input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={roleInput}
                    onChange={(e) => setRoleInput(e.target.value)}
                    onKeyDown={handleRoleKeyDown}
                    placeholder="e.g. Senior Frontend Engineer"
                    autoFocus
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-neutral-200 text-[14px] text-neutral-800 placeholder-neutral-400 focus:outline-none focus:border-neutral-400 bg-neutral-50 transition-colors"
                  />
                  <button
                    onClick={() => confirmRole(roleInput)}
                    disabled={!roleInput.trim()}
                    className="px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-[13px] font-semibold disabled:opacity-30 transition-colors"
                  >
                    Set
                  </button>
                </div>

                {/* Recent roles */}
                {recentRoles.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {recentRoles.map((r) => (
                      <button
                        key={r}
                        onClick={() => confirmRole(r)}
                        className="text-[12px] px-3 py-1.5 rounded-lg border border-neutral-200 text-neutral-600 hover:border-neutral-400 hover:text-neutral-900 bg-neutral-50 transition-colors font-medium"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Step 2 — Upload (only active after role is set) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="bg-white rounded-2xl p-6"
          style={{
            boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 8px 28px rgba(0,0,0,0.07)',
            border: '1px solid rgba(0,0,0,0.07)',
            opacity: role ? 1 : 0.45,
            pointerEvents: role ? 'auto' : 'none',
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="w-5 h-5 rounded-full bg-neutral-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0">2</span>
            <p className="text-[13px] font-semibold text-neutral-700 uppercase tracking-wide">Upload resumes</p>
            {role && (
              <span className="ml-auto text-[11px] text-neutral-400 font-medium">
                for <span className="text-neutral-700">{role}</span>
              </span>
            )}
          </div>

          <UploadZone
            role={role}
            onResumeProcessed={() => setProcessedCount((c) => c + 1)}
          />

          {processedCount > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 pt-5 border-t border-neutral-100"
            >
              <button
                onClick={() => router.push('/review')}
                className="w-full py-3.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-[15px] transition-colors flex items-center justify-center gap-2"
              >
                Start Review
                <span className="text-neutral-500 font-normal text-[13px]">
                  {processedCount} resume{processedCount !== 1 ? 's' : ''} ready
                </span>
              </button>
            </motion.div>
          )}
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center text-[12px] text-neutral-400"
        >
          ← Reject &nbsp;·&nbsp; Approve →
        </motion.p>
      </div>
    </main>
  );
}
