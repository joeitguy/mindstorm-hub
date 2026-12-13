import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Columns2,
  Copy,
  Link2,
  MessageSquareText,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { evaluateSlaStatus } from '../lib/slaEngine';
import { buildVisibleTreeRows, detectScheduleConflicts } from '../lib/treeUtils';
import type {
  AuthSession,
  FlowDependencyRecord,
  FlowItemRecord,
  FlowNoteRecord,
  SlaRuleConfig,
} from '../types/schema';
import { SlaRuleModal } from './SlaRuleModal';
import { TIMELINE_ROW_HEIGHT, TimelineCanvas } from './TimelineCanvas';

type SlaFilter = 'all' | 'at_risk' | 'breached';

interface FlowSlaWorkspaceProps {
  session: AuthSession;
  items: FlowItemRecord[];
  dependencies: FlowDependencyRecord[];
  notes: FlowNoteRecord[];
  autoCascade: boolean;
  accentHex: string;
  highlightedItemId: string | null;
  onCreateItem: (parentId: string | null, title: string) => void;
  onRenameItem: (itemId: string, newTitle: string) => void;
  onToggleComplete: (itemId: string) => void;
  onReorderItem: (itemId: string, direction: 'up' | 'down') => void;
  onUpdateDates: (itemId: string, startDate: string, dueDate: string) => void;
  onUpdateSla: (itemId: string, rule: SlaRuleConfig) => void;
  onDeleteItem: (itemId: string) => void;
  onToggleAutoCascade: (enabled: boolean) => void;
  onAddDependency: (predecessorId: string, successorId: string) => string | undefined;
  onDeleteDependency: (dependencyId: string) => void;
  onOpenNoteDrawer: (itemId: string) => void;
  onOpenSmsHelper: () => void;
}

