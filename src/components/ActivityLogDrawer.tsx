import { History, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ActivityLogRecord } from '../types/schema';

interface ActivityLogDrawerProps {
  isOpen: boolean;
  logs: ActivityLogRecord[];
  onClose: () => void;
}

function formatLogTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function ActivityLogDrawer({ isOpen, logs, onClose }: ActivityLogDrawerProps) {
  const [moduleFilter, setModuleFilter] = useState<'all' | 'flowsla' | 'core'>('all');

  const filtered = useMemo(() => {
    if (moduleFilter === 'all') return logs;
    return logs.filter((l) => l.module === moduleFilter);
  }, [logs, moduleFilter]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-log-title"
    >
      <div className="w-full max-w-md bg-white h-full border-l border-slate-200 flex flex-col shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-slate-700" aria-hidden="true" />
            <div>
              <h2 id="activity-log-title" className="font-display text-base font-bold text-slate-900">
                Immutable Activity Log
              </h2>
              <p className="text-[11px] text-slate-500">
                Append-only workspace audit trail ({logs.length} records)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close activity log drawer"
            className="p-1.5 text-slate-400 hover:text-slate-900 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Module Filter */}
        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5">
          {(['all', 'flowsla', 'core'] as const).map((mod) => (
            <button
              key={mod}
              type="button"
              onClick={() => setModuleFilter(mod)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                moduleFilter === mod
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {mod === 'all' ? 'All Modules' : mod === 'flowsla' ? 'FlowSLA' : 'Portal Core'}
            </button>
          ))}
        </div>

        {/* Audit Feed */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No audit records match this filter.
            </div>
          ) : (
            filtered.map((entry) => (
              <div key={entry.id} className="px-5 py-3.5">
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-900">
                    {entry.actor_name}
                    <span className="mx-1.5 font-normal text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-normal text-slate-500">
                      {entry.module} / {entry.action.replace(/_/g, ' ')}
                    </span>
                  </span>
                  <time dateTime={entry.created_at} className="font-mono-tabular shrink-0">
                    {formatLogTime(entry.created_at)}
                  </time>
                </div>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed">{entry.summary}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
