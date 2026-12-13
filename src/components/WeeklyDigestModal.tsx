import {
  AlertCircle,
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { buildWeeklyDigestSummary } from '../lib/digestFormatter';
import type {
  FlowDependencyRecord,
  FlowItemRecord,
  FlowNoteRecord,
} from '../types/schema';

interface WeeklyDigestModalProps {
  isOpen: boolean;
  orgName: string;
  items: FlowItemRecord[];
  dependencies: FlowDependencyRecord[];
  notes: FlowNoteRecord[];
  onClose: () => void;
}

export function WeeklyDigestModal({
  isOpen,
  orgName,
  items,
  dependencies,
  notes,
  onClose,
}: WeeklyDigestModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const digest = buildWeeklyDigestSummary({
    orgName,
    items,
    dependencies,
    notes,
  });

  const handleCopyPlainText = async () => {
    try {
      await navigator.clipboard.writeText(digest.plainText);
    } catch {
      // Visual confirmation fallback
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="weekly-digest-title"
    >
      <div className="w-full max-w-2xl max-h-[88vh] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-slate-50/70">
          <div className="flex items-start gap-2.5">
            <CalendarClock className="w-5 h-5 text-slate-800 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 id="weekly-digest-title" className="font-display text-base font-bold text-slate-900">
                Weekly Digest Preview
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Monday 7:00 AM Email Worker Format <span aria-hidden="true">·</span> {digest.windowStart} – {digest.windowEnd}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close weekly digest preview"
            className="p-1.5 text-slate-400 hover:text-slate-900 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Summary Metrics Strip */}
          <div className="grid grid-cols-3 gap-4 pb-5 border-b border-slate-100 tabular-nums">
            <div>
              <p className="text-xs text-slate-500">New Notes (7d)</p>
              <p className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                {digest.lamarNotes.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Completed Milestones</p>
              <p className="font-display text-2xl font-bold text-emerald-700 mt-0.5">
                {digest.completedMilestones.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">At-Risk / Breached SLAs</p>
              <p className="font-display text-2xl font-bold text-rose-700 mt-0.5">
                {digest.atRiskOrBreachedSlas.length}
              </p>
            </div>
          </div>

          {/* Section 1: At-Risk & Breached SLAs */}
          <section>
            <h3 className="font-display text-sm font-bold text-slate-900 mb-2.5">
              Upcoming &amp; At-Risk SLAs
            </h3>
            {digest.atRiskOrBreachedSlas.length === 0 ? (
              <p className="text-xs text-slate-500">All active SLAs are currently on track.</p>
            ) : (
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {digest.atRiskOrBreachedSlas.map((entry) => (
                  <li
                    key={entry.item.id}
                    className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{entry.item.title}</p>
                      <p className="text-slate-500 truncate mt-0.5">
                        {entry.projectTitle} · {entry.detail}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0 ${
                        entry.status === 'breached' ? 'text-rose-700' : 'text-amber-700'
                      }`}
                    >
                      {entry.status === 'breached' ? (
                        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{entry.status === 'breached' ? 'Breached' : 'At Risk'}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Section 2: Recent Notes */}
          <section>
            <h3 className="font-display text-sm font-bold text-slate-900 mb-2.5">
              Recent Brain-Dump Notes (Past 7 Days)
            </h3>
            {digest.lamarNotes.length === 0 ? (
              <p className="text-xs text-slate-500">No new notes recorded in the past 7 days.</p>
            ) : (
              <ul className="space-y-3">
                {digest.lamarNotes.map((entry) => (
                  <li
                    key={entry.note.id}
                    className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 text-slate-500">
                      <span className="font-semibold text-slate-900">
                        {entry.projectTitle} &rarr; {entry.itemTitle}
                      </span>
                      <span>{entry.note.author_name}</span>
                    </div>
                    <p className="text-slate-700 mt-1.5 leading-relaxed">{entry.note.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Section 3: Completed Milestones */}
          <section>
            <h3 className="font-display text-sm font-bold text-slate-900 mb-2.5">
              Completed Milestones
            </h3>
            {digest.completedMilestones.length === 0 ? (
              <p className="text-xs text-slate-500">No milestones marked complete in the past 7 days.</p>
            ) : (
              <ul className="space-y-2">
                {digest.completedMilestones.map((m) => (
                  <li key={m.item.id} className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span className="font-medium text-slate-900">{m.item.title}</span>
                    <span className="text-slate-400">({m.projectTitle})</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Structured for Monday 7:00 AM scheduled email delivery
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyPlainText}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copied Digest</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Plain-Text Digest</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
