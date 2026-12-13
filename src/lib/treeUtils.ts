import type { FlowDependencyRecord, FlowItemDepth, FlowItemRecord } from '../types/schema';

/** Parse YYYY-MM-DD safely as UTC midnight ms to avoid DST drift in timeline math */
export function parseIsoDateToUtcMs(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

export function formatUtcMsToIsoDate(ms: number): string {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysToIsoDate(isoDate: string, deltaDays: number): string {
  const ms = parseIsoDateToUtcMs(isoDate) + deltaDays * 86400000;
  return formatUtcMsToIsoDate(ms);
}

export function diffIsoDays(startIso: string, endIso: string): number {
  return Math.round((parseIsoDateToUtcMs(endIso) - parseIsoDateToUtcMs(startIso)) / 86400000);
}

/**
 * Returns the top-level Project ID (depth 0) that owns any given item ID.
 */
export function getRootProjectId(
  itemId: string,
  itemsById: Map<string, FlowItemRecord>
): string {
  let curr = itemsById.get(itemId);
  let safety = 0;
  while (curr && curr.parent_id && safety < 5) {
    const parent = itemsById.get(curr.parent_id);
    if (!parent) break;
    curr = parent;
    safety += 1;
  }
  return curr ? curr.id : itemId;
}

/**
 * Enforces strict 3-level nesting: Project (0) -> Task (1) -> Sub-task (2).
 * Returns null if parent is already at depth 2.
 */
export function getChildDepth(parentDepth: FlowItemDepth | null): FlowItemDepth | null {
  if (parentDepth === null) return 0;
  if (parentDepth === 0) return 1;
  if (parentDepth === 1) return 2;
  return null;
}

/**
 * Builds ordered flat list of visible rows respecting expanded/collapsed branches.
 */
export function buildVisibleTreeRows(
  items: FlowItemRecord[],
  collapsedIds: Set<string>,
  allowedIds?: Set<string>
): FlowItemRecord[] {
  const childrenByParent = new Map<string | null, FlowItemRecord[]>();
  for (const item of items) {
    if (allowedIds && !allowedIds.has(item.id)) continue;
    const list = childrenByParent.get(item.parent_id) ?? [];
    list.push(item);
    childrenByParent.set(item.parent_id, list);
  }
  for (const list of childrenByParent.values()) {
    list.sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at));
  }

  const ordered: FlowItemRecord[] = [];
  const walk = (parentId: string | null) => {
    const kids = childrenByParent.get(parentId) ?? [];
    for (const child of kids) {
      ordered.push(child);
      if (!collapsedIds.has(child.id)) {
        walk(child.id);
      }
    }
  };
  walk(null);
  return ordered;
}

/**
 * Collects itemId and all descendant item IDs for clean cascading deletion.
 */
export function collectSubtreeIds(items: FlowItemRecord[], rootId: string): Set<string> {
  const result = new Set<string>([rootId]);
  let added = true;
  while (added) {
    added = false;
    for (const item of items) {
      if (item.parent_id && result.has(item.parent_id) && !result.has(item.id)) {
        result.add(item.id);
        added = true;
      }
    }
  }
  return result;
}

/**
 * Reorders an item up or down among its siblings (same parent_id), normalizing sort_order.
 */
export function reorderSiblingItem(
  items: FlowItemRecord[],
  itemId: string,
  direction: 'up' | 'down'
): { items: FlowItemRecord[]; moved: boolean } {
  const target = items.find((i) => i.id === itemId);
  if (!target) return { items, moved: false };

  const siblings = items
    .filter((i) => i.parent_id === target.parent_id)
    .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at));

  const idx = siblings.findIndex((s) => s.id === itemId);
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (idx < 0 || swapIdx < 0 || swapIdx >= siblings.length) {
    return { items, moved: false };
  }

  const reordered = [...siblings];
  const [removed] = reordered.splice(idx, 1);
  reordered.splice(swapIdx, 0, removed);

  const orderMap = new Map<string, number>();
  reordered.forEach((sib, index) => orderMap.set(sib.id, index));

  return {
    moved: true,
    items: items.map((item) =>
      orderMap.has(item.id) ? { ...item, sort_order: orderMap.get(item.id)! } : item
    ),
  };
}

