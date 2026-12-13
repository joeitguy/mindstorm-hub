import type {
  FlowDependencyRecord,
  FlowItemRecord,
  SlaRuleConfig,
  SlaStatus,
} from '../types/schema';

export interface SlaEvaluation {
  status: SlaStatus;
  label: string;
  detail: string;
  ruleLabel: string;
}

/**
 * Formats 24-hour HH:MM into clean 12-hour label (e.g. "15:00" -> "3:00 PM").
 */
export function formatCutoffTime(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function describeSlaRule(rule: SlaRuleConfig): string {
  switch (rule.type) {
    case 'daily_cutoff':
      return `Daily Cutoff ${formatCutoffTime(rule.daily_cutoff_time || '15:00')}`;
    case 'relative_turnaround':
      return `${rule.turnaround_hours ?? 24}h Turnaround`;
    case 'hard_deadline': {
      if (!rule.hard_deadline_at) return 'Hard Deadline';
      const d = new Date(rule.hard_deadline_at);
      if (Number.isNaN(d.getTime())) return 'Hard Deadline';
      return `Deadline ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    }
    default:
      return 'No SLA Rule';
  }
}

/**
 * Deterministically evaluates an item's SLA status against `now`.
 * Supports all 3 Segment 2 §2.4 rules: Daily Cutoff, Relative Turnaround, Hard Deadline.
 */
export function evaluateSlaStatus(
  item: FlowItemRecord,
  now: Date = new Date(),
  dependencies: FlowDependencyRecord[] = [],
  itemsById: Map<string, FlowItemRecord> = new Map()
): SlaEvaluation {
  const rule = item.sla_rule;
  const ruleLabel = describeSlaRule(rule);

  if (item.is_completed) {
    return {
      status: 'completed',
      label: 'Done',
      detail: rule.type === 'none' ? 'Completed' : `${ruleLabel} met`,
      ruleLabel,
    };
  }

  if (!rule || rule.type === 'none') {
    // Still check if due_date has passed for lightweight visibility
    const dueEnd = parseLocalDateEndOfDay(item.due_date);
    if (dueEnd && now.getTime() > dueEnd.getTime()) {
      return {
        status: 'breached',
        label: 'Breached',
        detail: `Past due date (${item.due_date})`,
        ruleLabel: 'Due Date',
      };
    }
    return {
      status: 'on_track',
      label: 'On Track',
      detail: `Due ${item.due_date}`,
      ruleLabel: 'Standard',
    };
  }

  if (rule.type === 'daily_cutoff') {
    const [hours, minutes] = (rule.daily_cutoff_time || '15:00').split(':').map(Number);
    const warnMins = rule.warning_window_minutes ?? 120;
    const cutoffToday = new Date(now);
    cutoffToday.setHours(Number.isNaN(hours) ? 15 : hours, Number.isNaN(minutes) ? 0 : minutes, 0, 0);

    const diffMs = cutoffToday.getTime() - now.getTime();
    const diffMins = Math.round(diffMs / 60000);

    if (diffMs < 0) {
      return {
        status: 'breached',
        label: 'Breached',
        detail: `Missed ${formatCutoffTime(rule.daily_cutoff_time || '15:00')} cutoff`,
        ruleLabel,
      };
    }
    if (diffMins <= warnMins) {
      return {
        status: 'at_risk',
        label: 'At Risk',
        detail: `${formatMinutesRemaining(diffMins)} until ${formatCutoffTime(rule.daily_cutoff_time || '15:00')}`,
        ruleLabel,
      };
    }
    return {
      status: 'on_track',
      label: 'On Track',
      detail: `${formatMinutesRemaining(diffMins)} before cutoff`,
      ruleLabel,
    };
  }

  if (rule.type === 'relative_turnaround') {
    const targetHours = rule.turnaround_hours ?? 24;
    const warnMins = rule.warning_window_minutes ?? Math.min(240, Math.round(targetHours * 60 * 0.25));

    // Anchor timestamp: latest completed predecessor if one exists, otherwise task created_at
    let anchorMs = new Date(item.created_at).getTime();
    const preds = dependencies.filter((d) => d.successor_id === item.id);
    for (const dep of preds) {
      const predItem = itemsById.get(dep.predecessor_id);
      if (predItem?.completed_at) {
        const compMs = new Date(predItem.completed_at).getTime();
        if (!Number.isNaN(compMs) && compMs > anchorMs) {
          anchorMs = compMs;
        }
      }
    }

    const deadlineMs = anchorMs + targetHours * 3600 * 1000;
    const diffMs = deadlineMs - now.getTime();
    const diffMins = Math.round(diffMs / 60000);

    if (diffMs < 0) {
      const overHours = Math.max(1, Math.round(Math.abs(diffMins) / 60));
      return {
        status: 'breached',
        label: 'Breached',
        detail: `Exceeded ${targetHours}h turnaround (+${overHours}h)`,
        ruleLabel,
      };
    }
    if (diffMins <= warnMins) {
      return {
        status: 'at_risk',
        label: 'At Risk',
        detail: `${formatMinutesRemaining(diffMins)} left in ${targetHours}h window`,
        ruleLabel,
      };
    }
    return {
      status: 'on_track',
      label: 'On Track',
      detail: `${formatMinutesRemaining(diffMins)} remaining`,
      ruleLabel,
    };
  }

  if (rule.type === 'hard_deadline') {
    const targetMs = rule.hard_deadline_at
      ? new Date(rule.hard_deadline_at).getTime()
      : parseLocalDateEndOfDay(item.due_date)?.getTime() ?? now.getTime() + 86400000;
    const warnMins = rule.warning_window_minutes ?? 120;
    const diffMs = targetMs - now.getTime();
    const diffMins = Math.round(diffMs / 60000);

    if (diffMs < 0) {
      const overHours = Math.max(1, Math.round(Math.abs(diffMins) / 60));
      return {
        status: 'breached',
        label: 'Breached',
        detail: `Overdue by ${overHours >= 24 ? `${Math.round(overHours / 24)}d` : `${overHours}h`}`,
        ruleLabel,
      };
    }
    if (diffMins <= warnMins) {
      return {
        status: 'at_risk',
        label: 'At Risk',
        detail: `${formatMinutesRemaining(diffMins)} until hard deadline`,
        ruleLabel,
      };
    }
    return {
      status: 'on_track',
      label: 'On Track',
      detail: `Due ${formatMinutesRemaining(diffMins)} from now`,
      ruleLabel,
    };
  }

  return {
    status: 'on_track',
    label: 'On Track',
    detail: `Due ${item.due_date}`,
    ruleLabel,
  };
}

function parseLocalDateEndOfDay(isoDate: string): Date | null {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2], 23, 59, 59, 999);
}

function formatMinutesRemaining(mins: number): string {
  if (mins < 60) return `${Math.max(1, mins)}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 48) {
    const remM = mins % 60;
    return remM > 0 ? `${hrs}h ${remM}m` : `${hrs}h`;
  }
  const days = Math.round(hrs / 24);
  return `${days}d`;
}