export function FlowSlaWorkspace({
  session,
  items,
  dependencies,
  notes,
  autoCascade,
  accentHex,
  highlightedItemId,
  onCreateItem,
  onRenameItem,
  onToggleComplete,
  onReorderItem,
  onUpdateDates,
  onUpdateSla,
  onDeleteItem,
  onToggleAutoCascade,
  onAddDependency,
  onDeleteDependency,
  onOpenNoteDrawer,
  onOpenSmsHelper,
}: FlowSlaWorkspaceProps) {
  const isAdmin = session.role === 'admin';
  const [showTimeline, setShowTimeline] = useState<boolean>(isAdmin);
  const [slaFilter, setSlaFilter] = useState<SlaFilter>('all');
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());

  // Inline quick-add states
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [addingUnderParentId, setAddingUnderParentId] = useState<string | null>(null);
  const [childDraftTitle, setChildDraftTitle] = useState('');

  // Inline rename states
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [editingTitleValue, setEditingTitleValue] = useState('');

  // Confirmation & configuration dialogs
  const [deleteTarget, setDeleteTarget] = useState<FlowItemRecord | null>(null);
  const [slaEditItem, setSlaEditItem] = useState<FlowItemRecord | null>(null);
  const [linkNotice, setLinkNotice] = useState<string | null>(null);

  // Reset timeline default whenever user role changes (Lamar -> clean brain-dump, Admin -> full split-screen)
  useEffect(() => {
    setShowTimeline(session.role === 'admin');
  }, [session.role]);

  // Ensure highlighted item path is expanded when jumping from #notes-rollup
  useEffect(() => {
    if (!highlightedItemId) return;
    const byId = new Map(items.map((i) => [i.id, i]));
    const ancestors: string[] = [];
    let curr = byId.get(highlightedItemId);
    while (curr && curr.parent_id) {
      ancestors.push(curr.parent_id);
      curr = byId.get(curr.parent_id);
    }
    if (ancestors.length > 0) {
      setCollapsedIds((prev) => {
        const next = new Set(prev);
        ancestors.forEach((id) => next.delete(id));
        return next;
      });
    }
  }, [highlightedItemId, items]);

  const itemsById = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const now = new Date();

  const evaluations = useMemo(() => {
    const map = new Map<string, ReturnType<typeof evaluateSlaStatus>>();
    for (const item of items) {
      map.set(item.id, evaluateSlaStatus(item, now, dependencies, itemsById));
    }
    return map;
  }, [items, dependencies, itemsById]);

  const slaCounts = useMemo(() => {
    let atRisk = 0;
    let breached = 0;
    for (const item of items) {
      const ev = evaluations.get(item.id);
      if (ev?.status === 'at_risk') atRisk += 1;
      if (ev?.status === 'breached') breached += 1;
    }
    return { all: items.length, atRisk, breached };
  }, [items, evaluations]);

  const allowedIds = useMemo(() => {
    if (slaFilter === 'all') return undefined;
    const matched = new Set<string>();
    for (const item of items) {
      const ev = evaluations.get(item.id);
      if (ev?.status === slaFilter) {
        matched.add(item.id);
        // Keep ancestor chain visible so hierarchy stays clear
        let parentId = item.parent_id;
        while (parentId) {
          matched.add(parentId);
          parentId = itemsById.get(parentId)?.parent_id ?? null;
        }
      }
    }
    return matched;
  }, [slaFilter, items, evaluations, itemsById]);

  const visibleRows = useMemo(
    () => buildVisibleTreeRows(items, collapsedIds, allowedIds),
    [items, collapsedIds, allowedIds]
  );

  const childrenCountById = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      if (item.parent_id) {
        counts.set(item.parent_id, (counts.get(item.parent_id) ?? 0) + 1);
      }
    }
    return counts;
  }, [items]);

  const noteCountByItemId = useMemo(() => {
    const counts = new Map<string, number>();
    for (const note of notes) {
      counts.set(note.item_id, (counts.get(note.item_id) ?? 0) + 1);
    }
    return counts;
  }, [notes]);

  const siblingBoundsById = useMemo(() => {
    const groups = new Map<string | null, FlowItemRecord[]>();
    for (const item of items) {
      const list = groups.get(item.parent_id) ?? [];
      list.push(item);
      groups.set(item.parent_id, list);
    }
    const bounds = new Map<string, { isFirst: boolean; isLast: boolean }>();
    for (const list of groups.values()) {
      list.sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at));
      list.forEach((item, idx) => {
        bounds.set(item.id, { isFirst: idx === 0, isLast: idx === list.length - 1 });
      });
    }
    return bounds;
  }, [items]);

  const { conflictingItemIds } = useMemo(
    () => detectScheduleConflicts(items, dependencies),
    [items, dependencies]
  );

  const toggleCollapse = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAddProject = (e: FormEvent) => {
    e.preventDefault();
    if (!newProjectTitle.trim()) return;
    onCreateItem(null, newProjectTitle.trim());
    setNewProjectTitle('');
  };

  const handleAddChildSubmit = (e: FormEvent, parentId: string) => {
    e.preventDefault();
    if (!childDraftTitle.trim()) return;
    onCreateItem(parentId, childDraftTitle.trim());
    setChildDraftTitle('');
    setAddingUnderParentId(null);
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      next.delete(parentId);
      return next;
    });
  };

  const commitInlineRename = (itemId: string) => {
    if (editingTitleValue.trim()) {
      onRenameItem(itemId, editingTitleValue.trim());
    }
    setEditingTitleId(null);
  };

  const handleDependencyLink = (predId: string, succId: string) => {
    const err = onAddDependency(predId, succId);
    if (err) {
      setLinkNotice(err);
      window.setTimeout(() => setLinkNotice(null), 3500);
    } else {
      setLinkNotice('Finish-to-Start dependency created.');
      window.setTimeout(() => setLinkNotice(null), 2500);
    }
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
      {/* Workspace Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-slate-500">
            FlowSLA <span aria-hidden="true">·</span>{' '}
            {isAdmin && showTimeline
              ? 'Full Split-Screen Control Mode'
              : 'Priority & Brain-Dump Mode'}
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
            Roadmap &amp; Projects
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* SLA Status Filter Segmented Bar */}
          {(isAdmin || showTimeline) && (
            <div
              role="group"
              aria-label="Filter items by SLA status"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl"
            >
              <button
                type="button"
                onClick={() => setSlaFilter('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  slaFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({slaCounts.all})
              </button>
              <button
                type="button"
                onClick={() => setSlaFilter('at_risk')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  slaFilter === 'at_risk'
                    ? 'bg-white text-amber-700 shadow-xs'
                    : 'text-slate-600 hover:text-amber-700'
                }`}
              >
                At Risk ({slaCounts.atRisk})
              </button>
              <button
                type="button"
                onClick={() => setSlaFilter('breached')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  slaFilter === 'breached'
                    ? 'bg-white text-rose-700 shadow-xs'
                    : 'text-slate-600 hover:text-rose-700'
                }`}
              >
                Breached ({slaCounts.breached})
              </button>
            </div>
          )}

          {/* Auto-Cascade Toggle (visible when timeline is open & Admin) */}
          {isAdmin && showTimeline && (
            <button
              type="button"
              onClick={() => onToggleAutoCascade(!autoCascade)}
              aria-pressed={autoCascade}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoCascade
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Auto-Cascade: {autoCascade ? 'ON' : 'OFF'}</span>
            </button>
          )}

          {/* Show / Hide Timeline Toggle */}
          <button
            type="button"
            onClick={() => setShowTimeline((v) => !v)}
            aria-pressed={showTimeline}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showTimeline
                ? 'bg-slate-100 text-slate-900 border-slate-300'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showTimeline ? 'Hide Timeline' : 'Show Timeline'}</span>
          </button>

          {/* One-Tap SMS Update Helper */}
          <button
            type="button"
            onClick={onOpenSmsHelper}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-xl hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            style={{ backgroundColor: accentHex }}
          >
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Copy Update Summary for Text</span>
          </button>
        </div>
      </div>

      {/* Inline Quick-Add Top-Level Project Bar */}
      <form
        onSubmit={handleAddProject}
        className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
      >
        <label htmlFor="quick-add-project" className="sr-only">
          Add new roadmap project
        </label>
        <input
          id="quick-add-project"
          type="text"
          value={newProjectTitle}
          onChange={(e) => setNewProjectTitle(e.target.value)}
          placeholder="Quick-add a new Project to the roadmap (press Enter)..."
          className="flex-1 px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Project</span>
        </button>
      </form>

      {linkNotice && (
        <div
          role="status"
          className="mt-3 px-3.5 py-2 text-xs font-medium bg-slate-900 text-white rounded-xl inline-flex items-center gap-2"
        >
          <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{linkNotice}</span>
        </div>
      )}

      {/* Main Workspace: Split-Screen (Admin / Timeline ON) OR Focused Brain-Dump (Lamar Default) */}
      <div
        className={`mt-5 bg-white border border-slate-200 rounded-2xl overflow-hidden ${
          showTimeline ? 'grid grid-cols-1 xl:grid-cols-12' : ''
        }`}
      >
        {/* LEFT PANE: 3-Level Nested Hierarchy Tree */}
        <section
          aria-label="Project and task hierarchy"
          className={showTimeline ? 'xl:col-span-7 border-b xl:border-b-0 xl:border-r border-slate-200 min-w-0' : 'w-full'}
        >
          {/* Left Header (44px height synced with Timeline Header) */}
          <div className="h-11 px-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Project &rarr; Task &rarr; Sub-task</span>
            <span className="hidden sm:inline">
              {showTimeline ? 'Due · Notes · SLA' : 'Priority · Due · Notes'}
            </span>
          </div>

          {visibleRows.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-900">
                {slaFilter === 'all'
                  ? 'No projects in FlowSLA yet.'
                  : `No items currently match the "${slaFilter === 'at_risk' ? 'At Risk' : 'Breached'}" SLA filter.`}
              </p>
              {slaFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSlaFilter('all')}
                  className="mt-3 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Show All Items
                </button>
              )}
            </div>
          ) : (
            <div role="list" aria-label="FlowSLA rows">
              {visibleRows.map((row) => {
                const hasChildren = (childrenCountById.get(row.id) ?? 0) > 0;
                const isCollapsed = collapsedIds.has(row.id);
                const noteCount = noteCountByItemId.get(row.id) ?? 0;
                const sla = evaluations.get(row.id);
                const siblingBounds = siblingBoundsById.get(row.id) ?? {
                  isFirst: true,
                  isLast: true,
                };
                const isEditing = editingTitleId === row.id;
                const isHighlighted = highlightedItemId === row.id;
                const hasConflict = conflictingItemIds.has(row.id);

                const indentClass =
                  row.depth === 0
                    ? 'pl-3'
                    : row.depth === 1
                    ? 'pl-6 sm:pl-8'
                    : 'pl-10 sm:pl-14';

                return (
                  <div key={row.id} role="listitem">
                    <div
                      style={showTimeline ? { height: `${TIMELINE_ROW_HEIGHT}px` } : undefined}
                      className={`group flex ${
                        showTimeline
                          ? 'flex-row items-center py-0'
                          : 'flex-col sm:flex-row sm:items-center py-2.5 gap-y-2'
                      } justify-between gap-x-2 pr-3 ${indentClass} border-b border-slate-100 transition-colors ${
                        isHighlighted
                          ? 'bg-pink-50/80'
                          : row.depth === 0
                          ? 'bg-slate-50/50 hover:bg-slate-50'
                          : 'bg-white hover:bg-slate-50/70'
                      }`}
                    >
                      {/* Left portion: caret, checkbox, title */}
                      <div className="flex items-center gap-2 min-w-0 flex-1 w-full sm:w-auto">
                        {hasChildren ? (
                          <button
                            type="button"
                            onClick={() => toggleCollapse(row.id)}
                            aria-expanded={!isCollapsed}
                            aria-label={`${isCollapsed ? 'Expand' : 'Collapse'} ${row.title}`}
                            className="p-0.5 text-slate-400 hover:text-slate-900 rounded cursor-pointer shrink-0"
                          >
                            {isCollapsed ? (
                              <ChevronRight className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        ) : (
                          <span className="w-5 shrink-0" aria-hidden="true" />
                        )}

                        <button
                          type="button"
                          onClick={() => onToggleComplete(row.id)}
                          aria-label={`Mark "${row.title}" as ${
                            row.is_completed ? 'incomplete' : 'complete'
                          }`}
                          aria-pressed={row.is_completed}
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                            row.is_completed
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 bg-white hover:border-slate-600'
                          }`}
                        >
                          {row.is_completed && <Check className="w-3 h-3" aria-hidden="true" />}
                        </button>

                        {isEditing ? (
                          <input
                            type="text"
                            aria-label={`Rename ${row.title}`}
                            value={editingTitleValue}
                            autoFocus
                            onChange={(e) => setEditingTitleValue(e.target.value)}
                            onBlur={() => commitInlineRename(row.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitInlineRename(row.id);
                              if (e.key === 'Escape') setEditingTitleId(null);
                            }}
                            className="flex-1 min-w-0 px-2 py-0.5 text-sm bg-white border border-slate-900 rounded focus:outline-none"
                          />
                        ) : (
                          <button
                            type="button"
                            onDoubleClick={() => {
                              setEditingTitleId(row.id);
                              setEditingTitleValue(row.title);
                            }}
                            onClick={() => {
                              if (!isAdmin && !showTimeline) {
                                onOpenNoteDrawer(row.id);
                              }
                            }}
                            title={`${row.title} — Double-click to rename inline`}
                            className={`text-left min-w-0 flex-1 text-sm cursor-pointer ${
                              showTimeline ? 'truncate' : 'leading-snug sm:truncate'
                            } ${
                              row.depth === 0
                                ? 'font-display font-bold text-slate-900'
                                : row.depth === 1
                                ? 'font-medium text-slate-800'
                                : 'text-slate-600'
                            } ${row.is_completed ? 'line-through text-slate-400' : ''}`}
                          >
                            {row.title}
                          </button>
                        )}
                      </div>

                      {/* Right portion: inline actions + metadata */}
                      <div
                        className={`flex items-center gap-1 shrink-0 ${
                          showTimeline ? '' : 'pl-7 sm:pl-0 justify-between sm:justify-end w-full sm:w-auto'
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          {/* Add child button (+ Task for depth 0, + Sub-task for depth 1) */}
                          {row.depth < 2 && (
                            <button
                              type="button"
                              onClick={() => {
                                setAddingUnderParentId(
                                  addingUnderParentId === row.id ? null : row.id
                                );
                                setChildDraftTitle('');
                              }}
                              aria-label={`Add ${row.depth === 0 ? 'Task' : 'Sub-task'} under ${row.title}`}
                              className="px-1.5 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-950 hover:bg-slate-200/70 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              + {row.depth === 0 ? 'Task' : 'Sub-task'}
                            </button>
                          )}

                          {/* Explicit Priority Reorder Buttons */}
                          <div className="flex items-center">
                            <button
                              type="button"
                              disabled={siblingBounds.isFirst}
                              onClick={() => onReorderItem(row.id, 'up')}
                              aria-label={`Move "${row.title}" up`}
                              className="p-1 text-slate-400 hover:text-slate-900 disabled:opacity-25 rounded cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={siblingBounds.isLast}
                              onClick={() => onReorderItem(row.id, 'down')}
                              aria-label={`Move "${row.title}" down`}
                              className="p-1 text-slate-400 hover:text-slate-900 disabled:opacity-25 rounded cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {/* Inline Due Date Picker */}
                          <input
                            type="date"
                            aria-label={`Due date for ${row.title}`}
                            value={row.due_date}
                            onChange={(e) => {
                              if (e.target.value) {
                                onUpdateDates(row.id, row.start_date, e.target.value);
                              }
                            }}
                            className="hidden sm:block w-[104px] px-1 py-0.5 text-[11px] font-mono-tabular text-slate-600 bg-transparent hover:bg-slate-100 border border-transparent hover:border-slate-200 rounded cursor-pointer"
                          />

                          {/* Clickable Note Count Badge */}
                          <button
                            type="button"
                            onClick={() => onOpenNoteDrawer(row.id)}
                            aria-label={`Open notes for "${row.title}" (${noteCount} notes)`}
                            className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                              noteCount > 0
                                ? 'text-slate-900 bg-slate-100 hover:bg-slate-200'
                                : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <MessageSquareText className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{noteCount}</span>
                          </button>

                          {/* SLA Status Indicator (clickable for Admin to edit rule) */}
                          {(isAdmin || showTimeline) && sla && (
                            <button
                              type="button"
                              disabled={!isAdmin}
                              onClick={() => isAdmin && setSlaEditItem(row)}
                              title={`${sla.ruleLabel} — ${sla.detail}${
                                isAdmin ? ' (Click to configure SLA rule)' : ''
                              }`}
                              aria-label={`SLA status for "${row.title}": ${sla.label}. ${sla.detail}`}
                              className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap shrink-0 ${
                                isAdmin ? 'cursor-pointer hover:opacity-85' : 'cursor-default'
                              } ${
                                sla.status === 'breached'
                                  ? 'text-rose-700 bg-rose-50'
                                  : sla.status === 'at_risk'
                                  ? 'text-amber-700 bg-amber-50'
                                  : sla.status === 'completed'
                                  ? 'text-slate-500 bg-slate-100'
                                  : 'text-emerald-700 bg-emerald-50'
                              }`}
                            >
                              {sla.status === 'breached' ? (
                                <AlertCircle className="w-3 h-3" aria-hidden="true" />
                              ) : sla.status === 'at_risk' ? (
                                <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                              ) : sla.status === 'completed' ? (
                                <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                              ) : (
                                <Clock className="w-3 h-3" aria-hidden="true" />
                              )}
                              <span>{sla.label}</span>
                            </button>
                          )}

                          {hasConflict && !showTimeline && (
                            <span
                              title="Schedule conflict with predecessor"
                              className="text-[11px] font-semibold text-rose-600 inline-flex items-center gap-0.5"
                            >
                              <AlertTriangle className="w-3 h-3" />
                              <span>Conflict</span>
                            </span>
                          )}

                          {/* Delete Button */}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            aria-label={`Delete "${row.title}"`}
                            className="p-1 text-slate-300 hover:text-rose-600 rounded transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Inline Child Creation Row */}
                    {addingUnderParentId === row.id && (
                      <form
                        onSubmit={(e) => handleAddChildSubmit(e, row.id)}
                        className={`flex items-center gap-2 py-2 pr-3 bg-slate-50 border-b border-slate-200 ${
                          row.depth === 0 ? 'pl-10' : 'pl-16'
                        }`}
                      >
                        <input
                          type="text"
                          autoFocus
                          value={childDraftTitle}
                          onChange={(e) => setChildDraftTitle(e.target.value)}
                          placeholder={`New ${row.depth === 0 ? 'task' : 'sub-task'} title...`}
                          aria-label={`New ${row.depth === 0 ? 'task' : 'sub-task'} title`}
                          className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => setAddingUnderParentId(null)}
                          className="px-2 py-1.5 text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* RIGHT PANE: Interactive Synchronized Timeline & FS Dependency Canvas */}
        {showTimeline && (
          <section
            aria-label="Interactive drag-and-drop timeline and dependencies"
            className="xl:col-span-5 min-w-0"
          >
            <TimelineCanvas
              visibleRows={visibleRows}
              allItems={items}
              dependencies={dependencies}
              accentHex={accentHex}
              canEdit={isAdmin}
              highlightedItemId={highlightedItemId}
              onUpdateDates={onUpdateDates}
              onAddDependency={handleDependencyLink}
              onDeleteDependency={onDeleteDependency}
            />
          </section>
        )}
      </div>

      {/* Helpful concise legend when timeline is open */}
      {showTimeline && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {isAdmin
              ? 'Drag bars to reschedule, drag bar edges to resize, drag right-edge dots to link Finish-to-Start dependencies, or click any arrow to unlink.'
              : 'Read-only timeline preview. Double-click any title on the left to rename or click any Note count to brain-dump ideas.'}
          </span>
          {isAdmin && (
            <span className="inline-flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span>Click any SLA status on a row to configure Daily Cutoff, Turnaround, or Deadline rules.</span>
            </span>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal (never window.confirm) */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
        >
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-6 shadow-xl">
            <h2
              id="delete-confirm-title"
              className="font-display text-base font-bold text-slate-900"
            >
              Delete "{deleteTarget.title}"?
            </h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              This will permanently remove this item along with any nested tasks, sub-tasks,
              attached notes, and Finish-to-Start dependency links.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteItem(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SLA Rule Configuration Modal */}
      {slaEditItem && (
        <SlaRuleModal
          item={slaEditItem}
          onClose={() => setSlaEditItem(null)}
          onSave={onUpdateSla}
        />
      )}
    </main>
  );
}