/**
 * Detects whether adding predecessorId -> successorId would create a cycle.
 */
export function wouldCreateDependencyCycle(
  dependencies: FlowDependencyRecord[],
  predecessorId: string,
  successorId: string
): boolean {
  if (predecessorId === successorId) return true;
  const adj = new Map<string, string[]>();
  for (const dep of dependencies) {
    const next = adj.get(dep.predecessor_id) ?? [];
    next.push(dep.successor_id);
    adj.set(dep.predecessor_id, next);
  }
  // BFS from successorId to see if predecessorId is reachable
  const visited = new Set<string>([successorId]);
  const queue = [successorId];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr === predecessorId) return true;
    for (const neighbor of adj.get(curr) ?? []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }
  return false;
}

/**
 * Updates an item's dates, and if autoCascade is true, transitively pushes
 * dependent Finish-to-Start downstream tasks forward so successor.start_date >= predecessor.due_date.
 */
export function applyDateUpdateWithCascade(
  items: FlowItemRecord[],
  dependencies: FlowDependencyRecord[],
  changedItemId: string,
  newStartDate: string,
  newDueDate: string,
  autoCascade: boolean,
  updatedAt: string = new Date().toISOString()
): { items: FlowItemRecord[]; cascadedIds: string[] } {
  const safeDue =
    parseIsoDateToUtcMs(newDueDate) < parseIsoDateToUtcMs(newStartDate)
      ? newStartDate
      : newDueDate;

  const map = new Map<string, FlowItemRecord>();
  for (const item of items) {
    map.set(
      item.id,
      item.id === changedItemId
        ? { ...item, start_date: newStartDate, due_date: safeDue, updated_at: updatedAt }
        : { ...item }
    );
  }

  const cascadedIds: string[] = [];

  if (autoCascade) {
    const queue = [changedItemId];
    const safetyVisited = new Map<string, number>();

    while (queue.length > 0) {
      const predId = queue.shift()!;
      const pred = map.get(predId);
      if (!pred) continue;

      const outgoing = dependencies.filter((d) => d.predecessor_id === predId);
      for (const dep of outgoing) {
        const succ = map.get(dep.successor_id);
        if (!succ) continue;

        const predDueMs = parseIsoDateToUtcMs(pred.due_date);
        const succStartMs = parseIsoDateToUtcMs(succ.start_date);

        // Finish-to-Start: successor must start on or after predecessor due date
        if (succStartMs < predDueMs) {
          const shiftDays = Math.round((predDueMs - succStartMs) / 86400000);
          const shiftedStart = addDaysToIsoDate(succ.start_date, shiftDays);
          const shiftedDue = addDaysToIsoDate(succ.due_date, shiftDays);

          map.set(succ.id, {
            ...succ,
            start_date: shiftedStart,
            due_date: shiftedDue,
            updated_at: updatedAt,
          });

          if (!cascadedIds.includes(succ.id)) {
            cascadedIds.push(succ.id);
          }

          const count = (safetyVisited.get(succ.id) ?? 0) + 1;
          if (count < 20) {
            safetyVisited.set(succ.id, count);
            queue.push(succ.id);
          }
        }
      }
    }
  }

  return {
    items: items.map((item) => map.get(item.id)!),
    cascadedIds,
  };
}

/**
 * Returns the set of dependency IDs and successor item IDs that currently have
 * Finish-to-Start schedule overlaps (successor starts before predecessor finishes).
 */
export function detectScheduleConflicts(
  items: FlowItemRecord[],
  dependencies: FlowDependencyRecord[]
): { conflictingDependencyIds: Set<string>; conflictingItemIds: Set<string> } {
  const byId = new Map(items.map((i) => [i.id, i]));
  const conflictingDependencyIds = new Set<string>();
  const conflictingItemIds = new Set<string>();

  for (const dep of dependencies) {
    const pred = byId.get(dep.predecessor_id);
    const succ = byId.get(dep.successor_id);
    if (!pred || !succ) continue;
    if (parseIsoDateToUtcMs(succ.start_date) < parseIsoDateToUtcMs(pred.due_date)) {
      conflictingDependencyIds.add(dep.id);
      conflictingItemIds.add(succ.id);
    }
  }

  return { conflictingDependencyIds, conflictingItemIds };
}
