import type {
  FlowDependencyRecord,
  FlowItemRecord,
  FlowNoteRecord,
} from '../types/schema';
import { evaluateSlaStatus } from './slaEngine';

export interface WeeklyDigestSummary {
  generatedAt: string;
  windowStart: string;
  windowEnd: string;
  lamarNotes: Array<{
    note: FlowNoteRecord;
    projectTitle: string;
    itemTitle: string;
  }>;
  completedMilestones: Array<{
    item: FlowItemRecord;
    projectTitle: string;
  }>;
  atRiskOrBreachedSlas: Array<{
    item: FlowItemRecord;
    projectTitle: string;
    status: 'at_risk' | 'breached';
    detail: string;
    ruleLabel: string;
  }>;
  plainText: string;
}

/**
 * Generates a concise SMS snippet & sms: deep link for One-Tap SMS Update Helper (Segment 3 §3.1).
 */
export function buildSmsUpdateSummary(params: {
  orgName: string;
  actorName: string;
  items: FlowItemRecord[];
  notes: FlowNoteRecord[];
  focusItemId?: string | null;
  recipientPhone?: string | null;
}): { text: string; smsHref: string } {
  const { orgName, actorName, items, notes, focusItemId, recipientPhone } = params;
  const itemsById = new Map(items.map((i) => [i.id, i]));

  const topProjects = items
    .filter((i) => i.depth === 0 && !i.is_completed)
    .sort((a, b) => a.sort_order - b.sort_order)
    .slice(0, 3);

  const relevantNotes = (
    focusItemId
      ? notes.filter((n) => n.item_id === focusItemId || n.project_id === focusItemId)
      : notes
  )
    .slice()
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 3);

  const lines: string[] = [`${orgName} Update (${actorName}):`];

  if (focusItemId && itemsById.has(focusItemId)) {
    const focus = itemsById.get(focusItemId)!;
    lines.push(`Focus: ${focus.title} (Due ${focus.due_date})`);
  } else if (topProjects.length > 0) {
    lines.push(
      `Top Priorities: ${topProjects.map((p, i) => `${i + 1}) ${p.title}`).join(' | ')}`
    );
  }

  if (relevantNotes.length > 0) {
    lines.push('Latest Notes:');
    for (const note of relevantNotes) {
      const target = itemsById.get(note.item_id);
      const label = target ? target.title : 'Workspace';
      const trimmed = note.body.length > 110 ? `${note.body.slice(0, 107)}...` : note.body;
      lines.push(`- [${label}] ${trimmed}`);
    }
  } else {
    lines.push('No new notes recorded yet.');
  }

  const text = lines.join('\n');
  const cleanPhone = (recipientPhone || '').replace(/[^\d+]/g, '');
  const smsHref = cleanPhone
    ? `sms:${cleanPhone}?&body=${encodeURIComponent(text)}`
    : `sms:?&body=${encodeURIComponent(text)}`;

  return { text, smsHref };
}

/**
 * Generates the Weekly Digest Preview summarizing the past 7 days (Segment 3 §3.2).
 */
export function buildWeeklyDigestSummary(params: {
  orgName: string;
  items: FlowItemRecord[];
  dependencies: FlowDependencyRecord[];
  notes: FlowNoteRecord[];
  now?: Date;
}): WeeklyDigestSummary {
  const { orgName, items, dependencies, notes } = params;
  const now = params.now ?? new Date();
  const sevenDaysAgoMs = now.getTime() - 7 * 86400000;
  const itemsById = new Map(items.map((i) => [i.id, i]));

  const resolveProjectTitle = (item: FlowItemRecord): string => {
    let curr: FlowItemRecord | undefined = item;
    let guard = 0;
    while (curr && curr.parent_id && guard < 5) {
      curr = itemsById.get(curr.parent_id);
      guard += 1;
    }
    return curr?.title ?? item.title;
  };

  const lamarNotes = notes
    .filter((n) => {
      const ts = new Date(n.created_at).getTime();
      return !Number.isNaN(ts) && ts >= sevenDaysAgoMs;
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((note) => {
      const item = itemsById.get(note.item_id);
      const project = itemsById.get(note.project_id);
      return {
        note,
        projectTitle: project?.title ?? 'Roadmap Project',
        itemTitle: item?.title ?? project?.title ?? 'Project Note',
      };
    });

  const completedMilestones = items
    .filter((i) => {
      if (!i.is_completed || !i.completed_at) return false;
      const ts = new Date(i.completed_at).getTime();
      return !Number.isNaN(ts) && ts >= sevenDaysAgoMs;
    })
    .sort((a, b) => (b.completed_at ?? '').localeCompare(a.completed_at ?? ''))
    .map((item) => ({
      item,
      projectTitle: resolveProjectTitle(item),
    }));

  const atRiskOrBreachedSlas: WeeklyDigestSummary['atRiskOrBreachedSlas'] = [];
  for (const item of items) {
    if (item.is_completed) continue;
    const evalResult = evaluateSlaStatus(item, now, dependencies, itemsById);
    if (evalResult.status === 'at_risk' || evalResult.status === 'breached') {
      atRiskOrBreachedSlas.push({
        item,
        projectTitle: resolveProjectTitle(item),
        status: evalResult.status,
        detail: evalResult.detail,
        ruleLabel: evalResult.ruleLabel,
      });
    }
  }

  atRiskOrBreachedSlas.sort((a, b) => {
    if (a.status === b.status) return a.item.due_date.localeCompare(b.item.due_date);
    return a.status === 'breached' ? -1 : 1;
  });

  const windowStart = new Date(sevenDaysAgoMs).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  const windowEnd = now.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const plainLines: string[] = [
    `${orgName} — Monday 7:00 AM Weekly Digest (${windowStart} – ${windowEnd})`,
    '',
    `NEW BRAIN-DUMP NOTES (${lamarNotes.length}):`,
    ...(lamarNotes.length > 0
      ? lamarNotes.map(
          (entry) =>
            `• [${entry.projectTitle} > ${entry.itemTitle}] (${entry.note.author_name}): ${entry.note.body}`
        )
      : ['• No new notes logged in the last 7 days.']),
    '',
    `COMPLETED MILESTONES (${completedMilestones.length}):`,
    ...(completedMilestones.length > 0
      ? completedMilestones.map((m) => `• ${m.item.title} (${m.projectTitle})`)
      : ['• No milestones marked completed in the last 7 days.']),
    '',
    `AT-RISK & BREACHED SLAs (${atRiskOrBreachedSlas.length}):`,
    ...(atRiskOrBreachedSlas.length > 0
      ? atRiskOrBreachedSlas.map(
          (s) =>
            `• [${s.status === 'breached' ? 'BREACHED' : 'AT RISK'}] ${s.item.title} — ${s.detail} (${s.ruleLabel})`
        )
      : ['• All active SLAs are currently on track.']),
  ];

  return {
    generatedAt: now.toISOString(),
    windowStart,
    windowEnd,
    lamarNotes,
    completedMilestones,
    atRiskOrBreachedSlas,
    plainText: plainLines.join('\n'),
  };
}
