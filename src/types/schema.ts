export type UserRole = 'admin' | 'collaborator' | 'staff';

export type TileRouteType = 'internal_tab' | 'external_url';

export type TickerCategory = 'culture' | 'support_tip' | 'sla_reminder';

export type SlaRuleType = 'none' | 'daily_cutoff' | 'relative_turnaround' | 'hard_deadline';

export type SlaStatus = 'on_track' | 'at_risk' | 'breached' | 'completed' | 'none';

export type FlowItemDepth = 0 | 1 | 2;

export type NoteScope = 'project' | 'task';

export type AppRoute =
  | '#hub'
  | '#flowsla'
  | '#notes-rollup'
  | '#admin'
  | '#fulfillment'
  | '#warehouse'
  | '#product-search'
  | '#training-faq';

/** core.organizations */
export interface OrganizationRecord {
  id: string;
  name: string;
  logo_url: string | null;
  primary_hex: string;
  accent_hex: string;
  updated_at: string;
}

/** core.users */
export interface UserRecord {
  id: string;
  org_id: string;
  display_name: string;
  email: string | null;
  phone_e164: string | null;
  role: UserRole;
  pin_hash: string;
  is_active: boolean;
  created_at: string;
}

/** core.portal_tiles */
export interface PortalTileRecord {
  id: string;
  org_id: string;
  title: string;
  subtitle: string | null;
  route_type: TileRouteType;
  target_path: string;
  cover_image_url: string | null;
  icon_name: string;
  badge_text: string | null;
  sort_order: number;
  is_active: boolean;
  updated_at: string;
}

/** core.culture_ticker */
export interface CultureTickerRecord {
  id: string;
  org_id: string;
  category: TickerCategory;
  message: string;
  sort_order: number;
  is_active: boolean;
}

/** core.activity_logs */
export interface ActivityLogRecord {
  id: number;
  org_id: string;
  module: string;
  entity_type: string;
  entity_id: string | null;
  actor_id: string | null;
  actor_name: string;
  action: string;
  summary: string;
  created_at: string;
}

/** SLA configuration attached to a FlowSLA item */
export interface SlaRuleConfig {
  type: SlaRuleType;
  /** Daily cutoff time in 24h HH:MM format, e.g. "15:00" */
  daily_cutoff_time?: string;
  /** Warning window in minutes prior to cutoff or deadline (default 120) */
  warning_window_minutes?: number;
  /** Turnaround duration in hours from creation or predecessor completion */
  turnaround_hours?: number;
  /** ISO datetime string for hard deadlines */
  hard_deadline_at?: string;
}

/** flowsla.items (strict 3-level hierarchy: depth 0 = Project, 1 = Task, 2 = Sub-task) */
export interface FlowItemRecord {
  id: string;
  org_id: string;
  parent_id: string | null;
  depth: FlowItemDepth;
  title: string;
  sort_order: number;
  is_completed: boolean;
  completed_at: string | null;
  /** YYYY-MM-DD */
  start_date: string;
  /** YYYY-MM-DD */
  due_date: string;
  sla_rule: SlaRuleConfig;
  created_at: string;
  updated_at: string;
}

/** flowsla.dependencies (Finish-to-Start only per Segment 2 Scope Boundary) */
export interface FlowDependencyRecord {
  id: string;
  org_id: string;
  predecessor_id: string;
  successor_id: string;
  type: 'FS';
  created_at: string;
}

/** flowsla.notes (append-only chronological brain-dump notes) */
export interface FlowNoteRecord {
  id: string;
  org_id: string;
  project_id: string;
  item_id: string;
  scope: NoteScope;
  author_id: string;
  author_name: string;
  author_role: UserRole;
  body: string;
  created_at: string;
}

/** Technical README document entry (Master Hub + per-tile / per-function docs) */
export interface ReadmeDocumentRecord {
  id: string;
  category: 'hub_master' | 'tile' | 'function';
  title: string;
  subtitle: string;
  target_ref: string;
  badge: string;
  content: string;
  is_customized?: boolean;
  updated_at?: string;
}

/** Complete localStorage persistence container mapping 1:1 to Postgres schemas */
export interface WorkspaceStore {
  schema_version: number;
  organization: OrganizationRecord;
  users: UserRecord[];
  portal_tiles: PortalTileRecord[];
  culture_ticker: CultureTickerRecord[];
  activity_logs: ActivityLogRecord[];
  flow_items: FlowItemRecord[];
  flow_dependencies: FlowDependencyRecord[];
  flow_notes: FlowNoteRecord[];
  auto_cascade: boolean;
  readme_overrides?: Record<string, { content: string; updated_at: string }>;
}

/** Active authenticated session stored in sessionStorage */
export interface AuthSession {
  user_id: string;
  display_name: string;
  role: UserRole;
  authenticated_at: string;
}
