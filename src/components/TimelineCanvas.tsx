import { AlertTriangle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { evaluateSlaStatus } from '../lib/slaEngine';
import {
  addDaysToIsoDate,
  detectScheduleConflicts,
  diffIsoDays,
  formatUtcMsToIsoDate,
} from '../lib/treeUtils';
import type { FlowDependencyRecord, FlowItemRecord } from '../types/schema';

export const TIMELINE_ROW_HEIGHT = 48;
const DAY_WIDTH = 42;
const TIMELINE_DAYS = 30;
const TIMELINE_LEAD_DAYS = 5;

interface TimelineCanvasProps {
  visibleRows: FlowItemRecord[];
  allItems: FlowItemRecord[];
  dependencies: FlowDependencyRecord[];
  accentHex: string;
  canEdit: boolean;
  highlightedItemId: string | null;
  onUpdateDates: (itemId: string, startDate: string, dueDate: string) => void;
  onAddDependency: (predecessorId: string, successorId: string) => void;
  onDeleteDependency: (dependencyId: string) => void;
}

type DragState =
  | {
      mode: 'move' | 'resize-left' | 'resize-right';
      itemId: string;
      originX: number;
      initialStart: string;
      initialDue: string;
      deltaDays: number;
    }
  | {
      mode: 'link';
      predecessorId: string;
      startX: number;
      startY: number;
      currX: number;
      currY: number;
      hoverTargetId: string | null;
    };

export function TimelineCanvas({
  visibleRows,
  allItems,
  dependencies,
  accentHex,
  canEdit,
  highlightedItemId,
  onUpdateDates,
  onAddDependency,
  onDeleteDependency,
}: TimelineCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoveredDepId, setHoveredDepId] = useState<string | null>(null);

  const todayIso = useMemo(() => {
    const now = new Date();
    return formatUtcMsToIsoDate(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  }, []);

  const rangeStartIso = useMemo(
    () => addDaysToIsoDate(todayIso, -TIMELINE_LEAD_DAYS),
    [todayIso]
  );

  const days = useMemo(() => {
    const list: Array<{ iso: string; dayNum: number; weekday: string; month: string; isToday: boolean; isWeekend: boolean }> = [];
    for (let i = 0; i < TIMELINE_DAYS; i++) {
      const iso = addDaysToIsoDate(rangeStartIso, i);
      const [y, m, d] = iso.split('-').map(Number);
      const utcDate = new Date(Date.UTC(y, m - 1, d));
      const dow = utcDate.getUTCDay();
      list.push({
        iso,
        dayNum: d,
        weekday: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][dow],
        month: utcDate.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
        isToday: iso === todayIso,
        isWeekend: dow === 0 || dow === 6,
      });
    }
    return list;
  }, [rangeStartIso, todayIso]);

  const itemsById = useMemo(() => new Map(allItems.map((i) => [i.id, i])), [allItems]);

  const { conflictingDependencyIds, conflictingItemIds } = useMemo(
    () => detectScheduleConflicts(allItems, dependencies),
    [allItems, dependencies]
  );

  const rowIndexById = useMemo(() => {
    const map = new Map<string, number>();
    visibleRows.forEach((row, index) => map.set(row.id, index));
    return map;
  }, [visibleRows]);

  const getEffectiveDates = (item: FlowItemRecord): { start: string; due: string } => {
    if (dragState && dragState.mode !== 'link' && dragState.itemId === item.id) {
      if (dragState.mode === 'move') {
        return {
          start: addDaysToIsoDate(dragState.initialStart, dragState.deltaDays),
          due: addDaysToIsoDate(dragState.initialDue, dragState.deltaDays),
        };
      }
      if (dragState.mode === 'resize-left') {
        const candidateStart = addDaysToIsoDate(dragState.initialStart, dragState.deltaDays);
        const clampedStart =
          diffIsoDays(candidateStart, dragState.initialDue) < 1
            ? addDaysToIsoDate(dragState.initialDue, -1)
            : candidateStart;
        return { start: clampedStart, due: dragState.initialDue };
      }
      if (dragState.mode === 'resize-right') {
        const candidateDue = addDaysToIsoDate(dragState.initialDue, dragState.deltaDays);
        const clampedDue =
          diffIsoDays(dragState.initialStart, candidateDue) < 1
            ? addDaysToIsoDate(dragState.initialStart, 1)
            : candidateDue;
        return { start: dragState.initialStart, due: clampedDue };
      }
    }
    return { start: item.start_date, due: item.due_date };
  };

  const getBarGeometry = (item: FlowItemRecord) => {
    const { start, due } = getEffectiveDates(item);
    const startOffset = diffIsoDays(rangeStartIso, start);
    const spanDays = Math.max(1, diffIsoDays(start, due));
    const left = startOffset * DAY_WIDTH;
    const width = Math.max(DAY_WIDTH * 0.85, spanDays * DAY_WIDTH);
    return { left, width, right: left + width, start, due };
  };

  useEffect(() => {
    if (!dragState) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (dragState.mode === 'link') {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        const relX = e.clientX - rect.left + (containerRef.current?.scrollLeft ?? 0);
        const relY = e.clientY - rect.top;
        // Identify hovered row index inside body (subtract 44px header)
        const bodyY = relY - 44;
        const rowIdx = Math.floor(bodyY / TIMELINE_ROW_HEIGHT);
        const targetRow = visibleRows[rowIdx];
        setDragState((prev) =>
          prev && prev.mode === 'link'
            ? {
                ...prev,
                currX: relX,
                currY: Math.max(0, bodyY),
                hoverTargetId:
                  targetRow && targetRow.id !== prev.predecessorId ? targetRow.id : null,
              }
            : prev
        );
      } else {
        const dx = e.clientX - dragState.originX;
        const deltaDays = Math.round(dx / DAY_WIDTH);
        setDragState((prev) =>
          prev && prev.mode !== 'link' ? { ...prev, deltaDays } : prev
        );
      }
    };

    const handlePointerUp = () => {
      if (dragState.mode === 'link') {
        if (dragState.hoverTargetId) {
          onAddDependency(dragState.predecessorId, dragState.hoverTargetId);
        }
      } else if (dragState.deltaDays !== 0) {
        const item = itemsById.get(dragState.itemId);
        if (item) {
          const { start, due } = getEffectiveDates(item);
          onUpdateDates(item.id, start, due);
        }
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [dragState, itemsById, onAddDependency, onUpdateDates, visibleRows]);

  const startBarDrag = (
    e: ReactPointerEvent,
    item: FlowItemRecord,
    mode: 'move' | 'resize-left' | 'resize-right'
  ) => {
    if (!canEdit) return;
    e.stopPropagation();
    e.preventDefault();
    setDragState({
      mode,
      itemId: item.id,
      originX: e.clientX,
      initialStart: item.start_date,
      initialDue: item.due_date,
      deltaDays: 0,
    });
  };

  const startLinkDrag = (e: ReactPointerEvent, item: FlowItemRecord, rowIndex: number) => {
    if (!canEdit) return;
    e.stopPropagation();
    e.preventDefault();
    const geom = getBarGeometry(item);
    const startY = rowIndex * TIMELINE_ROW_HEIGHT + TIMELINE_ROW_HEIGHT / 2;
    setDragState({
      mode: 'link',
      predecessorId: item.id,
      startX: geom.right,
      startY,
      currX: geom.right + 12,
      currY: startY,
      hoverTargetId: null,
    });
  };

  const totalWidth = TIMELINE_DAYS * DAY_WIDTH;
  const totalBodyHeight = Math.max(visibleRows.length * TIMELINE_ROW_HEIGHT, TIMELINE_ROW_HEIGHT * 4);
  const todayOffsetPx = diffIsoDays(rangeStartIso, todayIso) * DAY_WIDTH;

  const visibleDependencies = useMemo(() => {
    return dependencies.filter(
      (dep) => rowIndexById.has(dep.predecessor_id) && rowIndexById.has(dep.successor_id)
    );
  }, [dependencies, rowIndexById]);

  const now = new Date();

  return (
    <div
      ref={containerRef}
      data-testid="flowsla-timeline-canvas"
      className="relative overflow-x-auto select-none bg-white"
    >
      <div style={{ width: `${totalWidth}px` }}>
        {/* Calendar Header (44px height synced with left pane header) */}
        <div className="h-11 border-b border-slate-200 flex bg-slate-50/80 sticky top-0 z-10">
          {days.map((day, idx) => {
            const showMonth = idx === 0 || day.dayNum === 1;
            return (
              <div
                key={day.iso}
                style={{ width: `${DAY_WIDTH}px` }}
                className={`shrink-0 border-r border-slate-100 flex flex-col items-center justify-center text-[11px] font-mono-tabular ${
                  day.isToday
                    ? 'bg-pink-50/90 text-slate-950 font-semibold'
                    : day.isWeekend
                    ? 'bg-slate-100/60 text-slate-400'
                    : 'text-slate-600'
                }`}
              >
                <span className="text-[10px] leading-none text-slate-400">
                  {showMonth ? day.month : day.weekday}
                </span>
                <span className="mt-0.5 leading-none">{day.dayNum}</span>
              </div>
            );
          })}
        </div>

        {/* Synchronized Rows + Dependency SVG Layer */}
        <div className="relative" style={{ height: `${totalBodyHeight}px` }}>
          {/* Vertical Day Grid Background */}
          <div className="absolute inset-0 flex pointer-events-none" aria-hidden="true">
            {days.map((day) => (
              <div
                key={day.iso}
                style={{ width: `${DAY_WIDTH}px` }}
                className={`shrink-0 border-r border-slate-100 h-full ${
                  day.isWeekend ? 'bg-slate-50/60' : ''
                }`}
              />
            ))}
          </div>

          {/* Today Marker Line */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 w-px z-10 pointer-events-none"
            style={{
              left: `${todayOffsetPx + DAY_WIDTH / 2}px`,
              backgroundColor: accentHex,
              opacity: 0.65,
            }}
          />

          {/* Horizontal Row Dividers + Task Bars */}
          {visibleRows.map((row, rowIndex) => {
            const geom = getBarGeometry(row);
            const sla = evaluateSlaStatus(row, now, dependencies, itemsById);
            const hasConflict = conflictingItemIds.has(row.id);
            const isLinkHover =
              dragState?.mode === 'link' && dragState.hoverTargetId === row.id;
            const isHighlighted = highlightedItemId === row.id;

            const barFill = row.is_completed
              ? '#94a3b8'
              : hasConflict
              ? '#e11d48'
              : sla.status === 'breached'
              ? '#e11d48'
              : sla.status === 'at_risk'
              ? '#d97706'
              : row.depth === 0
              ? '#0f172a'
              : row.depth === 1
              ? '#334155'
              : accentHex;

            return (
              <div
                key={row.id}
                style={{ height: `${TIMELINE_ROW_HEIGHT}px` }}
                className={`relative border-b border-slate-100 transition-colors ${
                  isHighlighted
                    ? 'bg-pink-50/70'
                    : isLinkHover
                    ? 'bg-emerald-50/70'
                    : row.depth === 0
                    ? 'bg-slate-50/40'
                    : ''
                }`}
              >
                {/* Task Timeline Bar */}
                <div
                  data-testid={`timeline-bar-${row.id}`}
                  onPointerDown={(e) => startBarDrag(e, row, 'move')}
                  style={{
                    left: `${geom.left}px`,
                    width: `${geom.width}px`,
                    backgroundColor: barFill,
                  }}
                  title={`${row.title} (${geom.start} → ${geom.due})`}
                  className={`group absolute top-2.5 h-7 rounded-md text-white flex items-center px-2.5 text-[11px] font-medium shadow-xs z-20 ${
                    canEdit ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
                  } ${isLinkHover ? 'ring-2 ring-emerald-500 ring-offset-1' : ''}`}
                >
                  {/* Left Resize Handle */}
                  {canEdit && (
                    <div
                      onPointerDown={(e) => startBarDrag(e, row, 'resize-left')}
                      title="Drag left edge to adjust start date"
                      className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-white/30 rounded-l-md"
                    />
                  )}

                  <span className="truncate flex-1 pointer-events-none">
                    {row.title}
                  </span>

                  {hasConflict && (
                    <span
                      className="ml-1.5 inline-flex items-center gap-0.5 text-[10px] font-semibold bg-white/20 px-1 rounded shrink-0"
                      title="Schedule conflict: starts before predecessor finishes"
                    >
                      <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                      <span>Conflict</span>
                    </span>
                  )}

                  {/* Right Resize Handle */}
                  {canEdit && (
                    <div
                      onPointerDown={(e) => startBarDrag(e, row, 'resize-right')}
                      title="Drag right edge to adjust due date"
                      className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-white/30 rounded-r-md"
                    />
                  )}

                  {/* Finish-to-Start Connector Handle */}
                  {canEdit && (
                    <button
                      type="button"
                      onPointerDown={(e) => startLinkDrag(e, row, rowIndex)}
                      aria-label={`Drag Finish-to-Start dependency from ${row.title}`}
                      title="Drag to another task to create a Finish-to-Start dependency"
                      className="absolute -right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-slate-700 hover:border-pink-600 hover:scale-110 transition-transform flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 cursor-crosshair z-30"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Finish-to-Start SVG Dependency Arrows Layer */}
          <svg
            width={totalWidth}
            height={totalBodyHeight}
            className="absolute inset-0 pointer-events-none z-20"
            aria-label="Finish-to-Start dependency links"
          >
            <defs>
              <marker
                id="fs-arrow-default"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="#475569" />
              </marker>
              <marker
                id="fs-arrow-conflict"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="#e11d48" />
              </marker>
              <marker
                id="fs-arrow-hover"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="#be123c" />
              </marker>
            </defs>

            {visibleDependencies.map((dep) => {
              const predItem = itemsById.get(dep.predecessor_id);
              const succItem = itemsById.get(dep.successor_id);
              const predRow = rowIndexById.get(dep.predecessor_id);
              const succRow = rowIndexById.get(dep.successor_id);
              if (!predItem || !succItem || predRow === undefined || succRow === undefined) {
                return null;
              }

              const predGeom = getBarGeometry(predItem);
              const succGeom = getBarGeometry(succItem);

              const x1 = predGeom.right;
              const y1 = predRow * TIMELINE_ROW_HEIGHT + TIMELINE_ROW_HEIGHT / 2;
              const x2 = succGeom.left;
              const y2 = succRow * TIMELINE_ROW_HEIGHT + TIMELINE_ROW_HEIGHT / 2;

              const dx = Math.max(24, Math.abs(x2 - x1) * 0.45);
              const pathD =
                x2 >= x1 + 8
                  ? `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`
                  : `M ${x1} ${y1} L ${x1 + 14} ${y1} L ${x1 + 14} ${(y1 + y2) / 2} L ${
                      x2 - 14
                    } ${(y1 + y2) / 2} L ${x2 - 14} ${y2} L ${x2} ${y2}`;

              const isConflict = conflictingDependencyIds.has(dep.id);
              const isHovered = hoveredDepId === dep.id;
              const strokeColor = isHovered
                ? '#be123c'
                : isConflict
                ? '#e11d48'
                : '#475569';
              const marker = isHovered
                ? 'url(#fs-arrow-hover)'
                : isConflict
                ? 'url(#fs-arrow-conflict)'
                : 'url(#fs-arrow-default)';

              return (
                <g key={dep.id} className={canEdit ? 'pointer-events-auto cursor-pointer' : ''}>
                  {/* Wide transparent hit path for easy clicking to delete */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={14}
                    onMouseEnter={() => setHoveredDepId(dep.id)}
                    onMouseLeave={() => setHoveredDepId(null)}
                    onClick={() => {
                      if (canEdit) onDeleteDependency(dep.id);
                    }}
                  >
                    <title>
                      {`FS Link: ${predItem.title} → ${succItem.title}${
                        isConflict ? ' (Schedule Conflict)' : ''
                      }${canEdit ? ' — Click arrow to delete link' : ''}`}
                    </title>
                  </path>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={isHovered || isConflict ? 2.25 : 1.75}
                    strokeDasharray={isConflict ? '4 3' : undefined}
                    markerEnd={marker}
                    className="pointer-events-none transition-colors"
                  />
                </g>
              );
            })}

            {/* Live dashed preview arrow while dragging a new dependency */}
            {dragState?.mode === 'link' && (
              <path
                d={`M ${dragState.startX} ${dragState.startY} C ${
                  dragState.startX + 36
                } ${dragState.startY}, ${dragState.currX - 36} ${dragState.currY}, ${
                  dragState.currX
                } ${dragState.currY}`}
                fill="none"
                stroke={accentHex}
                strokeWidth={2}
                strokeDasharray="5 4"
                markerEnd="url(#fs-arrow-default)"
              />
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}
