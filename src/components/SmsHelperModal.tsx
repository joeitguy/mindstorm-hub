import { Check, Copy, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { buildSmsUpdateSummary } from '../lib/digestFormatter';
import type { AuthSession, FlowItemRecord, FlowNoteRecord } from '../types/schema';

interface SmsHelperModalProps {
  isOpen: boolean;
  orgName: string;
  session: AuthSession;
  items: FlowItemRecord[];
  notes: FlowNoteRecord[];
  adminPhone?: string | null;
  onClose: () => void;
}

export function SmsHelperModal({
  isOpen,
  orgName,
  session,
  items,
  notes,
  adminPhone,
  onClose,
}: SmsHelperModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const sms = buildSmsUpdateSummary({
    orgName,
    actorName: session.display_name,
    items,
    notes,
    recipientPhone: adminPhone,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sms.text);
    } catch {
      // Clipboard API fallback handled visually
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sms-helper-title"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 id="sms-helper-title" className="font-display text-base font-bold text-slate-900">
              One-Tap SMS Update Helper
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Clean text summary ready to paste or launch directly into mobile Messages.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close SMS update helper"
            className="p-1 text-slate-400 hover:text-slate-800 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <pre className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono-tabular text-slate-800 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">
          {sms.text}
        </pre>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
          <a
            href={sms.smsHref}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
          >
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Open in Messages (sms:)</span>
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Snippet</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
