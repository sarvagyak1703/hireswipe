'use client';

import { useState, useRef, DragEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ProcessResumeResponse } from '@/lib/types';

interface UploadItem {
  name: string;
  status: 'processing' | 'done' | 'error';
  message?: string;
}

interface UploadZoneProps {
  onResumeProcessed: () => void;
  role?: string;
}

export default function UploadZone({ onResumeProcessed, role }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [driveUrls, setDriveUrls] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [items, setItems] = useState<UploadItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function updateItem(name: string, patch: Partial<UploadItem>) {
    setItems((prev) => prev.map((i) => (i.name === name ? { ...i, ...patch } : i)));
  }

  async function processFile(file: File) {
    const key = file.name;
    setItems((prev) => [...prev, { name: key, status: 'processing' }]);
    try {
      const fd = new FormData();
      fd.append('file', file);
      if (role) fd.append('role', role);
      const res = await fetch('/api/process-resume', { method: 'POST', body: fd });
      const data: ProcessResumeResponse = await res.json();
      if (!data.success) throw new Error(data.error);
      updateItem(key, { status: 'done' });
      onResumeProcessed();
    } catch (err) {
      updateItem(key, { status: 'error', message: err instanceof Error ? err.message : 'Failed' });
    }
  }

  async function processUrl(url: string) {
    const label = url.length > 52 ? url.slice(0, 52) + '…' : url;
    setItems((prev) => [...prev, { name: label, status: 'processing' }]);
    try {
      const res = await fetch('/api/process-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, role }),
      });
      const data: ProcessResumeResponse = await res.json();
      if (!data.success) throw new Error(data.error);
      updateItem(label, { status: 'done' });
      onResumeProcessed();
    } catch (err) {
      updateItem(label, { status: 'error', message: err instanceof Error ? err.message : 'Failed' });
    }
  }

  async function handleFiles(files: File[]) {
    const pdfs = files.filter((f) => f.name.toLowerCase().endsWith('.pdf'));
    if (!pdfs.length) return;
    setIsProcessing(true);
    for (const f of pdfs) await processFile(f);
    setIsProcessing(false);
  }

  async function handleDriveSubmit() {
    const urls = driveUrls.split('\n').map((u) => u.trim()).filter(Boolean);
    if (!urls.length) return;
    setDriveUrls('');
    setIsProcessing(true);
    for (const url of urls) await processUrl(url);
    setIsProcessing(false);
  }

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(Array.from(e.dataTransfer.files));
  };

  return (
    <div className="space-y-5">
      {/* Drop zone */}
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className="relative rounded-xl border-2 border-dashed cursor-pointer transition-colors p-10 text-center"
        style={{ borderColor: isDragging ? '#737373' : '#e5e5e5', background: isDragging ? '#fafaf9' : 'transparent' }}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf"
          className="hidden"
          onChange={(e) => handleFiles(Array.from(e.target.files ?? []))}
        />
        <div className="flex flex-col items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center mb-1">
            <svg className="w-5 h-5 text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeLinecap="round" strokeLinejoin="round" />
              <polyline points="14 2 14 8 20 8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="text-[14px] font-medium text-neutral-700">
            Drop PDF resumes here
          </p>
          <p className="text-[12px] text-neutral-400">or click to browse — multiple files supported</p>
        </div>
      </div>

      {/* Google Drive input */}
      <div className="space-y-2">
        <label className="text-[12px] font-medium text-neutral-500 block">
          Or paste Google Drive links
          <span className="ml-1.5 text-neutral-400 font-normal">(one per line, set to public)</span>
        </label>
        <textarea
          value={driveUrls}
          onChange={(e) => setDriveUrls(e.target.value)}
          placeholder={`https://drive.google.com/file/d/abc123/view`}
          rows={2}
          className="w-full px-3.5 py-2.5 rounded-lg bg-neutral-50 border border-neutral-200 text-neutral-700 text-[13px] placeholder-neutral-400 focus:outline-none focus:border-neutral-400 resize-none font-mono transition-colors"
        />
        <button
          onClick={handleDriveSubmit}
          disabled={!driveUrls.trim() || isProcessing}
          className="text-[13px] font-medium px-4 py-2 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors border border-neutral-200"
        >
          Process links
        </button>
      </div>

      {/* Status list */}
      <AnimatePresence>
        {items.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-1.5"
          >
            <p className="text-[11px] font-semibold tracking-widest uppercase text-neutral-400">
              Processing
            </p>
            {items.map((item) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-neutral-50 border border-neutral-200"
              >
                <span className="mt-0.5 shrink-0">
                  {item.status === 'processing' ? (
                    <span className="block w-3.5 h-3.5 border-[1.5px] border-neutral-300 border-t-neutral-600 rounded-full animate-spin" />
                  ) : item.status === 'done' ? (
                    <span className="block w-3.5 h-3.5 rounded-full bg-emerald-500 flex items-center justify-center text-[8px] text-white font-bold leading-none">✓</span>
                  ) : (
                    <span className="block w-3.5 h-3.5 rounded-full bg-red-400" />
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] text-neutral-700 truncate font-medium">{item.name}</p>
                  {item.status === 'processing' && (
                    <p className="text-[11px] text-neutral-400 mt-0.5">Analysing with AI…</p>
                  )}
                  {item.status === 'error' && item.message && (
                    <p className="text-[11px] text-red-500 mt-0.5 line-clamp-2">{item.message}</p>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
