import { ShieldAlert, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { FlowItemRecord, SlaRuleConfig, SlaRuleType } from '../types/schema';

interface SlaRuleModalProps {
  item: FlowItemRecord | null;
  onClose: () => void;
  onSave: (itemId: string, rule: SlaRuleConfig) => void;
}

function toDatetimeLocalValue(iso?: string): string {
  if (!iso) {
    const d = new Date(Date.now() + 24 * 3600 * 1000);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}T15:00`;
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`;
}

export function SlaRuleModal({ item, onClose, onSave }: SlaRuleModalProps) {
  const [ruleType, setRuleType] = useState<SlaRuleType>(item?.sla_rule.type ?? 'none');
  const [dailyCutoff, setDailyCutoff] = useState(item?.sla_rule.daily_cutoff_time ?? '15:00');
  const [turnaroundHours, setTurnaroundHours] = useState(
    String(item?.sla_rule.turnaround_hours ?? 24)
  );
  const [hardDeadline, setHardDeadline] = useState(
    toDatetimeLocalValue(item?.sla_rule.hard_deadline_at)
  );
  const [warningMinutes, setWarningMinutes] = useState(
    String(item?.sla_rule.warning_window_minutes ?? 120)
  );

  if (!item) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const warnNum = Math.max(15, Number(warningMinutes) || 120);
    let nextRule: SlaRuleConfig = { type: 'none' };

    if (ruleType === 'daily_cutoff') {
      nextRule = {
        type: 'daily_cutoff',
        daily_cutoff_time: dailyCutoff || '15:00',
        warning_window_minutes: warnNum,
      };
    } else if (ruleType === 'relative_turnaround') {
      nextRule = {
        type: 'relative_turnaround',
        turnaround_hours: Math.max(1, Number(turnaroundHours) || 24),
        warning_window_minutes: warnNum,
      };
    } else if (ruleType === 'hard_deadline') {
      const parsed = hardDeadline ? new Date(hardDeadline) : new Date(Date.now() + 86400000);
      nextRule = {
        type: 'hard_deadline',
        hard_deadline_at: parsed.toISOString(),
        warning_window_minutes: warnNum,
      };
    }

    onSave(item.id, nextRule);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sla-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-2.5 min-w-0">
            <ShieldAlert className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <h2 id="sla-modal-title" className="font-display text-base font-bold text-slate-900">
                Configure SLA Rule
              </h2>
              <p className="text-xs text-slate-500 truncate mt-0.5">{item.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close SLA configuration modal"
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="sla-rule-type" className="block text-xs font-semibold text-slate-700 mb-1.5">
              SLA Rule Type
            </label>
            <select
              id="sla-rule-type"
              value={ruleType}
              onChange={(e) => setRuleType(e.target.value as SlaRuleType)}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
            >
              <option value="none">No SLA Rule (Standard Due Date)</option>
              <option value="daily_cutoff">Daily Cutoff (e.g., 3:00 PM Carrier Pickup)</option>
              <option value="relative_turnaround">Relative Turnaround (e.g., 24h Escalation)</option>
              <option value="hard_deadline">Hard Deadline (Strict Date &amp; Time)</option>
            </select>
          </div>

          {ruleType === 'daily_cutoff' && (
            <div>
              <label htmlFor="sla-daily-cutoff" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Recurring Daily Cutoff Time (24h)
              </label>
              <input
                id="sla-daily-cutoff"
                type="time"
                value={dailyCutoff}
                onChange={(e) => setDailyCutoff(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-xl"
              />
            </div>
          )}

          {ruleType === 'relative_turnaround' && (
            <div>
              <label htmlFor="sla-turnaround-hours" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Target Turnaround Duration (Hours)
              </label>
              <input
                id="sla-turnaround-hours"
                type="number"
                min={1}
                max={720}
                value={turnaroundHours}
                onChange={(e) => setTurnaroundHours(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-xl"
              />
            </div>
          )}

          {ruleType === 'hard_deadline' && (
            <div>
              <label htmlFor="sla-hard-deadline" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Hard Deadline Date &amp; Time
              </label>
              <input
                id="sla-hard-deadline"
                type="datetime-local"
                value={hardDeadline}
                onChange={(e) => setHardDeadline(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-xl"
              />
            </div>
          )}

          {ruleType !== 'none' && (
            <div>
              <label htmlFor="sla-warning-mins" className="block text-xs font-semibold text-slate-700 mb-1.5">
                At-Risk Warning Window (Minutes Prior)
              </label>
              <input
                id="sla-warning-mins"
                type="number"
                min={15}
                max={2880}
                value={warningMinutes}
                onChange={(e) => setWarningMinutes(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-xl"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Default 120 minutes (2 hours prior) shifts the indicator to Amber (At Risk).
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Save SLA Rule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
