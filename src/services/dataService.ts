import { hashPin, verifyPinHash } from '../lib/pinAuth';
import {
  addDaysToIsoDate,
  applyDateUpdateWithCascade,
  collectSubtreeIds,
  formatUtcMsToIsoDate,
  getChildDepth,
  getRootProjectId,
  reorderSiblingItem,
  wouldCreateDependencyCycle,
} from '../lib/treeUtils';
import type {
  ActivityLogRecord,
  AuthSession,
  CultureTickerRecord,
  FlowDependencyRecord,
  FlowItemRecord,
  FlowNoteRecord,
  OrganizationRecord,
  PortalTileRecord,
  SlaRuleConfig,
  UserRecord,
  WorkspaceStore,
} from '../types/schema';
import { createSeedWorkspace } from './seedData';

const STORAGE_KEY = 'gsf_hub_workspace_store_v1';
const SESSION_KEY = 'gsf_hub_auth_session_v1';

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function nextLogId(logs: ActivityLogRecord[]): number {
  let maxId = 1000;
  for (const log of logs) {
    if (log.id > maxId) maxId = log.id;
  }
  return maxId + 1;
}

function appendAudit(
  store: WorkspaceStore,
  actor: AuthSession,
  entry: {
    module: string;
    entity_type: string;
    entity_id: string | null;
    action: string;
    summary: string;
  }
): WorkspaceStore {
  const newLog: ActivityLogRecord = {
    id: nextLogId(store.activity_logs),
    org_id: store.organization.id,
    module: entry.module,
    entity_type: entry.entity_type,
    entity_id: entry.entity_id,
    actor_id: actor.user_id,
    actor_name: actor.display_name,
    action: entry.action,
    summary: entry.summary,
    created_at: new Date().toISOString(),
  };
  return {
    ...store,
    activity_logs: [newLog, ...store.activity_logs],
  };
}

