export interface ReadmeDiagramSpec {
  id: string;
  title: string;
  caption: string;
  svg: string;
}

export const README_DIAGRAMS: Record<string, ReadmeDiagramSpec> = {
  architecture: {
    id: 'architecture',
    title: 'Figure 2.1 — Hybrid Hub-and-Spoke System Architecture',
    caption:
      'Single front-door PIN security gate protecting unified hash-routed React modules, localStorage Build 1 DataService, and Build 2 Cloud SQL PostgreSQL 16+ schemas alongside external standalone spokes (myProspect & myPortal).',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 340" width="100%" role="img" aria-label="Hybrid Hub-and-Spoke System Architecture">
  <defs>
    <marker id="arr-slate" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0,1 L7,4 L0,7 Z" fill="#475569"/>
    </marker>
    <marker id="arr-pink" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0,1 L7,4 L0,7 Z" fill="#EC4899"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="880" height="340" rx="12" fill="#F8FAFC" stroke="#E2E8F0"/>

  <!-- Front Door PIN Gate -->
  <rect x="24" y="106" width="150" height="128" rx="10" fill="#0F172A"/>
  <text x="99" y="140" fill="#F8FAFC" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" text-anchor="middle">Front-Door PIN Gate</text>
  <text x="99" y="160" fill="#94A3B8" font-family="DM Sans, sans-serif" font-size="10" text-anchor="middle">PinGateScreen.tsx</text>
  <line x1="44" y1="174" x2="154" y2="174" stroke="#334155"/>
  <text x="99" y="192" fill="#F472B6" font-family="JetBrains Mono, monospace" font-size="10" text-anchor="middle">Admin: mst1919!</text>
  <text x="99" y="210" fill="#34D399" font-family="JetBrains Mono, monospace" font-size="10" text-anchor="middle">Lamar: getsassy1</text>
  <text x="99" y="226" fill="#94A3B8" font-family="DM Sans, sans-serif" font-size="9" text-anchor="middle">sessionStorage Token</text>

  <!-- Unified App Shell -->
  <rect x="218" y="24" width="388" height="292" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="236" y="48" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700">Unified React + TypeScript SPA Shell (Hash Router)</text>
  <text x="236" y="64" fill="#64748B" font-family="DM Sans, sans-serif" font-size="10">PortalHeader + CultureTicker + Inherited Session Context</text>

  <!-- Internal Module Boxes -->
  <rect x="236" y="80" width="166" height="54" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/>
  <text x="248" y="100" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">#hub Launcher</text>
  <text x="248" y="118" fill="#64748B" font-family="DM Sans, sans-serif" font-size="9.5">8 Box Tiles + Subtle Admin</text>

  <rect x="420" y="80" width="168" height="54" rx="8" fill="#FDF2F8" stroke="#F9A8D4"/>
  <text x="432" y="100" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">#flowsla Engine</text>
  <text x="432" y="118" fill="#831843" font-family="DM Sans, sans-serif" font-size="9.5">3-Level Tree + Timeline + SLA</text>

  <rect x="236" y="148" width="166" height="54" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/>
  <text x="248" y="168" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">#notes-rollup</text>
  <text x="248" y="186" fill="#64748B" font-family="DM Sans, sans-serif" font-size="9.5">Dual-View Notes + SMS Helper</text>

  <rect x="420" y="148" width="168" height="54" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/>
  <text x="432" y="168" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">#admin Console</text>
  <text x="432" y="186" fill="#64748B" font-family="DM Sans, sans-serif" font-size="9.5">Brand, Tiles, PINs, Ticker, Docs</text>

  <rect x="236" y="216" width="352" height="42" rx="8" fill="#F1F5F9" stroke="#CBD5E1" stroke-dasharray="4 3"/>
  <text x="248" y="234" fill="#334155" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700">Staged Internal Build 2 Modules</text>
  <text x="248" y="249" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="9.5">#fulfillment · #warehouse · #product-search · #training-faq</text>

  <rect x="236" y="268" width="352" height="34" rx="7" fill="#0F172A"/>
  <text x="412" y="289" fill="#F8FAFC" font-family="JetBrains Mono, monospace" font-size="10" text-anchor="middle">dataService.ts (1:1 PostgreSQL Schema Abstraction)</text>

  <!-- Right Column: Persistence & External Spokes -->
  <rect x="652" y="34" width="204" height="84" rx="10" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5"/>
  <text x="668" y="56" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">Standalone External Spokes</text>
  <text x="668" y="75" fill="#334155" font-family="DM Sans, sans-serif" font-size="10">• myProspect (Leads &amp; Ads)</text>
  <text x="668" y="92" fill="#334155" font-family="DM Sans, sans-serif" font-size="10">• myPortal (Customer Portal)</text>
  <text x="668" y="108" fill="#EC4899" font-family="JetBrains Mono, monospace" font-size="9">Handoff: ?hub_role=admin|collab</text>

  <rect x="652" y="140" width="204" height="72" rx="10" fill="#ECFDF5" stroke="#6EE7B7"/>
  <text x="668" y="162" fill="#065F46" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">Build 1 Persistence (Live)</text>
  <text x="668" y="180" fill="#047857" font-family="JetBrains Mono, monospace" font-size="9.5">localStorage WorkspaceStore</text>
  <text x="668" y="196" fill="#047857" font-family="DM Sans, sans-serif" font-size="9.5">Zero-config deterministic seed</text>

  <rect x="652" y="232" width="204" height="82" rx="10" fill="#EFF6FF" stroke="#93C5FD" stroke-dasharray="4 3"/>
  <text x="668" y="254" fill="#1E3A8A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">Build 2 Cloud SQL Target</text>
  <text x="668" y="272" fill="#1D4ED8" font-family="JetBrains Mono, monospace" font-size="9.5">PostgreSQL 16+ · PgBouncer</text>
  <text x="668" y="288" fill="#1E40AF" font-family="JetBrains Mono, monospace" font-size="9.5">Schemas: core · flowsla · lens</text>
  <text x="668" y="303" fill="#3B82F6" font-family="DM Sans, sans-serif" font-size="9">pgcrypto PINs + Digest Worker</text>

  <!-- Arrows -->
  <line x1="174" y1="170" x2="216" y2="170" stroke="#EC4899" stroke-width="2" marker-end="url(#arr-pink)"/>
  <line x1="606" y1="90" x2="650" y2="76" stroke="#475569" stroke-width="1.5" marker-end="url(#arr-slate)"/>
  <line x1="588" y1="285" x2="650" y2="178" stroke="#059669" stroke-width="1.5" marker-end="url(#arr-slate)"/>
  <line x1="588" y1="285" x2="650" y2="274" stroke="#2563EB" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#arr-slate)"/>
</svg>`,
  },
  database: {
    id: 'database',
    title: 'Figure 4.1 — Multi-Schema PostgreSQL 16+ Entity Relationship Diagram',
    caption:
      '1:1 mapping between client WorkspaceStore entities and the multi-schema Google Cloud SQL DDL (core, flowsla, and future lens schemas).',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 350" width="100%" role="img" aria-label="PostgreSQL Multi-Schema ERD">
  <defs>
    <marker id="erd-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
      <path d="M0,1 L6,3.5 L0,6 Z" fill="#64748B"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="880" height="350" rx="12" fill="#F8FAFC" stroke="#E2E8F0"/>

  <!-- CORE SCHEMA GROUP -->
  <rect x="18" y="18" width="415" height="314" rx="10" fill="#FFFFFF" stroke="#CBD5E1"/>
  <rect x="18" y="18" width="415" height="28" rx="10" fill="#0F172A"/>
  <text x="32" y="36" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600">SCHEMA: core (Portal Branding, Auth, Tiles, Ticker, Audit)</text>

  <rect x="32" y="60" width="182" height="84" rx="6" fill="#F8FAFC" stroke="#94A3B8"/>
  <text x="42" y="77" fill="#0F172A" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">core.organizations</text>
  <text x="42" y="94" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">PK id (UUID)</text>
  <text x="42" y="108" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">name, logo_url</text>
  <text x="42" y="122" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">primary_hex, accent_hex</text>
  <text x="42" y="136" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">updated_at</text>

  <rect x="234" y="60" width="184" height="84" rx="6" fill="#F8FAFC" stroke="#94A3B8"/>
  <text x="244" y="77" fill="#0F172A" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">core.users</text>
  <text x="244" y="94" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">PK id · FK org_id</text>
  <text x="244" y="108" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">display_name, email</text>
  <text x="244" y="122" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">role (admin|collaborator)</text>
  <text x="244" y="136" fill="#EC4899" font-family="JetBrains Mono, monospace" font-size="9">pin_hash, phone_e164</text>

  <rect x="32" y="162" width="182" height="74" rx="6" fill="#F8FAFC" stroke="#94A3B8"/>
  <text x="42" y="179" fill="#0F172A" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">core.portal_tiles</text>
  <text x="42" y="195" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">PK id · FK org_id</text>
  <text x="42" y="209" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">route_type, target_path</text>
  <text x="42" y="223" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">cover_image_url, icon_name</text>

  <rect x="234" y="162" width="184" height="74" rx="6" fill="#F8FAFC" stroke="#94A3B8"/>
  <text x="244" y="179" fill="#0F172A" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">core.culture_ticker</text>
  <text x="244" y="195" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">PK id · FK org_id</text>
  <text x="244" y="209" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">category, message</text>
  <text x="244" y="223" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">sort_order, is_active</text>

  <rect x="32" y="250" width="386" height="68" rx="6" fill="#FEFCE8" stroke="#FDE047"/>
  <text x="42" y="267" fill="#713F12" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">core.activity_logs (Append-Only Immutable Audit Trail)</text>
  <text x="42" y="284" fill="#854D0E" font-family="JetBrains Mono, monospace" font-size="9">PK id (BIGINT IDENTITY) · FK org_id · FK actor_id</text>
  <text x="42" y="299" fill="#854D0E" font-family="JetBrains Mono, monospace" font-size="9">module, entity_type, entity_id, action, summary, created_at</text>

  <!-- FLOWSLA SCHEMA GROUP -->
  <rect x="452" y="18" width="410" height="226" rx="10" fill="#FFFFFF" stroke="#F9A8D4"/>
  <rect x="452" y="18" width="410" height="28" rx="10" fill="#9D174D"/>
  <text x="466" y="36" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600">SCHEMA: flowsla (3-Level Tree, FS Links, Dual Notes)</text>

  <rect x="468" y="60" width="184" height="168" rx="6" fill="#FDF2F8" stroke="#F472B6"/>
  <text x="478" y="77" fill="#831843" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">flowsla.items</text>
  <text x="478" y="94" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">PK id · FK org_id</text>
  <text x="478" y="109" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">FK parent_id (self)</text>
  <text x="478" y="124" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">depth (0 | 1 | 2)</text>
  <text x="478" y="139" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">title, sort_order</text>
  <text x="478" y="154" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">is_completed, completed_at</text>
  <text x="478" y="169" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">start_date, due_date</text>
  <text x="478" y="184" fill="#9D174D" font-family="JetBrains Mono, monospace" font-size="9">sla_rule (JSONB)</text>
  <text x="478" y="200" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="8.5">created_at, updated_at</text>

  <rect x="668" y="60" width="180" height="74" rx="6" fill="#F8FAFC" stroke="#94A3B8"/>
  <text x="678" y="77" fill="#0F172A" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">flowsla.dependencies</text>
  <text x="678" y="94" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">PK id · FK org_id</text>
  <text x="678" y="108" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">FK predecessor_id</text>
  <text x="678" y="122" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">FK successor_id · type='FS'</text>

  <rect x="668" y="148" width="180" height="80" rx="6" fill="#F8FAFC" stroke="#94A3B8"/>
  <text x="678" y="165" fill="#0F172A" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">flowsla.notes</text>
  <text x="678" y="181" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">PK id · FK project_id</text>
  <text x="678" y="195" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">FK item_id · scope</text>
  <text x="678" y="209" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9">FK author_id · body</text>

  <!-- LENS / FUTURE EXPANSION SCHEMA -->
  <rect x="452" y="258" width="410" height="74" rx="10" fill="#EFF6FF" stroke="#93C5FD" stroke-dasharray="4 3"/>
  <text x="468" y="280" fill="#1E3A8A" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">SCHEMA: lens + Build 2 Extensions (ltree enabled)</text>
  <text x="468" y="298" fill="#1E40AF" font-family="DM Sans, sans-serif" font-size="10">Reserved for Warehouse 3-Location Bins (Location &gt; Aisle &gt; Shelf &gt; Bin),</text>
  <text x="468" y="314" fill="#1E40AF" font-family="DM Sans, sans-serif" font-size="10">Fulfillment Exceptions, Support SOPs, and Shared E-Commerce Inventory.</text>

  <!-- Connecting lines -->
  <line x1="214" y1="100" x2="232" y2="100" stroke="#64748B" stroke-width="1.3" marker-end="url(#erd-arr)"/>
  <line x1="652" y1="98" x2="666" y2="98" stroke="#64748B" stroke-width="1.3" marker-end="url(#erd-arr)"/>
  <line x1="652" y1="184" x2="666" y2="184" stroke="#64748B" stroke-width="1.3" marker-end="url(#erd-arr)"/>
</svg>`,
  },
  workflows: {
    id: 'workflows',
    title: 'Figure 5.1 — Role-Adaptive Session & Dual-View Workflow Map',
    caption:
      'End-to-end execution paths for Collaborator (Lamar) fast Brain-Dump workflow vs. Admin split-screen control, notes rollup, and SMS handoff.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 260" width="100%" role="img" aria-label="Role-Adaptive Workflow Map">
  <defs>
    <marker id="wf-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
      <path d="M0,1 L6,3.5 L0,6 Z" fill="#475569"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="880" height="260" rx="12" fill="#F8FAFC" stroke="#E2E8F0"/>

  <!-- Step 1 -->
  <rect x="20" y="96" width="130" height="68" rx="8" fill="#0F172A"/>
  <text x="85" y="122" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" text-anchor="middle">1. PIN Unlock</text>
  <text x="85" y="140" fill="#94A3B8" font-family="DM Sans, sans-serif" font-size="9.5" text-anchor="middle">Verify hash -&gt; Role</text>

  <!-- Step 2 -->
  <rect x="180" y="96" width="130" height="68" rx="8" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5"/>
  <text x="245" y="122" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" text-anchor="middle">2. Portal Hub</text>
  <text x="245" y="140" fill="#64748B" font-family="DM Sans, sans-serif" font-size="9.5" text-anchor="middle">Ticker + 8 Tiles</text>

  <!-- Lamar Branch -->
  <rect x="350" y="24" width="230" height="86" rx="8" fill="#ECFDF5" stroke="#34D399"/>
  <text x="366" y="46" fill="#065F46" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">3A. Lamar Brain-Dump Mode</text>
  <text x="366" y="64" fill="#047857" font-family="DM Sans, sans-serif" font-size="9.5">• Quick-add Projects, Tasks, Sub-tasks</text>
  <text x="366" y="79" fill="#047857" font-family="DM Sans, sans-serif" font-size="9.5">• Up/Down priority reorder</text>
  <text x="366" y="94" fill="#047857" font-family="DM Sans, sans-serif" font-size="9.5">• Append chronological notes</text>

  <!-- Admin Branch -->
  <rect x="350" y="148" width="230" height="88" rx="8" fill="#FDF2F8" stroke="#F472B6"/>
  <text x="366" y="170" fill="#831843" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">3B. Admin Split-Screen Control</text>
  <text x="366" y="188" fill="#9D174D" font-family="DM Sans, sans-serif" font-size="9.5">• Drag/resize synchronized timeline</text>
  <text x="366" y="203" fill="#9D174D" font-family="DM Sans, sans-serif" font-size="9.5">• FS dependency links + Auto-Cascade</text>
  <text x="366" y="218" fill="#9D174D" font-family="DM Sans, sans-serif" font-size="9.5">• SLA rules + Portal Admin console</text>

  <!-- Convergence: Notes Rollup + SMS + Audit + Digest -->
  <rect x="622" y="42" width="236" height="176" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="638" y="66" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">4. System Visibility &amp; Handoff</text>
  <line x1="638" y1="76" x2="842" y2="76" stroke="#E2E8F0"/>
  <text x="638" y="96" fill="#334155" font-family="DM Sans, sans-serif" font-size="10">• #notes-rollup grouped by Project &gt; Task</text>
  <text x="638" y="116" fill="#334155" font-family="DM Sans, sans-serif" font-size="10">• Jump &amp; Reply deep-link to FlowSLA</text>
  <text x="638" y="136" fill="#334155" font-family="DM Sans, sans-serif" font-size="10">• One-Tap SMS Update (sms: deep link)</text>
  <text x="638" y="156" fill="#334155" font-family="DM Sans, sans-serif" font-size="10">• Immutable Activity Log Drawer</text>
  <text x="638" y="176" fill="#334155" font-family="DM Sans, sans-serif" font-size="10">• Monday 7:00 AM Weekly Digest Preview</text>
  <text x="638" y="200" fill="#EC4899" font-family="JetBrains Mono, monospace" font-size="9">Persisted via dataService.ts</text>

  <!-- Edges -->
  <line x1="150" y1="130" x2="178" y2="130" stroke="#475569" stroke-width="1.6" marker-end="url(#wf-arr)"/>
  <path d="M 310 116 L 330 116 L 330 68 L 348 68" fill="none" stroke="#059669" stroke-width="1.6" marker-end="url(#wf-arr)"/>
  <path d="M 310 144 L 330 144 L 330 192 L 348 192" fill="none" stroke="#EC4899" stroke-width="1.6" marker-end="url(#wf-arr)"/>
  <line x1="580" y1="68" x2="620" y2="98" stroke="#475569" stroke-width="1.5" marker-end="url(#wf-arr)"/>
  <line x1="580" y1="192" x2="620" y2="162" stroke="#475569" stroke-width="1.5" marker-end="url(#wf-arr)"/>
</svg>`,
  },
  automation: {
    id: 'automation',
    title: 'Figure 7.1 — FlowSLA Auto-Cascade, SLA Engine & Scheduled Worker Pipeline',
    caption:
      'Deterministic event-driven execution for Build 1 dependency cascading & SLA state transitions, paired with Build 2 scheduled automation workers.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 250" width="100%" role="img" aria-label="Automation and SLA Engine Flow">
  <defs>
    <marker id="aut-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
      <path d="M0,1 L6,3.5 L0,6 Z" fill="#475569"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="880" height="250" rx="12" fill="#F8FAFC" stroke="#E2E8F0"/>

  <!-- Trigger Column -->
  <rect x="20" y="24" width="180" height="92" rx="8" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5"/>
  <text x="34" y="46" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">Trigger: Schedule Edit</text>
  <text x="34" y="65" fill="#475569" font-family="DM Sans, sans-serif" font-size="9.5">• Drag / Resize Bar</text>
  <text x="34" y="80" fill="#475569" font-family="DM Sans, sans-serif" font-size="9.5">• Due Date Input Change</text>
  <text x="34" y="95" fill="#475569" font-family="DM Sans, sans-serif" font-size="9.5">• New FS Link Created</text>

  <rect x="20" y="136" width="180" height="90" rx="8" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5"/>
  <text x="34" y="158" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">Trigger: Clock / State</text>
  <text x="34" y="177" fill="#475569" font-family="DM Sans, sans-serif" font-size="9.5">• Daily Cutoff (15:00)</text>
  <text x="34" y="192" fill="#475569" font-family="DM Sans, sans-serif" font-size="9.5">• Relative Turnaround (24h)</text>
  <text x="34" y="207" fill="#475569" font-family="DM Sans, sans-serif" font-size="9.5">• Hard Deadline Offset</text>

  <!-- Engine Column -->
  <rect x="246" y="24" width="270" height="92" rx="8" fill="#FDF2F8" stroke="#F472B6"/>
  <text x="262" y="46" fill="#831843" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">Dependency Cascade Engine (treeUtils.ts)</text>
  <text x="262" y="66" fill="#9D174D" font-family="DM Sans, sans-serif" font-size="9.5">Auto-Cascade ON: BFS shifts downstream chains</text>
  <text x="262" y="82" fill="#9D174D" font-family="DM Sans, sans-serif" font-size="9.5">Auto-Cascade OFF: Flags overlap Conflict badge</text>
  <text x="262" y="99" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="9">Cycle Guard: wouldCreateDependencyCycle()</text>

  <rect x="246" y="136" width="270" height="90" rx="8" fill="#ECFDF5" stroke="#34D399"/>
  <text x="262" y="158" fill="#065F46" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">SLA Rule Evaluator (slaEngine.ts)</text>
  <text x="262" y="177" fill="#047857" font-family="DM Sans, sans-serif" font-size="9.5">Evaluates On Track (Emerald) / At Risk (Amber)</text>
  <text x="262" y="193" fill="#047857" font-family="DM Sans, sans-serif" font-size="9.5">/ Breached (Rose) / Completed (Slate)</text>
  <text x="262" y="210" fill="#065F46" font-family="JetBrains Mono, monospace" font-size="9">Header Filters: All · At Risk · Breached</text>

  <!-- Outputs Column -->
  <rect x="562" y="24" width="296" height="92" rx="8" fill="#FFFFFF" stroke="#CBD5E1"/>
  <text x="578" y="46" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">Build 1 Immediate Actions (Live)</text>
  <text x="578" y="66" fill="#334155" font-family="DM Sans, sans-serif" font-size="9.5">• Append audit record to core.activity_logs</text>
  <text x="578" y="82" fill="#334155" font-family="DM Sans, sans-serif" font-size="9.5">• Refresh Hub SLA risk counters &amp; Digest Modal</text>
  <text x="578" y="98" fill="#334155" font-family="DM Sans, sans-serif" font-size="9.5">• Format One-Tap SMS Update snippet</text>

  <rect x="562" y="136" width="296" height="90" rx="8" fill="#EFF6FF" stroke="#93C5FD" stroke-dasharray="4 3"/>
  <text x="578" y="158" fill="#1E3A8A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">Build 2 Scheduled Workers (Planned)</text>
  <text x="578" y="177" fill="#1E40AF" font-family="DM Sans, sans-serif" font-size="9.5">• Monday 7:00 AM Cloud Scheduler Email Digest</text>
  <text x="578" y="193" fill="#1E40AF" font-family="DM Sans, sans-serif" font-size="9.5">• Twilio A2P SMS &amp; Voice Fulfillment Follow-Ups</text>
  <text x="578" y="209" fill="#1E40AF" font-family="DM Sans, sans-serif" font-size="9.5">• Automated Weekly Low-Stock Reorder Alerts</text>

  <!-- Arrows -->
  <line x1="200" y1="70" x2="244" y2="70" stroke="#475569" stroke-width="1.6" marker-end="url(#aut-arr)"/>
  <line x1="200" y1="181" x2="244" y2="181" stroke="#475569" stroke-width="1.6" marker-end="url(#aut-arr)"/>
  <line x1="516" y1="70" x2="560" y2="70" stroke="#475569" stroke-width="1.6" marker-end="url(#aut-arr)"/>
  <line x1="516" y1="181" x2="560" y2="181" stroke="#475569" stroke-width="1.6" marker-end="url(#aut-arr)"/>
</svg>`,
  },
  'qr-barcode': {
    id: 'qr-barcode',
    title: 'Figure 9.1 — Barcode / QR Bin Taxonomy & Lead Attribution Architecture',
    caption:
      'Unified scanning and routing topology connecting Warehouse 3-location bin barcodes (#warehouse, #product-search) and myProspect campaign QR/UTM attribution.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 220" width="100%" role="img" aria-label="QR and Barcode Architecture">
  <defs>
    <marker id="qr-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
      <path d="M0,1 L6,3.5 L0,6 Z" fill="#475569"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="880" height="220" rx="12" fill="#F8FAFC" stroke="#E2E8F0"/>

  <!-- Physical / Campaign Layer -->
  <rect x="22" y="26" width="210" height="74" rx="8" fill="#0F172A"/>
  <text x="38" y="49" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">Warehouse Bin Barcodes</text>
  <text x="38" y="68" fill="#F472B6" font-family="JetBrains Mono, monospace" font-size="9.5">Location &gt; Aisle &gt; Shelf &gt; Bin</text>
  <text x="38" y="85" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="9">e.g., LOC1.A04.S02.B11</text>

  <rect x="22" y="120" width="210" height="74" rx="8" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5"/>
  <text x="38" y="143" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">Campaign QR / UTM Links</text>
  <text x="38" y="162" fill="#475569" font-family="DM Sans, sans-serif" font-size="9.5">Print Flyers, Package Inserts, Ads</text>
  <text x="38" y="179" fill="#EC4899" font-family="JetBrains Mono, monospace" font-size="9">?utm_source=...&amp;campaign_id=...</text>

  <!-- Resolution Layer -->
  <rect x="286" y="26" width="256" height="74" rx="8" fill="#FFFFFF" stroke="#CBD5E1"/>
  <text x="302" y="49" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">#product-search &amp; #warehouse</text>
  <text x="302" y="68" fill="#475569" font-family="DM Sans, sans-serif" font-size="9.5">Multi-SKU keyword search (#extension)</text>
  <text x="302" y="85" fill="#475569" font-family="DM Sans, sans-serif" font-size="9.5">2D floor map highlight across 3 locations</text>

  <rect x="286" y="120" width="256" height="74" rx="8" fill="#FDF2F8" stroke="#F472B6"/>
  <text x="302" y="143" fill="#831843" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">myProspect External Spoke</text>
  <text x="302" y="162" fill="#9D174D" font-family="DM Sans, sans-serif" font-size="9.5">Dynamic landing routing &amp; scan attribution</text>
  <text x="302" y="179" fill="#9D174D" font-family="DM Sans, sans-serif" font-size="9.5">Lead lifecycle pipeline stage assignment</text>

  <!-- Data Layer -->
  <rect x="596" y="46" width="260" height="128" rx="8" fill="#EFF6FF" stroke="#93C5FD"/>
  <text x="612" y="70" fill="#1E3A8A" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">Shared Postgres &amp; Analytics Layer</text>
  <text x="612" y="92" fill="#1E40AF" font-family="JetBrains Mono, monospace" font-size="9.5">• ltree bin hierarchy (3 locations)</text>
  <text x="612" y="110" fill="#1E40AF" font-family="JetBrains Mono, monospace" font-size="9.5">• Shared E-Commerce SKU counts</text>
  <text x="612" y="128" fill="#1E40AF" font-family="JetBrains Mono, monospace" font-size="9.5">• core.activity_logs scan audit</text>
  <text x="612" y="146" fill="#1E40AF" font-family="JetBrains Mono, monospace" font-size="9.5">• Weekly low-stock reorder triggers</text>

  <line x1="232" y1="63" x2="284" y2="63" stroke="#475569" stroke-width="1.6" marker-end="url(#qr-arr)"/>
  <line x1="232" y1="157" x2="284" y2="157" stroke="#475569" stroke-width="1.6" marker-end="url(#qr-arr)"/>
  <line x1="542" y1="63" x2="594" y2="90" stroke="#475569" stroke-width="1.6" marker-end="url(#qr-arr)"/>
  <line x1="542" y1="157" x2="594" y2="132" stroke="#475569" stroke-width="1.6" marker-end="url(#qr-arr)"/>
</svg>`,
  },
};