export class DataService {
  private loadRaw(): WorkspaceStore {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as WorkspaceStore;
          if (parsed && parsed.organization && Array.isArray(parsed.flow_items)) {
            return parsed;
          }
        }
      }
    } catch {
      // Fallback to fresh seed if storage is corrupted
    }
    const seeded = createSeedWorkspace();
    this.saveRaw(seeded);
    return seeded;
  }

  private saveRaw(store: WorkspaceStore): WorkspaceStore {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      }
    } catch {
      // Ignore storage quota errors gracefully
    }
    return store;
  }

  getWorkspace(): WorkspaceStore {
    return this.loadRaw();
  }

  resetWorkspace(): WorkspaceStore {
    const seeded = createSeedWorkspace();
    return this.saveRaw(seeded);
  }

  // --- AUTH & SESSION (sessionStorage) ---

  getSession(): AuthSession | null {
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        const raw = window.sessionStorage.getItem(SESSION_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as AuthSession;
        if (parsed && parsed.user_id && parsed.role) return parsed;
      }
    } catch {
      return null;
    }
    return null;
  }

  setSession(session: AuthSession | null): void {
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        if (!session) {
          window.sessionStorage.removeItem(SESSION_KEY);
        } else {
          window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
        }
      }
    } catch {
      // Ignore storage failures
    }
  }

  authenticatePin(pin: string): AuthSession | null {
    const store = this.loadRaw();
    const matched = store.users.find((u) => u.is_active && verifyPinHash(pin, u.pin_hash));
    if (!matched) return null;

    const session: AuthSession = {
      user_id: matched.id,
      display_name: matched.display_name,
      role: matched.role,
      authenticated_at: new Date().toISOString(),
    };
    this.setSession(session);
    return session;
  }

  verifyAdminPin(pin: string): UserRecord | null {
    const store = this.loadRaw();
    return (
      store.users.find(
        (u) => u.is_active && u.role === 'admin' && verifyPinHash(pin, u.pin_hash)
      ) ?? null
    );
  }

  // --- CORE.ORGANIZATIONS (Branding Settings) ---

  updateBranding(
    actor: AuthSession,
    updates: Partial<Pick<OrganizationRecord, 'name' | 'logo_url' | 'primary_hex' | 'accent_hex'>>
  ): WorkspaceStore {
    const store = this.loadRaw();
    const updatedOrg: OrganizationRecord = {
      ...store.organization,
      ...updates,
      name: (updates.name ?? store.organization.name).trim() || 'Get Sassy Family',
      updated_at: new Date().toISOString(),
    };
    const next = appendAudit(
      { ...store, organization: updatedOrg },
      actor,
      {
        module: 'core',
        entity_type: 'organization',
        entity_id: updatedOrg.id,
        action: 'branding_updated',
        summary: `Updated portal branding ("${updatedOrg.name}", primary ${updatedOrg.primary_hex}, accent ${updatedOrg.accent_hex}).`,
      }
    );
    return this.saveRaw(next);
  }

  // --- CORE.USERS (PIN Management) ---

  updateUserPin(actor: AuthSession, userId: string, newPin: string): WorkspaceStore {
    const trimmed = newPin.trim();
    if (trimmed.length < 4) {
      throw new Error('PIN must be at least 4 characters.');
    }
    const store = this.loadRaw();
    const target = store.users.find((u) => u.id === userId);
    if (!target) throw new Error('User not found.');

    const users = store.users.map((u) =>
      u.id === userId ? { ...u, pin_hash: hashPin(trimmed) } : u
    );
    const next = appendAudit(
      { ...store, users },
      actor,
      {
        module: 'core',
        entity_type: 'user',
        entity_id: userId,
        action: 'pin_updated',
        summary: `Updated PIN passcode for ${target.display_name} (${target.role}).`,
      }
    );
    return this.saveRaw(next);
  }

  // --- CORE.PORTAL_TILES (Tile Manager) ---

  saveTile(
    actor: AuthSession,
    tileInput: Partial<PortalTileRecord> & { title: string; target_path: string }
  ): WorkspaceStore {
    const store = this.loadRaw();
    const nowIso = new Date().toISOString();
    const existing = tileInput.id
      ? store.portal_tiles.find((t) => t.id === tileInput.id)
      : undefined;

    let tiles: PortalTileRecord[];
    let action: string;
    let entityId: string;
    let summary: string;

    if (existing) {
      entityId = existing.id;
      action = 'tile_updated';
      summary = `Updated launcher tile "${tileInput.title}".`;
      tiles = store.portal_tiles.map((t) =>
        t.id === existing.id
          ? {
              ...t,
              title: tileInput.title.trim(),
              subtitle: tileInput.subtitle?.trim() || null,
              route_type: tileInput.route_type ?? t.route_type,
              target_path: tileInput.target_path.trim(),
              cover_image_url:
                tileInput.cover_image_url !== undefined
                  ? tileInput.cover_image_url
                  : t.cover_image_url,
              icon_name: tileInput.icon_name ?? t.icon_name,
              badge_text:
                tileInput.badge_text !== undefined ? tileInput.badge_text : t.badge_text,
              is_active: tileInput.is_active ?? t.is_active,
              updated_at: nowIso,
            }
          : t
      );
    } else {
      entityId = generateId('tile');
      action = 'tile_created';
      summary = `Added launcher tile "${tileInput.title}".`;
      const newTile: PortalTileRecord = {
        id: entityId,
        org_id: store.organization.id,
        title: tileInput.title.trim(),
        subtitle: tileInput.subtitle?.trim() || null,
        route_type: tileInput.route_type ?? 'internal_tab',
        target_path: tileInput.target_path.trim(),
        cover_image_url: tileInput.cover_image_url ?? null,
        icon_name: tileInput.icon_name || 'layers',
        badge_text: tileInput.badge_text ?? 'Active',
        sort_order: store.portal_tiles.length,
        is_active: tileInput.is_active ?? true,
        updated_at: nowIso,
      };
      tiles = [...store.portal_tiles, newTile];
    }

    const next = appendAudit({ ...store, portal_tiles: tiles }, actor, {
      module: 'core',
      entity_type: 'portal_tile',
      entity_id: entityId,
      action,
      summary,
    });
    return this.saveRaw(next);
  }

  deleteTile(actor: AuthSession, tileId: string): WorkspaceStore {
    const store = this.loadRaw();
    const target = store.portal_tiles.find((t) => t.id === tileId);
    if (!target) return store;
    const tiles = store.portal_tiles
      .filter((t) => t.id !== tileId)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((t, idx) => ({ ...t, sort_order: idx }));

    const next = appendAudit({ ...store, portal_tiles: tiles }, actor, {
      module: 'core',
      entity_type: 'portal_tile',
      entity_id: tileId,
      action: 'tile_deleted',
      summary: `Deleted launcher tile "${target.title}".`,
    });
    return this.saveRaw(next);
  }

  reorderTile(actor: AuthSession, tileId: string, direction: 'up' | 'down'): WorkspaceStore {
    const store = this.loadRaw();
    const sorted = [...store.portal_tiles].sort((a, b) => a.sort_order - b.sort_order);
    const idx = sorted.findIndex((t) => t.id === tileId);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return store;

    const [moved] = sorted.splice(idx, 1);
    sorted.splice(swapIdx, 0, moved);
    const normalized = sorted.map((t, i) => ({ ...t, sort_order: i }));

    const next = appendAudit({ ...store, portal_tiles: normalized }, actor, {
      module: 'core',
      entity_type: 'portal_tile',
      entity_id: tileId,
      action: 'tile_reordered',
      summary: `Moved launcher tile "${moved.title}" ${direction}.`,
    });
    return this.saveRaw(next);
  }

  // --- CORE.CULTURE_TICKER ---

  saveTicker(
    actor: AuthSession,
    tickerInput: Partial<CultureTickerRecord> & { message: string }
  ): WorkspaceStore {
    const store = this.loadRaw();
    const existing = tickerInput.id
      ? store.culture_ticker.find((t) => t.id === tickerInput.id)
      : undefined;

    let tickers: CultureTickerRecord[];
    let entityId: string;
    let action: string;
    let summary: string;

    if (existing) {
      entityId = existing.id;
      action = 'ticker_updated';
      summary = `Updated culture ticker message.`;
      tickers = store.culture_ticker.map((t) =>
        t.id === existing.id
          ? {
              ...t,
              category: tickerInput.category ?? t.category,
              message: tickerInput.message.trim(),
              is_active: tickerInput.is_active ?? t.is_active,
            }
          : t
      );
    } else {
      entityId = generateId('tick');
      action = 'ticker_created';
      summary = `Added culture ticker message: "${tickerInput.message.trim().slice(0, 60)}".`;
      const newTicker: CultureTickerRecord = {
        id: entityId,
        org_id: store.organization.id,
        category: tickerInput.category ?? 'culture',
        message: tickerInput.message.trim(),
        sort_order: store.culture_ticker.length,
        is_active: tickerInput.is_active ?? true,
      };
      tickers = [...store.culture_ticker, newTicker];
    }

    const next = appendAudit({ ...store, culture_ticker: tickers }, actor, {
      module: 'core',
      entity_type: 'culture_ticker',
      entity_id: entityId,
      action,
      summary,
    });
    return this.saveRaw(next);
  }

  deleteTicker(actor: AuthSession, tickerId: string): WorkspaceStore {
    const store = this.loadRaw();
    const target = store.culture_ticker.find((t) => t.id === tickerId);
    if (!target) return store;
    const tickers = store.culture_ticker
      .filter((t) => t.id !== tickerId)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((t, idx) => ({ ...t, sort_order: idx }));

    const next = appendAudit({ ...store, culture_ticker: tickers }, actor, {
      module: 'core',
      entity_type: 'culture_ticker',
      entity_id: tickerId,
      action: 'ticker_deleted',
      summary: `Removed culture ticker item.`,
    });
    return this.saveRaw(next);
  }

  reorderTicker(actor: AuthSession, tickerId: string, direction: 'up' | 'down'): WorkspaceStore {
    const store = this.loadRaw();
    const sorted = [...store.culture_ticker].sort((a, b) => a.sort_order - b.sort_order);
    const idx = sorted.findIndex((t) => t.id === tickerId);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return store;

    const [moved] = sorted.splice(idx, 1);
    sorted.splice(swapIdx, 0, moved);
    const normalized = sorted.map((t, i) => ({ ...t, sort_order: i }));

    const next = appendAudit({ ...store, culture_ticker: normalized }, actor, {
      module: 'core',
      entity_type: 'culture_ticker',
      entity_id: tickerId,
      action: 'ticker_reordered',
      summary: `Reordered culture ticker message ${direction}.`,
    });
    return this.saveRaw(next);
  }

  // --- FLOWSLA.ITEMS ---

  createFlowItem(
    actor: AuthSession,
    params: {
      parent_id: string | null;
      title: string;
      start_date?: string;
      due_date?: string;
      sla_rule?: SlaRuleConfig;
    }
  ): { store: WorkspaceStore; created: FlowItemRecord } {
    const store = this.loadRaw();
    const trimmedTitle = params.title.trim();
    if (!trimmedTitle) {
      throw new Error('Title is required.');
    }

    const parent = params.parent_id
      ? store.flow_items.find((i) => i.id === params.parent_id) ?? null
      : null;

    const depth = getChildDepth(parent ? parent.depth : null);
    if (depth === null) {
      throw new Error('Maximum nesting depth (Project > Task > Sub-task) reached.');
    }

    const siblings = store.flow_items.filter((i) => i.parent_id === (parent?.id ?? null));
    const now = new Date();
    const todayIso = formatUtcMsToIsoDate(
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
    );
    const defaultStart = params.start_date || parent?.start_date || todayIso;
    const defaultDue =
      params.due_date || addDaysToIsoDate(defaultStart, depth === 0 ? 7 : depth === 1 ? 4 : 2);

    const created: FlowItemRecord = {
      id: generateId(depth === 0 ? 'proj' : depth === 1 ? 'task' : 'sub'),
      org_id: store.organization.id,
      parent_id: parent?.id ?? null,
      depth,
      title: trimmedTitle,
      sort_order: siblings.length,
      is_completed: false,
      completed_at: null,
      start_date: defaultStart,
      due_date: defaultDue,
      sla_rule: params.sla_rule ?? { type: 'none' },
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };

    const typeLabel = depth === 0 ? 'project' : depth === 1 ? 'task' : 'sub-task';
    const next = appendAudit(
      { ...store, flow_items: [...store.flow_items, created] },
      actor,
      {
        module: 'flowsla',
        entity_type: typeLabel,
        entity_id: created.id,
        action: 'created',
        summary: parent
          ? `Created ${typeLabel} "${created.title}" under "${parent.title}".`
          : `Created project "${created.title}".`,
      }
    );

    return { store: this.saveRaw(next), created };
  }

  renameFlowItem(actor: AuthSession, itemId: string, newTitle: string): WorkspaceStore {
    const trimmed = newTitle.trim();
    if (!trimmed) return this.loadRaw();
    const store = this.loadRaw();
    const target = store.flow_items.find((i) => i.id === itemId);
    if (!target || target.title === trimmed) return store;

    const nowIso = new Date().toISOString();
    const flow_items = store.flow_items.map((i) =>
      i.id === itemId ? { ...i, title: trimmed, updated_at: nowIso } : i
    );
    const next = appendAudit({ ...store, flow_items }, actor, {
      module: 'flowsla',
      entity_type: target.depth === 0 ? 'project' : target.depth === 1 ? 'task' : 'sub-task',
      entity_id: itemId,
      action: 'renamed',
      summary: `Renamed "${target.title}" to "${trimmed}".`,
    });
    return this.saveRaw(next);
  }

  toggleFlowItemComplete(actor: AuthSession, itemId: string): WorkspaceStore {
    const store = this.loadRaw();
    const target = store.flow_items.find((i) => i.id === itemId);
    if (!target) return store;

    const nextCompleted = !target.is_completed;
    const nowIso = new Date().toISOString();
    const flow_items = store.flow_items.map((i) =>
      i.id === itemId
        ? {
            ...i,
            is_completed: nextCompleted,
            completed_at: nextCompleted ? nowIso : null,
            updated_at: nowIso,
          }
        : i
    );
    const next = appendAudit({ ...store, flow_items }, actor, {
      module: 'flowsla',
      entity_type: target.depth === 0 ? 'project' : target.depth === 1 ? 'task' : 'sub-task',
      entity_id: itemId,
      action: nextCompleted ? 'completed' : 'reopened',
      summary: `${nextCompleted ? 'Completed' : 'Reopened'} "${target.title}".`,
    });
    return this.saveRaw(next);
  }

  reorderFlowItem(
    actor: AuthSession,
    itemId: string,
    direction: 'up' | 'down'
  ): WorkspaceStore {
    const store = this.loadRaw();
    const target = store.flow_items.find((i) => i.id === itemId);
    if (!target) return store;

    const { items, moved } = reorderSiblingItem(store.flow_items, itemId, direction);
    if (!moved) return store;

    const next = appendAudit({ ...store, flow_items: items }, actor, {
      module: 'flowsla',
      entity_type: target.depth === 0 ? 'project' : target.depth === 1 ? 'task' : 'sub-task',
      entity_id: itemId,
      action: 'priority_reordered',
      summary: `Moved "${target.title}" priority ${direction}.`,
    });
    return this.saveRaw(next);
  }

  updateFlowItemDates(
    actor: AuthSession,
    itemId: string,
    startDate: string,
    dueDate: string
  ): WorkspaceStore {
    const store = this.loadRaw();
    const target = store.flow_items.find((i) => i.id === itemId);
    if (!target) return store;

    const { items, cascadedIds } = applyDateUpdateWithCascade(
      store.flow_items,
      store.flow_dependencies,
      itemId,
      startDate,
      dueDate,
      store.auto_cascade
    );

    const cascadeSuffix =
      cascadedIds.length > 0
        ? ` (auto-cascaded ${cascadedIds.length} downstream ${cascadedIds.length === 1 ? 'task' : 'tasks'})`
        : '';

    const next = appendAudit({ ...store, flow_items: items }, actor, {
      module: 'flowsla',
      entity_type: target.depth === 0 ? 'project' : target.depth === 1 ? 'task' : 'sub-task',
      entity_id: itemId,
      action: 'dates_updated',
      summary: `Scheduled "${target.title}" to ${startDate} → ${dueDate}${cascadeSuffix}.`,
    });
    return this.saveRaw(next);
  }

  updateFlowItemSla(
    actor: AuthSession,
    itemId: string,
    slaRule: SlaRuleConfig
  ): WorkspaceStore {
    const store = this.loadRaw();
    const target = store.flow_items.find((i) => i.id === itemId);
    if (!target) return store;

    const nowIso = new Date().toISOString();
    const flow_items = store.flow_items.map((i) =>
      i.id === itemId ? { ...i, sla_rule: slaRule, updated_at: nowIso } : i
    );
    const next = appendAudit({ ...store, flow_items }, actor, {
      module: 'flowsla',
      entity_type: 'sla_rule',
      entity_id: itemId,
      action: 'sla_updated',
      summary: `Updated SLA rule on "${target.title}" to ${slaRule.type.replace('_', ' ')}.`,
    });
    return this.saveRaw(next);
  }

  deleteFlowItem(actor: AuthSession, itemId: string): WorkspaceStore {
    const store = this.loadRaw();
    const target = store.flow_items.find((i) => i.id === itemId);
    if (!target) return store;

    const removedIds = collectSubtreeIds(store.flow_items, itemId);
    const flow_items = store.flow_items.filter((i) => !removedIds.has(i.id));
    const flow_dependencies = store.flow_dependencies.filter(
      (d) => !removedIds.has(d.predecessor_id) && !removedIds.has(d.successor_id)
    );
    const flow_notes = store.flow_notes.filter((n) => !removedIds.has(n.item_id));

    const childCount = removedIds.size - 1;
    const cascadeMsg =
      childCount > 0 ? ` and ${childCount} nested ${childCount === 1 ? 'item' : 'items'}` : '';

    const next = appendAudit(
      { ...store, flow_items, flow_dependencies, flow_notes },
      actor,
      {
        module: 'flowsla',
        entity_type: target.depth === 0 ? 'project' : target.depth === 1 ? 'task' : 'sub-task',
        entity_id: itemId,
        action: 'deleted',
        summary: `Deleted "${target.title}"${cascadeMsg}.`,
      }
    );
    return this.saveRaw(next);
  }

  // --- FLOWSLA.DEPENDENCIES & AUTO-CASCADE ---

  setAutoCascade(actor: AuthSession, enabled: boolean): WorkspaceStore {
    const store = this.loadRaw();
    if (store.auto_cascade === enabled) return store;
    const next = appendAudit({ ...store, auto_cascade: enabled }, actor, {
      module: 'flowsla',
      entity_type: 'workspace',
      entity_id: null,
      action: 'auto_cascade_toggled',
      summary: `Turned dependency Auto-Cascade ${enabled ? 'ON' : 'OFF'}.`,
    });
    return this.saveRaw(next);
  }

  addDependency(
    actor: AuthSession,
    predecessorId: string,
    successorId: string
  ): { store: WorkspaceStore; error?: string } {
    const store = this.loadRaw();
    if (predecessorId === successorId) {
      return { store, error: 'A task cannot depend on itself.' };
    }
    const exists = store.flow_dependencies.some(
      (d) => d.predecessor_id === predecessorId && d.successor_id === successorId
    );
    if (exists) {
      return { store, error: 'This Finish-to-Start link already exists.' };
    }
    if (wouldCreateDependencyCycle(store.flow_dependencies, predecessorId, successorId)) {
      return { store, error: 'Cannot add dependency: would create a circular loop.' };
    }

    const pred = store.flow_items.find((i) => i.id === predecessorId);
    const succ = store.flow_items.find((i) => i.id === successorId);
    if (!pred || !succ) return { store, error: 'Item not found.' };

    const newDep: FlowDependencyRecord = {
      id: generateId('dep'),
      org_id: store.organization.id,
      predecessor_id: predecessorId,
      successor_id: successorId,
      type: 'FS',
      created_at: new Date().toISOString(),
    };

    const nextDeps = [...store.flow_dependencies, newDep];

    // If auto-cascade is ON, immediately align downstream start_date if needed
    const { items: cascadedItems } = applyDateUpdateWithCascade(
      store.flow_items,
      nextDeps,
      predecessorId,
      pred.start_date,
      pred.due_date,
      store.auto_cascade
    );

    const next = appendAudit(
      { ...store, flow_items: cascadedItems, flow_dependencies: nextDeps },
      actor,
      {
        module: 'flowsla',
        entity_type: 'dependency',
        entity_id: newDep.id,
        action: 'dependency_linked',
        summary: `Linked FS dependency: "${pred.title}" → "${succ.title}".`,
      }
    );
    return { store: this.saveRaw(next) };
  }

  deleteDependency(actor: AuthSession, dependencyId: string): WorkspaceStore {
    const store = this.loadRaw();
    const dep = store.flow_dependencies.find((d) => d.id === dependencyId);
    if (!dep) return store;

    const pred = store.flow_items.find((i) => i.id === dep.predecessor_id);
    const succ = store.flow_items.find((i) => i.id === dep.successor_id);
    const flow_dependencies = store.flow_dependencies.filter((d) => d.id !== dependencyId);

    const next = appendAudit({ ...store, flow_dependencies }, actor, {
      module: 'flowsla',
      entity_type: 'dependency',
      entity_id: dependencyId,
      action: 'dependency_removed',
      summary: `Removed FS dependency between "${pred?.title ?? 'Task'}" and "${succ?.title ?? 'Task'}".`,
    });
    return this.saveRaw(next);
  }

  // --- FLOWSLA.NOTES (Append-only chronological brain-dump notes) ---

  addNote(actor: AuthSession, itemId: string, body: string): WorkspaceStore {
    const trimmed = body.trim();
    if (!trimmed) throw new Error('Note text cannot be empty.');
    const store = this.loadRaw();
    const itemsById = new Map(store.flow_items.map((i) => [i.id, i]));
    const target = itemsById.get(itemId);
    if (!target) throw new Error('Target item not found.');

    const projectId = getRootProjectId(itemId, itemsById);
    const scope = target.depth === 0 ? 'project' : 'task';

    const note: FlowNoteRecord = {
      id: generateId('note'),
      org_id: store.organization.id,
      project_id: projectId,
      item_id: itemId,
      scope,
      author_id: actor.user_id,
      author_name: actor.display_name,
      author_role: actor.role,
      body: trimmed,
      created_at: new Date().toISOString(),
    };

    const next = appendAudit(
      { ...store, flow_notes: [...store.flow_notes, note] },
      actor,
      {
        module: 'flowsla',
        entity_type: 'note',
        entity_id: note.id,
        action: 'note_added',
        summary: `Added ${scope}-level note on "${target.title}": "${trimmed.slice(0, 72)}${trimmed.length > 72 ? '...' : ''}"`,
      }
    );
    return this.saveRaw(next);
  }

  // --- PORTAL ADMIN: TECHNICAL READMES ---

  saveReadmeOverride(
    actor: AuthSession,
    docId: string,
    docTitle: string,
    content: string
  ): WorkspaceStore {
    const store = this.loadRaw();
    const nowIso = new Date().toISOString();
    const readme_overrides = {
      ...(store.readme_overrides ?? {}),
      [docId]: { content, updated_at: nowIso },
    };
    const next = appendAudit({ ...store, readme_overrides }, actor, {
      module: 'core',
      entity_type: 'readme',
      entity_id: docId,
      action: 'readme_updated',
      summary: `Updated technical README "${docTitle}".`,
    });
    return this.saveRaw(next);
  }

  resetReadmeOverride(
    actor: AuthSession,
    docId: string,
    docTitle: string
  ): WorkspaceStore {
    const store = this.loadRaw();
    const nextOverrides = { ...(store.readme_overrides ?? {}) };
    if (!(docId in nextOverrides)) return store;
    delete nextOverrides[docId];
    const next = appendAudit({ ...store, readme_overrides: nextOverrides }, actor, {
      module: 'core',
      entity_type: 'readme',
      entity_id: docId,
      action: 'readme_reset',
      summary: `Restored default technical README for "${docTitle}".`,
    });
    return this.saveRaw(next);
  }
}

export const dataService = new DataService();
