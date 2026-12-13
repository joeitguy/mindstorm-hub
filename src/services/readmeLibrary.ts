import type {
  OrganizationRecord,
  PortalTileRecord,
  ReadmeDocumentRecord,
} from '../types/schema';

export const MASTER_HUB_README_ID = 'readme-hub-master';

export const MASTER_SCREENSHOTS: Array<{
  id: string;
  path: string;
  title: string;
  caption: string;
}> = [
  {
    id: '01-pin-gate',
    path: '/assets/docs/screenshots/01-pin-gate.png',
    title: 'Figure S.1 — Front-Door PIN Lock Screen',
    caption:
      'Single front-door alphanumeric PIN authentication screen blocking all internal hash routes until validated.',
  },
  {
    id: '02-hub-dashboard',
    path: '/assets/docs/screenshots/02-hub-dashboard.png',
    title: 'Figure S.2 — Portal Hub Launcher & Culture Ticker',
    caption:
      'Configurable company branding, horizontal scrolling Culture & Support Ticker, 8 responsive box tiles, and subtle footer Portal Admin entry.',
  },
  {
    id: '03-flowsla-admin',
    path: '/assets/docs/screenshots/03-flowsla-admin.png',
    title: 'Figure S.3 — FlowSLA Admin Full Split-Screen Control Mode',
    caption:
      'Synchronized 3-level hierarchy tree, drag-and-drop timeline bars, curved Finish-to-Start SVG dependency arrows, Auto-Cascade toggle, and SLA filters.',
  },
  {
    id: '04-flowsla-lamar',
    path: '/assets/docs/screenshots/04-flowsla-lamar.png',
    title: 'Figure S.4 — Lamar Priority & Brain-Dump Mode + In-Context Note Drawer',
    caption:
      'Streamlined collaborator view with chronological append-only notes drawer and One-Tap SMS Update Helper.',
  },
  {
    id: '05-notes-rollup',
    path: '/assets/docs/screenshots/05-notes-rollup.png',
    title: 'Figure S.5 — Master Requirements & Notes Rollup (#notes-rollup)',
    caption:
      'Global system-perspective notes rollup grouped under Project -> Task headers with live filtering and Jump & Reply links.',
  },
  {
    id: '06-portal-admin',
    path: '/assets/docs/screenshots/06-portal-admin.png',
    title: 'Figure S.6 — Hidden Portal Admin Console (#admin)',
    caption:
      'Live white-label configuration console for Branding, Tile Manager, PIN Management, Culture Ticker, and Technical READMEs.',
  },
];

function buildMasterHubReadme(org: OrganizationRecord): string {
  return `# ${org.name} Hub & FlowSLA — Master Technical & Operational README

> **Authoritative Knowledge Base (20-Section Standard):** Designed for AI agents, future developers, white-label client deployments, project cloning, feature audits, integration planning, and executive operations. Every module, route, database object, and workflow below is verified directly against the current repository source code, with explicit markers distinguishing **Build 1 (Live Implemented)** from **Build 2 (Planned / Staged Architecture)**.

---

## Section 1 — Executive Overview

> **AI-Handoff Summary:** \`${org.name} Hub & FlowSLA\` is a white-labelable, single-app hybrid Hub-and-Spoke React + TypeScript operations portal built on a reusable multi-tenant blueprint (originating from the Mindstorm portal/marketing architecture). Build 1 runs zero-config in browser \`localStorage\` while mirroring a multi-schema PostgreSQL 16+ database (\`core\`, \`flowsla\`, \`lens\`) for seamless Build 2 Cloud SQL promotion.

### 1.1 Application Identity & Purpose
- **Application Name:** ${org.name} Hub & FlowSLA (White-Label Portal Architecture)
- **Primary Purpose:** Unify internal operational roadmaps, SLA cutoff enforcement, brain-dump requirements capture, team culture reinforcement, and standalone external SaaS spokes (\`myProspect\`, \`myPortal\`) behind a single front-door PIN security gate.
- **Target Users:**
  - **Business Owner / Operations Collaborator (Lamar — \`collaborator\`):** Needs a fast, zero-clutter mobile and desktop hub to launch tools, reprioritize roadmap projects, and capture ideas via brain-dump notes in seconds.
  - **System Administrator / Technical Operator (\`admin\`):** Needs full split-screen timeline scheduling, Finish-to-Start dependency cascading, SLA rule enforcement, immutable audit trails, white-label configuration, and technical README documentation.
  - **Future Operations Staff (\`staff\` — schema-ready):** Warehouse packers, fulfillment specialists, and customer support reps accessing Build 2 modules (\`#fulfillment\`, \`#warehouse\`, \`#product-search\`, \`#training-faq\`).

### 1.2 Industry Use Cases & Primary Business Value
- **E-Commerce & Multi-Location Fulfillment Operations:** Prevents missed 3:00 PM daily carrier pickups, tracks 24-hour returned-package escalations, and organizes 3-location warehouse inventory taxonomy (\`Location > Aisle > Shelf > Bin\`).
- **Lead & Marketing Operations Bridge:** Connects directly to standalone \`myProspect\` (Leads & Ads) and \`myPortal\` apps with role-aware query parameter handoff (\`?hub_role=admin|collaborator\`).
- **Dual-View Institutional Memory:** Eliminates lost text messages and overwritten notes by preserving every idea chronologically inside both item drawers and a filterable global rollup.

### 1.3 White-Label Capabilities & Supported Deployment Models

| Capability Area | Current Build 1 Implementation | Supported Deployment Models |
| --- | --- | --- |
| **Brand Identity** | Live-editable Company Name, Logo URL or uploaded Data URL, \`primary_hex\`, \`accent_hex\` | Standalone Single-Tenant SPA (Static / CDN / Cloud Run) |
| **Launcher Tiles** | Full CRUD, reorder, hide/show, custom cover images, Internal Tab or External URL modes | Hybrid Hub-and-Spoke (Internal SPA + External Public Spokes) |
| **Culture Ticker** | Live-editable scrolling strip with \`sla_reminder\`, \`support_tip\`, \`culture\` categories | Build 2 Full-Stack Cloud Run + Cloud SQL PostgreSQL 16+ |
| **Access Control** | Role-based alphanumeric PINs stored as salted hashes in \`core.users\` | White-Label Client Clone (Per-Client Database or \`org_id\` Tenant) |

---

## Section 2 — System Architecture

> **AI-Handoff Summary:** Frontend is a React 19 + TypeScript + Tailwind CSS v4 Vite SPA using hash-based client routing (\`window.location.hash\`). All state mutations route through \`src/services/dataService.ts\`, which persists \`WorkspaceStore\` to \`localStorage\` (\`gsf_hub_workspace_store_v1\`) and session tokens to \`sessionStorage\` (\`gsf_hub_auth_session_v1\`).

:::diagram:architecture

### 2.1 Frontend Framework & Runtime Stack
- **UI Library:** React \`19.0.1\` (\`react\`, \`react-dom\`) with strict TypeScript (\`typescript 7.0.2\`, \`tsc --noEmit\`).
- **Bundler & Dev Server:** Vite \`8.3.0\` configured on port \`3000\` (\`vite.config.ts\`), with \`@tailwindcss/vite\` \`4.3.3\` and \`@vitejs/plugin-react\`.
- **Icons & Motion:** \`lucide-react\` \`0.546.0\` for all UI iconography; CSS keyframe marquee with \`prefers-reduced-motion\` compliance.
- **Typography System:** Google Fonts pairing \`Plus Jakarta Sans\` (display/UI headers), \`DM Sans\` (body copy), and \`JetBrains Mono\` (\`font-mono-tabular\` for dates, SLA counters, PIN fields, and audit logs).

### 2.2 Backend & Persistence Architecture
- **Build 1 (Active):** Client-side \`DataService\` singleton (\`src/services/dataService.ts\`) enforcing all business rules, cascading deletes, dependency cycle checks, SLA updates, and append-only audit logging before serializing to \`localStorage\`.
- **Build 2 Target (Express + PostgreSQL 16+):** \`express 4.21.2\` + \`tsx\` server entry point (\`server.ts\`) mounting \`/api/*\` routes connected to Google Cloud SQL (PostgreSQL 16+) via PgBouncer, moving PIN verification server-side with \`pgcrypto\`.

### 2.3 Authentication & Storage Flow
1. Unauthenticated visits to ANY route (\`#hub\`, \`#flowsla\`, \`#notes-rollup\`, \`#admin\`, staged tabs) render \`PinGateScreen\`.
2. User enters alphanumeric PIN -> \`dataService.authenticatePin(pin)\` hashes via \`hashPin()\` and matches against \`core.users[].pin_hash\`.
3. Valid login writes \`AuthSession\` (\`user_id\`, \`display_name\`, \`role\`, \`authenticated_at\`) into \`sessionStorage\`.
4. Hash transitions inherit the active session automatically; clicking **Lock / Switch User** clears \`sessionStorage\` immediately.

:::screenshot:01-pin-gate

---

## Section 3 — Application Module Inventory

> **AI-Handoff Summary:** The codebase consists of **16 React UI components** under \`src/components/\`, **3 service modules** under \`src/services/\`, **4 pure logic modules** + **1 unit test suite** under \`src/lib/\`, and **1 canonical schema file** (\`src/types/schema.ts\`).

### 3.1 Core UI Modules & Pages Inventory

| Module / Component | File Path | Route / Trigger | Purpose | Inputs / Dependencies | Outputs / Side Effects | User Roles |
| --- | --- | --- | --- | --- | --- | --- |
| **App Shell & Router** | \`src/App.tsx\` | All hash routes | Unified state host, CSS var sync, hash router, auth gate | \`dataService\`, \`window.location.hash\` | Routes views, mutates \`WorkspaceStore\` | All |
| **PIN Gate Screen** | \`src/components/PinGateScreen.tsx\` | Unauthenticated | Front-door alphanumeric PIN authentication screen | \`organization\`, \`onAuthenticate\` | Creates \`AuthSession\` in \`sessionStorage\` | Unauthenticated |
| **Persistent Header** | \`src/components/PortalHeader.tsx\` | Global top bar | Configurable logo/name, Back to Hub, Notes, Digest, Audit, Lock | \`organization\`, \`session\`, \`currentRoute\` | Hash navigation, opens drawers/modals, locks session | Admin, Collaborator |
| **Culture Ticker** | \`src/components/CultureTicker.tsx\` | Global sub-header | Smooth scrolling marquee of SLA cutoffs, support tips & culture | \`culture_ticker[]\`, \`primaryHex\`, \`accentHex\` | Accessible pause/play, continuous marquee | Admin, Collaborator |
| **Portal Hub Dashboard** | \`src/components/HubDashboard.tsx\` | \`#hub\` | Responsive 8-tile launcher grid, live SLA/note counters, footer Admin | \`portal_tiles[]\`, live SLA counts | Launches internal/external routes, opens \`AdminPinModal\` | Admin, Collaborator |
| **FlowSLA Workspace** | \`src/components/FlowSlaWorkspace.tsx\` | \`#flowsla\` | Role-adaptive 3-level project/task manager, SLA filters, quick-add | \`items\`, \`dependencies\`, \`notes\`, \`autoCascade\` | CRUD items, priority reorder, SLA config, opens NoteDrawer | Admin (Split), Lamar (Brain-Dump) |
| **Timeline Canvas** | \`src/components/TimelineCanvas.tsx\` | \`#flowsla\` right pane | 30-day synchronized drag/resize bars & curved SVG FS dependency links | \`visibleRows\`, \`dependencies\`, \`canEdit\` | Shifts/resizes dates, adds/deletes FS links, conflict warnings | Admin (Edit), Lamar (Optional Preview) |
| **SLA Rule Modal** | \`src/components/SlaRuleModal.tsx\` | Row SLA click | Configure Daily Cutoff, Relative Turnaround, or Hard Deadline rules | \`FlowItemRecord\` | Saves \`SlaRuleConfig\` via \`dataService\` | Admin |
| **In-Context Note Drawer** | \`src/components/NoteDrawer.tsx\` | Row note count click | Append-only chronological notes per Project/Task + SMS helper strip | \`item\`, \`notes\`, \`session\` | Appends \`FlowNoteRecord\`, copies SMS snippet | Admin, Collaborator |
| **Notes Rollup View** | \`src/components/NotesRollupView.tsx\` | \`#notes-rollup\` | System-wide notes grouped by Project -> Task with 4-way filters | \`items\`, \`notes\` | Filtered view, Jump & Reply deep-links to \`#flowsla\` | Admin, Collaborator |
| **SMS Helper Modal** | \`src/components/SmsHelperModal.tsx\` | Header / Drawer CTA | Formats latest notes & top priorities into SMS snippet + \`sms:\` link | \`items\`, \`notes\`, \`adminPhone\` | Clipboard copy + native mobile \`sms:\` launch | Admin, Collaborator |
| **Activity Log Drawer** | \`src/components/ActivityLogDrawer.tsx\` | Header trigger | Slide-over immutable audit trail filterable by \`core\` / \`flowsla\` | \`activity_logs[]\` | Read-only chronological governance history | Admin, Collaborator |
| **Weekly Digest Modal** | \`src/components/WeeklyDigestModal.tsx\` | Header trigger | 7-day executive digest preview (SLAs, notes, completed milestones) | \`items\`, \`dependencies\`, \`notes\` | Plain-text clipboard export for Monday 7:00 AM worker | Admin, Collaborator |
| **Portal Admin Console** | \`src/components/AdminConsole.tsx\` | \`#admin\` (footer) | 5-tab white-label admin (Branding, Tiles, PINs, Ticker, READMEs) | \`organization\`, \`users\`, \`tiles\`, \`ticker\`, \`readmeOverrides\` | Live updates across portal + audit log entries | Admin (PIN-gated) |
| **Technical READMEs Viewer** | \`src/components/ReadmeViewer.tsx\` | \`#admin\` -> READMEs | 20-section Hub README + per-tile READMEs + diagrams + PDF export | \`organization\`, \`tiles\`, \`readmeOverrides\` | View, TOC jump, live edit, copy, \`.md\` & PDF export | Admin |
| **Staged & External Views** | \`src/components/StagedModuleView.tsx\` | \`#fulfillment\`, \`#warehouse\`, \`#product-search\`, \`#training-faq\`, \`#external/*\` | Build 2 staged roadmap specs & role-aware external launcher frame | \`route\` or \`PortalTileRecord\`, \`session\` | External launch with \`?hub_role=\` or return to Hub | Admin, Collaborator |
| **Icon Registry** | \`src/components/TileIcon.tsx\` | Tile Manager / Hub | Maps string \`icon_name\` keys to 17 crisp Lucide icon components | \`icon_name\` string | Accessible SVG icon rendering | Internal |

### 3.2 Pure Logic & Service Modules Inventory

| Module | File Path | Responsibility | Unit Tested |
| --- | --- | --- | --- |
| **DataService** | \`src/services/dataService.ts\` | Central CRUD, PIN auth, session management, localStorage persistence, audit appends | Yes |
| **Seed Data Factory** | \`src/services/seedData.ts\` | Deterministic first-boot seed (5 roadmap projects, 8 tiles, 5 ticker tips, SLAs, notes) | Yes |
| **README Library & Diagrams** | \`src/services/readmeLibrary.ts\`, \`src/services/readmeDiagrams.ts\` | 20-section Hub Master README, 8 tile READMEs, 2 function READMEs, dynamic custom scaffolds, 5 SVGs | Yes |
| **SLA Engine** | \`src/lib/slaEngine.ts\` | Deterministic evaluation of \`daily_cutoff\`, \`relative_turnaround\`, and \`hard_deadline\` | Yes |
| **Tree & Cascade Engine** | \`src/lib/treeUtils.ts\` | 3-level nesting guard, sibling reorder, subtree delete, FS cycle check, BFS auto-cascade, conflict detection | Yes |
| **Digest & SMS Formatter** | \`src/lib/digestFormatter.ts\` | SMS snippet + \`sms:\` URI builder and 7-day Weekly Digest aggregator | Yes |
| **PIN Hashing Helper** | \`src/lib/pinAuth.ts\` | Deterministic salted client-side hash (\`pgc$...\`) mimicking PostgreSQL \`pgcrypto\` | Yes |

:::screenshot:02-hub-dashboard

---

## Section 4 — Database Documentation (Data Dictionary)

> **AI-Handoff Summary:** The canonical TypeScript contract in \`src/types/schema.ts\` mirrors the Google Cloud SQL PostgreSQL 16+ multi-schema DDL (\`core\`, \`flowsla\`, \`lens\`) with extensions \`pgcrypto\` and \`ltree\`. Every entity below documents table name, purpose, columns, types, constraints, indexes, and live usage.

:::diagram:database

### 4.1 \`core.organizations\`
- **Purpose:** Stores single- or multi-tenant white-label branding, logo reference, and theme palette.
- **Indexes:** Primary Key on \`id (UUID)\`.

| Field | SQL Type | TS Type | Constraints / Default | Usage |
| --- | --- | --- | --- | --- |
| \`id\` | \`UUID\` | \`string\` | \`PRIMARY KEY DEFAULT gen_random_uuid()\` | Tenant root FK across all tables |
| \`name\` | \`TEXT\` | \`string\` | \`NOT NULL DEFAULT 'Get Sassy Family'\` | Rendered in PIN screen, header, title, digests |
| \`logo_url\` | \`TEXT\` | \`string \| null\` | Nullable | External URL or base64 Data URL; monogram fallback |
| \`primary_hex\` | \`VARCHAR(7)\` | \`string\` | \`DEFAULT '#0F172A'\` | Writes \`--brand-primary\` CSS variable |
| \`accent_hex\` | \`VARCHAR(7)\` | \`string\` | \`DEFAULT '#EC4899'\` | Writes \`--brand-accent\` CSS variable |
| \`updated_at\` | \`TIMESTAMPTZ\` | \`string\` | \`NOT NULL DEFAULT now()\` | Audit timestamp for branding edits |

### 4.2 \`core.users\`
- **Purpose:** Stores authenticated portal operators, roles, contact numbers for SMS handoff, and hashed PIN passcodes.
- **Relationships:** \`org_id REFERENCES core.organizations(id) ON DELETE CASCADE\`.
- **Indexes:** PK \`id\`, UNIQUE \`email\`, recommended index on \`(org_id, is_active)\`.

| Field | SQL Type | TS Type | Constraints | Usage |
| --- | --- | --- | --- | --- |
| \`id\` | \`UUID\` | \`string\` | \`PRIMARY KEY\` | Referenced by \`activity_logs.actor_id\` & \`notes.author_id\` |
| \`org_id\` | \`UUID\` | \`string\` | \`NOT NULL FK\` | Tenant scoping |
| \`display_name\` | \`TEXT\` | \`string\` | \`NOT NULL\` | \`Admin\` or \`Lamar\` shown in header, notes & audit logs |
| \`email\` | \`TEXT\` | \`string \| null\` | \`UNIQUE\` | Target for Build 2 Weekly Digest email delivery |
| \`phone_e164\` | \`VARCHAR(20)\` | \`string \| null\` | Nullable | Pre-populates recipient phone in \`sms:\` deep link |
| \`role\` | \`TEXT\` | \`'admin' \| 'collaborator' \| 'staff'\` | \`CHECK role IN (...)\` | Controls FlowSLA default layout & Admin access |
| \`pin_hash\` | \`TEXT\` | \`string\` | \`NOT NULL\` | Salted hash (\`pgc$...\` in Build 1; \`pgcrypto\` in Build 2) |
| \`is_active\` | \`BOOLEAN\` | \`boolean\` | \`DEFAULT true\` | Soft-disable account without breaking audit FKs |
| \`created_at\` | \`TIMESTAMPTZ\` | \`string\` | \`DEFAULT now()\` | Account provisioning timestamp |

### 4.3 \`core.portal_tiles\`
- **Purpose:** Configures the responsive box-tile launcher grid on \`#hub\`.
- **Relationships:** \`org_id REFERENCES core.organizations(id) ON DELETE CASCADE\`.
- **Indexes:** PK \`id\`, composite index \`(org_id, is_active, sort_order)\`.

| Field | SQL Type | TS Type | Constraints | Usage |
| --- | --- | --- | --- | --- |
| \`id\` | \`UUID\` | \`string\` | \`PRIMARY KEY\` | Tile identifier & external hash route key |
| \`title\` | \`TEXT\` | \`string\` | \`NOT NULL\` | Primary card heading & README title |
| \`subtitle\` | \`TEXT\` | \`string \| null\` | Nullable | 2-line operational summary |
| \`route_type\` | \`TEXT\` | \`'internal_tab' \| 'external_url'\` | \`CHECK\` | Determines hash navigation vs. \`ExternalPortalFrame\` |
| \`target_path\` | \`TEXT\` | \`string\` | \`NOT NULL\` | Hash route (\`#flowsla\`) or HTTPS destination URL |
| \`cover_image_url\` | \`TEXT\` | \`string \| null\` | Nullable | Optional full-bleed cover image with scrim overlay |
| \`icon_name\` | \`VARCHAR(50)\` | \`string\` | \`DEFAULT 'layers'\` | Maps to \`TileIcon.tsx\` Lucide fallback |
| \`badge_text\` | \`VARCHAR(30)\` | \`string \| null\` | Nullable | Status label (\`Active\`, \`Connected\`, \`Staged\`) |
| \`sort_order\` | \`INT\` | \`number\` | \`DEFAULT 0\` | Controls launcher grid ordering |
| \`is_active\` | \`BOOLEAN\` | \`boolean\` | \`DEFAULT true\` | Show/hide tile without deleting config |

### 4.4 \`core.culture_ticker\` & \`core.activity_logs\`
- **\`core.culture_ticker\`:** \`id\`, \`org_id\`, \`category\` (\`culture | support_tip | sla_reminder\`), \`message\`, \`sort_order\`, \`is_active\`. Index: \`(org_id, is_active, sort_order)\`.
- **\`core.activity_logs\`:** \`id (BIGINT GENERATED ALWAYS AS IDENTITY)\`, \`org_id\`, \`module\` (\`core | flowsla\`), \`entity_type\`, \`entity_id\`, \`actor_id\`, \`actor_name\`, \`action\`, \`summary\`, \`created_at\`. Index: \`(org_id, created_at DESC)\`. Strictly append-only.

### 4.5 \`flowsla.items\`, \`flowsla.dependencies\`, & \`flowsla.notes\`

| Table | Key Columns & Types | Relationships & Constraints | Usage |
| --- | --- | --- | --- |
| \`flowsla.items\` | \`id\`, \`org_id\`, \`parent_id (nullable)\`, \`depth (0\|1\|2)\`, \`title\`, \`sort_order\`, \`is_completed\`, \`completed_at\`, \`start_date (DATE)\`, \`due_date (DATE)\`, \`sla_rule (JSONB)\` | Self-referencing \`parent_id\`; strict \`CHECK (depth BETWEEN 0 AND 2)\`; index \`(org_id, parent_id, sort_order)\` | Powers left hierarchy tree, timeline bars, and SLA evaluations |
| \`flowsla.dependencies\` | \`id\`, \`org_id\`, \`predecessor_id\`, \`successor_id\`, \`type ('FS')\`, \`created_at\` | FKs to \`flowsla.items(id) ON DELETE CASCADE\`; UNIQUE \`(predecessor_id, successor_id)\` | Powers SVG curved arrows, Auto-Cascade BFS, and conflict warnings |
| \`flowsla.notes\` | \`id\`, \`org_id\`, \`project_id\`, \`item_id\`, \`scope ('project'\|'task')\`, \`author_id\`, \`author_name\`, \`author_role\`, \`body\`, \`created_at\` | FKs to \`flowsla.items(id)\` & \`core.users(id)\`; index \`(org_id, project_id, created_at DESC)\` | Powers In-Context \`NoteDrawer\` and \`#notes-rollup\` |

### 4.6 Example JSON Record (\`flowsla.items\`)
\`\`\`json
{
  "id": "task-fulfill-addr",
  "org_id": "org-gsf-0001",
  "parent_id": "proj-fulfillment",
  "depth": 1,
  "title": "Invalid shipping address preset SMS & email triggers",
  "sort_order": 0,
  "is_completed": false,
  "start_date": "2026-12-08",
  "due_date": "2026-12-11",
  "sla_rule": {
    "type": "daily_cutoff",
    "daily_cutoff_time": "15:00",
    "warning_window_minutes": 150
  }
}
\`\`\`

---

## Section 5 — User Workflows & Process Maps

> **AI-Handoff Summary:** All primary workflows operate end-to-end with zero dead clicks. Build 1 workflows run synchronously via \`dataService\`; marketing lead/ad/campaign/QR workflows bridge via \`myProspect\` (\`#external/tile-myprospect\`) and Build 2 roadmap modules.

:::diagram:workflows

### 5.1 Front-Door Authentication & Session Handoff
1. Navigate to application URL -> \`PinGateScreen\` intercepts all hash routes.
2. Enter \`getsassy1\` (Lamar) or \`mst1919!\` (Admin) -> submit.
3. \`dataService.authenticatePin()\` validates hash -> writes \`AuthSession\` to \`sessionStorage\`.
4. Navigate to any internal tile (\`#flowsla\`, \`#notes-rollup\`, staged tabs) with zero secondary login prompts.
5. Click **Lock / Switch User** in top-right header to clear session immediately.

### 5.2 Roadmap Brain-Dump & Priority Reordering (Lamar Workflow)
1. Click **Roadmap & Projects (FlowSLA)** tile -> opens in uncluttered **Priority & Brain-Dump Mode** (timeline hidden by default).
2. Type a new project in the quick-add input bar and press Enter -> project appends to \`flowsla.items\` and logs to \`core.activity_logs\`.
3. Click \`+ Task\` or \`+ Sub-task\` on any row -> submit inline child form.
4. Click Up/Down priority buttons to reorder siblings cleanly; double-click any title to rename inline.
5. Click the Note Count icon on any row -> append chronological note in \`NoteDrawer\` -> click **Copy Update Summary for Text** or **Open SMS** to ping Admin immediately.

:::screenshot:04-flowsla-lamar

### 5.3 Split-Screen Scheduling, Dependencies & SLA Control (Admin Workflow)
1. Sign in with Admin PIN (\`mst1919!\`) -> open \`#flowsla\` -> lands in **Full Split-Screen Control Mode** (7/5 responsive split).
2. Drag any timeline bar horizontally to shift \`start_date\` / \`due_date\`, or drag left/right bar edges to resize duration.
3. Hover any bar and drag its right-edge connector dot onto a downstream bar to create a **Finish-to-Start (FS)** curved SVG arrow (cycles automatically blocked). Click any existing arrow to unlink.
4. Toggle **Auto-Cascade: ON / OFF**: ON transitively pushes dependent successors forward; OFF preserves manual dates and flags overlaps with a crimson **Conflict** badge.
5. Click any row's SLA status indicator -> configure **Daily Cutoff**, **Relative Turnaround**, or **Hard Deadline** in \`SlaRuleModal\`. Filter via header segmented buttons (\`All\`, \`At Risk\`, \`Breached\`).

:::screenshot:03-flowsla-admin

### 5.4 Dual-View Requirements Rollup, Reporting & Administrative Maintenance
- **System Notes Audit (\`#notes-rollup\`):** Filter all notes by Keyword, Project, Author, or Scope (\`Project-Level\` vs. \`Task-Level\`) and click **Jump & Reply** to land directly on the target FlowSLA row with its Note Drawer open.
- **Weekly Reporting:** Click **Weekly Digest** in header -> review past 7 days of At-Risk/Breached SLAs, new brain-dump notes, and completed milestones -> click **Copy Plain-Text Digest**.
- **Governance Audit:** Click **Activity Log** -> filter by \`All Modules\`, \`FlowSLA\`, or \`Portal Core\` to inspect every append-only action.
- **Lead Generation, Campaign Creation & Prospect Registration (Connected Spoke):** Launch **myProspect (Leads & Ads)** tile from \`#hub\` -> passes \`?hub_role=<role>\` to standalone lead/ad pipeline system; track roadmap milestones under Project #3 in FlowSLA.
- **Administrative Maintenance:** Click subtle **Portal Admin** link in bottom-right footer of \`#hub\` (Admin enters directly; Collaborator elevates via \`AdminPinModal\`) -> update Branding, Tiles, PINs, Culture Ticker, or Technical READMEs live.

:::screenshot:05-notes-rollup

---

## Section 6 — Branding & White Labeling

> **AI-Handoff Summary:** White-label identity is 100% data-driven via \`core.organizations\`, \`core.portal_tiles\`, and \`core.culture_ticker\`, configurable live in \`Portal Admin (#admin)\` with zero code redeployment required.

### 6.1 Configurable Branding Surface Map

| Branding Element | Configuration Location | Storage Field | Live Behavior |
| --- | --- | --- | --- |
| **Company Name / Wordmark** | \`#admin -> Branding Settings\` | \`organization.name\` | Updates PIN screen, header, Hub heading, \`document.title\`, SMS/Digest headers |
| **Company Logo** | \`#admin -> Branding Settings\` | \`organization.logo_url\` | Accepts HTTPS URL or uploaded image (FileReader Data URL); automatic monogram emblem fallback on empty/error |
| **Primary Theme Color** | \`#admin -> Branding Settings\` | \`organization.primary_hex\` | Sets CSS var \`--brand-primary\` (PIN button, header Lock button, Culture Ticker backdrop, monogram) |
| **Accent Theme Color** | \`#admin -> Branding Settings\` | \`organization.accent_hex\` | Sets CSS var \`--brand-accent\` (active nav underline, ticker category labels, active tile icon tints, SMS CTA, Today timeline line) |
| **Tile Cover Banners** | \`#admin -> Tile Manager\` | \`portal_tiles[].cover_image_url\` | Renders full-bleed cover image with contrast scrim; includes one-click **Reset to Default Icon Card** |
| **Culture & SLA Ticker** | \`#admin -> Culture Ticker\` | \`culture_ticker[]\` | Editable operational reminders, support SOPs, and company culture reinforcement |
| **External Spoke URLs** | \`#admin -> Tile Manager\` | \`portal_tiles[].target_path\` | Points \`myProspect\`, \`myPortal\`, or custom partner portals to client-specific domains |
| **Partner Acronyms / Affiliate Vars / SMTP Templates** | Build 2 Extension (\`core.organizations\`) | Planned JSONB \`branding_meta\` & \`smtp_config\` | Not yet active in Build 1 client-only build; see Section 8 & Section 15 for Build 2 schema hooks |

:::screenshot:06-portal-admin

---

## Section 7 — Automation Engine

> **AI-Handoff Summary:** Build 1 executes real-time deterministic client automations (Finish-to-Start BFS dependency cascading, conflict detection, SLA status evaluation, and audit logging). Build 2 extends this with server-side Cloud Scheduler workers for email digests, Twilio fulfillment follow-ups, and low-stock reorder alerts.

:::diagram:automation

### 7.1 Build 1 Live Trigger-to-Action Matrix

| Trigger Event | Pure Logic Module | Automated Action | Audit Log Action |
| --- | --- | --- | --- |
| Predecessor bar moved/resized (\`auto_cascade = true\`) | \`applyDateUpdateWithCascade()\` | Transitively pushes downstream FS successors so \`succ.start_date >= pred.due_date\` | \`dates_updated\` (lists cascaded count) |
| Predecessor bar moved/resized (\`auto_cascade = false\`) | \`detectScheduleConflicts()\` | Highlights conflicting SVG arrow & successor bar with crimson \`Conflict\` warning | \`dates_updated\` |
| FS link drag dropped onto target bar | \`wouldCreateDependencyCycle()\` | Rejects cycles via BFS; otherwise links FS arrow & cascades if enabled | \`dependency_linked\` |
| Clock / SLA rule evaluation | \`evaluateSlaStatus()\` | Classifies item into \`on_track\`, \`at_risk\`, \`breached\`, or \`completed\` | Reflected in Hub counters, Filters & Digest |
| Item deletion confirmed | \`collectSubtreeIds()\` | Cascades delete across children, sub-tasks, notes & connected FS dependencies | \`deleted\` |

### 7.2 Build 2 Scheduled Tasks & Notification Workers (Architected Roadmap)
- **Monday 7:00 AM Weekly Digest Worker:** Cloud Scheduler calls \`POST /api/workers/weekly-digest\` reusing \`buildWeeklyDigestSummary()\` to email Admin & Lamar.
- **1:00 PM / 3:00 PM Carrier Pickup Guard:** Scans \`#fulfillment\` invalid address queue ahead of the 15:00 cutoff and triggers preset SMS/email/voice follow-ups.
- **Weekly Low-Stock Reorder Worker:** Evaluates 3-location warehouse bin thresholds and emails vendor reorder sheets.

---

## Section 8 — Email System

> **AI-Handoff Summary:** Build 1 operates strictly client-side with **no live SMTP credentials in browser code** (per security constraints). Instead, Build 1 ships the complete **Weekly Digest Preview Modal** (\`WeeklyDigestModal.tsx\`) and plain-text payload generator (\`buildWeeklyDigestSummary()\`) ready to connect to a Build 2 server-side SMTP/transactional email worker.

### 8.1 Build 1 Implemented Capabilities
- **Executive Digest Formatting:** Generates both structured UI preview and clean plain-text email copy summarizing 7-day notes, completed milestones, and At-Risk/Breached SLAs.
- **One-Tap Clipboard Export:** Allows Admin to paste directly into Gmail/Workspace or test payloads prior to SMTP provisioning.

### 8.2 Build 2 Server-Side SMTP & Template Architecture (Planned)
- **Provider Support:** Google Workspace SMTP Relay, SendGrid, Postmark, or Amazon SES configured strictly via server-side environment variables (\`SMTP_HOST\`, \`SMTP_PORT\`, \`SMTP_USER\`, \`SMTP_PASS\`, \`SMTP_FROM\`).
- **Merge Tag Contract (Planned):** \`{{org.name}}\`, \`{{recipient.display_name}}\`, \`{{digest.window_start}}\`, \`{{digest.window_end}}\`, \`{{sla.breached_count}}\`, \`{{order.shipping_address}}\`, \`{{order.cutoff_time}}\`.
- **Failure Handling & Retries:** Exponential backoff queue (3 attempts: 1m, 5m, 15m) writing delivery status records (\`email_sent\`, \`email_failed\`) into \`core.activity_logs\`.

---

## Section 9 — QR Code & Barcode Platform

> **AI-Handoff Summary:** In Build 1, physical scanning and campaign attribution are staged cleanly across two internal modules (\`#warehouse\`, \`#product-search\`) and one connected external spoke (\`myProspect\`). No client-side QR image generator library is bundled yet; Build 2 wires dynamic barcode/QR scanning directly to PostgreSQL \`ltree\` paths.

:::diagram:qr-barcode

### 9.1 Warehouse Barcode Taxonomy (\`#warehouse\` & \`#product-search\`)
- **Uniform Path Standard:** \`Location > Aisle > Shelf > Bin\` (PostgreSQL \`ltree\`, e.g., \`LOC1.A04.S02.B11\`).
- **Multi-SKU Tag Lookup:** Supports keyword and hashtag queries (such as \`#extension\`) resolving instantly across all 3 warehouse locations.
- **2D Floor Map Sync:** Planned interactive floor maps highlight exact target bins during picking, put-away, and cycle counting.

### 9.2 Dynamic Marketing QR & Attribution (\`myProspect\` Spoke)
- Dynamic QR generation, scan telemetry, landing page routing, and UTM attribution live in the connected standalone **myProspect (Leads & Ads)** application linked from \`#hub\` (\`tile-myprospect\`).

---

## Section 10 — Marketing Asset Generation & Content Workflows

> **AI-Handoff Summary:** Get Sassy Family Hub delegates ad creative, lead capture, and campaign asset generation to the connected **myProspect (Leads & Ads)** spoke while providing in-Hub brand asset management (Logo & Tile Cover uploads) and Support SOP/canned response templates (\`#training-faq\`).

| Capability | Current Build 1 Status | Location / Path |
| --- | --- | --- |
| **Brand Logo & Tile Cover Uploads** | Live (FileReader Data URL + URL fallback) | \`#admin -> Branding Settings\` & \`Tile Manager\` |
| **Ad Builder & Lead Pipeline** | Connected External Spoke (\`myProspect\`) | \`#hub -> myProspect (Leads & Ads)\` |
| **Canned Customer Support Responses** | Staged Build 2 Module (\`Training & FAQ CRM\`) | \`#training-faq\` + Roadmap Project #4 |
| **Custom E-Commerce Catalog Assets** | Planned Build 2 (Shared Inventory Schema) | Roadmap Project #5 in \`#flowsla\` |

---

## Section 11 — Security Architecture & Hardening

> **AI-Handoff Summary:** Build 1 enforces a strict front-door PIN gate, \`sessionStorage\` session isolation, salted PIN hashing (\`pinAuth.ts\`), zero inline HTML injection (React JSX Markdown renderer), and zero hardcoded API secrets. Build 2 transitions authentication to server-side \`pgcrypto\` and HTTP-only cookies.

### 11.1 Current Security Controls (Build 1)
- **Front-Door Gate:** \`App.tsx\` refuses to render any protected route or modal when \`session === null\`.
- **Admin Elevation Gate:** Collaborators cannot open \`#admin\` directly; clicking footer \`Portal Admin\` or navigating to \`#admin\` requires Admin PIN verification via \`AdminPinModal\`.
- **PIN Obfuscation:** PIN passcodes are hashed via deterministic salted dual-mix (\`pgc$...\`) before persistence in \`localStorage\`, preventing casual plaintext exposure.
- **Safe Rendering & External Links:** All Markdown/user notes render through React JSX nodes (no \`dangerouslySetInnerHTML\`). External images enforce \`referrerPolicy="no-referrer"\`; external links use \`rel="noopener noreferrer"\` without \`window.open\`.
- **Immutable Audit Trail:** No UI action can edit or delete \`core.activity_logs\` records.

### 11.2 Priority Security Upgrades for Build 2 Production
1. **Server-Side \`pgcrypto\` Verification:** Move \`authenticatePin\` and \`verifyAdminPin\` to Express backend \`POST /api/auth/pin\` so \`pin_hash\` values are never sent to the browser.
2. **HTTP-Only Signed Cookies + Rate Limiting:** Replace \`sessionStorage\` with \`HttpOnly; Secure; SameSite=Lax\` JWT/session cookies and add brute-force throttling (e.g., 5 attempts / 15 minutes per IP).
3. **Row-Level Tenant Isolation:** Enforce \`WHERE org_id = $session_org_id\` (or PostgreSQL RLS policies) on every query for multi-client white-label deployments.
4. **Secret Management:** Store \`DATABASE_URL\`, \`SMTP_PASS\`, and \`TWILIO_AUTH_TOKEN\` exclusively in Google Cloud Secret Manager / server \`process.env\`.

---

## Section 12 — Integrations

| Integration | Status | Direction | Technical Details |
| --- | --- | --- | --- |
| **myProspect (Leads & Ads)** | Connected (Build 1) | Outbound Spoke | Configurable external tile appending \`?hub_role=admin\|collaborator\` via \`ExternalPortalFrame\` |
| **myPortal** | Connected (Build 1) | Outbound Spoke | Configurable external tile with role handoff & persistent \`<- Back to Hub\` return |
| **Mobile Native SMS (\`sms:\`)** | Live (Build 1) | Outbound Deep Link | \`SmsHelperModal\` & \`NoteDrawer\` generate RFC-compatible \`sms:<e164>?&body=...\` links |
| **Google Fonts CDN** | Live (Build 1) | Inbound Asset | Loads \`Plus Jakarta Sans\`, \`DM Sans\`, and \`JetBrains Mono\` in \`index.html\` |
| **Google Cloud SQL (PostgreSQL 16+)** | Blueprint Ready (Build 2) | Primary DB | Multi-schema DDL (\`core\`, \`flowsla\`, \`lens\`) with \`pgcrypto\` & \`ltree\` + PgBouncer |
| **Twilio A2P 10DLC SMS / Voice** | Planned (Build 2) | Outbound Alerts | Replaces manual SMS snippet copy with automated fulfillment & returned-package alerts |
| **SMTP / Google Workspace Mail** | Planned (Build 2) | Outbound Digest | Powers Monday 7:00 AM Weekly Digest and weekly low-stock reorder emails |

---

## Section 13 — API & Webhook Reference

> **AI-Handoff Summary:** Build 1 exposes a strongly typed TypeScript \`DataService\` API (\`src/services/dataService.ts\`). Every method maps 1:1 to a Build 2 REST endpoint under \`/api/v1/*\`, enabling a drop-in backend swap without refactoring React components.

### 13.1 Build 1 \`DataService\` -> Build 2 REST Endpoint Mapping

| DataService Method (Live Build 1) | Build 2 REST Endpoint | Auth Required | Request Payload / Params | Response |
| --- | --- | --- | --- | --- |
| \`authenticatePin(pin)\` | \`POST /api/v1/auth/pin\` | Public | \`{ "pin": "string" }\` | \`AuthSession\` or \`401\` |
| \`getWorkspace()\` | \`GET /api/v1/workspace\` | Session | None | \`WorkspaceStore\` |
| \`updateBranding(actor, updates)\` | \`PATCH /api/v1/core/organization\` | Admin | \`{ name, logo_url, primary_hex, accent_hex }\` | Updated \`OrganizationRecord\` |
| \`saveTile(actor, tile)\` | \`POST / PUT /api/v1/core/tiles\` | Admin | \`PortalTileRecord\` payload | Updated tile list |
| \`updateUserPin(actor, userId, pin)\` | \`PATCH /api/v1/core/users/:id/pin\` | Admin | \`{ "new_pin": "string" }\` | \`204 No Content\` |
| \`saveTicker(actor, ticker)\` | \`POST / PUT /api/v1/core/ticker\` | Admin | \`CultureTickerRecord\` payload | Updated ticker list |
| \`createFlowItem(actor, params)\` | \`POST /api/v1/flowsla/items\` | Session | \`{ parent_id, title, start_date, due_date }\` | \`FlowItemRecord\` |
| \`updateFlowItemDates(actor, id, s, d)\` | \`PATCH /api/v1/flowsla/items/:id/dates\` | Session | \`{ start_date, due_date }\` | Updated items + \`cascadedIds[]\` |
| \`updateFlowItemSla(actor, id, rule)\` | \`PATCH /api/v1/flowsla/items/:id/sla\` | Admin | \`SlaRuleConfig\` | Updated \`FlowItemRecord\` |
| \`addDependency(actor, pred, succ)\` | \`POST /api/v1/flowsla/dependencies\` | Admin | \`{ predecessor_id, successor_id, type: "FS" }\` | Dependency or \`409 Cycle\` |
| \`addNote(actor, itemId, body)\` | \`POST /api/v1/flowsla/notes\` | Session | \`{ item_id, body }\` | Appended \`FlowNoteRecord\` |
| \`saveReadmeOverride(actor, id, t, c)\` | \`PUT /api/v1/core/readmes/:id\` | Admin | \`{ title, content }\` | Persisted override |

### 13.2 Planned Build 2 Inbound Webhooks
- \`POST /api/v1/webhooks/carrier-exception\` — Ingests USPS/UPS invalid address or return-to-sender events into \`#fulfillment\` with HMAC signature verification.
- \`POST /api/v1/webhooks/twilio-status\` — Logs outbound SMS/voice delivery confirmations into \`core.activity_logs\`.

---

## Section 14 — Deployment Guide

### 14.1 Environment Variables (\`.env.example\`)

| Variable | Required In | Description |
| --- | --- | --- |
| \`GEMINI_API_KEY\` | Optional (Future AI features) | Injected server-side by AI Studio runtime; never exposed to client bundle |
| \`APP_URL\` | Production / OAuth / Self-links | Hosted Cloud Run service URL |
| \`DATABASE_URL\` | Build 2 (Cloud SQL) | PostgreSQL 16+ PgBouncer connection string |
| \`SESSION_SECRET\` | Build 2 (Express Auth) | 32+ byte random signing secret for HTTP-only cookies |
| \`SMTP_HOST / USER / PASS\` | Build 2 (Email Worker) | Transactional SMTP credentials for Monday 7:00 AM digest |

### 14.2 Local Verification, Build & Production Publish Commands
\`\`\`bash
# 1. Install dependencies
npm install

# 2. Run deterministic unit tests (SLA engine, tree math, dependencies, PIN auth, README library)
npx --yes tsx --test src/lib/engine.test.ts

# 3. TypeScript static verification
npm run lint

# 4. Production Vite bundle (outputs to /dist and copies static assets)
npm run build

# 5. Preview production bundle on port 3000
npx vite preview --port=3000 --host=0.0.0.0
\`\`\`

---

## Section 15 — White-Label Client Deployment Checklist

Follow this exact checklist when cloning this repository for a new white-label client:

| Step | Area | Exact Action Required | File / UI Location |
| --- | --- | --- | --- |
| **1** | **Company Identity** | Set Client Name, Logo URL/upload, \`primary_hex\`, and \`accent_hex\` | \`#admin -> Branding Settings\` (or defaults in \`seedData.ts\` + \`index.html\` + \`metadata.json\`) |
| **2** | **Access PINs** | Rotate default Admin (\`mst1919!\`) and Collaborator (\`getsassy1\`) PINs and set real user emails & E.164 phones | \`#admin -> PIN Management\` & \`src/services/seedData.ts\` |
| **3** | **Launcher Tiles** | Configure client's external URLs (\`myProspect\`, \`myPortal\`, CRM) and hide unused staged tiles | \`#admin -> Tile Manager\` |
| **4** | **Culture Ticker** | Replace Get Sassy Family carrier cutoff & support tips with client SOPs and cutoffs | \`#admin -> Culture Ticker\` |
| **5** | **Roadmap Seed Data** | Replace Lamar's 5 seed projects in \`createSeedWorkspace()\` with client's initial roadmap | \`src/services/seedData.ts\` |
| **6** | **Custom Domain & TLS** | Map client custom domain (e.g., \`hub.clientdomain.com\`) to Cloud Run service & update \`APP_URL\` | Google Cloud Run Domain Mapping |
| **7** | **SMTP & SMS (Build 2)** | Provision client's verified sending domain (SPF/DKIM/DMARC) and Twilio A2P brand registration | Server environment secrets |
| **8** | **Client Documentation** | Customize any tile README inside \`#admin -> READMEs\` and export fresh PDF | \`#admin -> READMEs\` |

---

## Section 16 — AI Handoff Section (Machine-Optimized Reference)

> **CRITICAL FOR CONTINUING AI AGENTS:** Read this section first before modifying code. It summarizes exact invariants, naming conventions, constraints, and file ownership so you can extend Build 1 or migrate to Build 2 without introducing regressions.

### 16.1 System Summary & Core Invariants
- **Single-App Hash Architecture:** Never split internal modules into separate SPAs. Keep all internal routes (\`#hub\`, \`#flowsla\`, \`#notes-rollup\`, \`#admin\`, staged tabs) inside \`src/App.tsx\` behind \`PinGateScreen\`.
- **Strict 3-Level FlowSLA Depth:** \`depth\` MUST stay strictly \`0\` (Project), \`1\` (Task), or \`2\` (Sub-task). Enforced by \`getChildDepth()\` in \`src/lib/treeUtils.ts\`. Never allow depth 3+.
- **Finish-to-Start Only:** Per Segment 2 scope boundary, only \`type: 'FS'\` dependencies exist. Do NOT add Start-to-Finish math, resource leveling, or timesheet billing.
- **Row-for-Row Vertical Sync:** When \`showTimeline === true\`, left pane rows and right \`TimelineCanvas\` rows MUST share \`TIMELINE_ROW_HEIGHT = 48\` px and \`44px\` headers so horizontal alignment never drifts.
- **Append-Only Notes & Logs:** Never add edit/delete buttons to \`flowsla.notes\` or \`core.activity_logs\`.

### 16.2 File & Naming Conventions
- Pure domain math lives in \`src/lib/*.ts\` with zero React/DOM imports so \`npx --yes tsx --test src/lib/engine.test.ts\` runs in < 1 second.
- All state mutations MUST flow through \`dataService\` (\`src/services/dataService.ts\`) and call \`appendAudit()\`.
- Database field names use \`snake_case\` matching PostgreSQL DDL (\`start_date\`, \`due_date\`, \`pin_hash\`, \`sort_order\`, \`cover_image_url\`).
- UI styling uses Tailwind CSS v4 utilities (\`@import "tailwindcss";\`), zero \`window.alert\` / \`window.confirm\` / \`window.open\` (iframe compatibility).

### 16.3 Known Constraints & Future Expansion Areas
- **Current Build 1 Constraints:** Data lives in browser \`localStorage\` (per-browser, single-device); file uploads store as base64 Data URLs (keep images < 500 KB to avoid 5 MB quota pressure).
- **Build 2 Expansion Order:** (1) Express + Cloud SQL PostgreSQL 16+ API backing \`dataService.ts\`; (2) Server-side \`pgcrypto\` auth; (3) \`#fulfillment\` exception queue + Twilio A2P; (4) \`#warehouse\` + \`#product-search\` 3-location \`ltree\` floor maps; (5) \`#training-faq\` SOP CRM; (6) Custom E-Commerce Storefront sharing inventory schema.

---

## Section 17 — Technical Debt & Recommended Improvements

| Priority | Category | Finding / Gap | Recommended Remediation |
| --- | --- | --- | --- |
| **P0 (High)** | Persistence & Sync | \`localStorage\` does not sync between Lamar's phone and Admin's desktop in real time | Swap \`DataService\` internals to Express + Cloud SQL PostgreSQL 16+ REST API |
| **P0 (High)** | Auth Hardening | PIN hash verification currently executes in client JS | Move PIN verification to server-side \`pgcrypto\` with HTTP-only cookies & rate limiting |
| **P1 (Medium)** | Image Storage | Uploaded logos & tile covers persist as base64 strings inside \`localStorage\` | Upload to Google Cloud Storage (GCS) signed buckets and persist HTTPS URLs |
| **P1 (Medium)** | Timeline Mobile UX | Horizontal timeline drag/link is optimized for desktop pointer events | Keep Lamar's Brain-Dump default on mobile; add touch-friendly date stepper if mobile timeline editing is later requested |
| **P2 (Low)** | Automated Notifications | Weekly Digest & SMS Update Helper require manual click-to-copy/send in Build 1 | Connect Cloud Scheduler Monday 7:00 AM SMTP worker + Twilio A2P 10DLC |
| **P2 (Low)** | Search Indexing | Client-side array filtering works cleanly up to ~5,000 items/notes | Add PostgreSQL \`tsvector\` GIN full-text indexes on \`flowsla.notes.body\` and \`flowsla.items.title\` in Build 2 |

---

## Section 18 — Change Log System

### Version History

| Version | Date | Scope | Key Changes |
| --- | --- | --- | --- |
| **v1.0.0** | 2026-12-06 | Build 1 Initial Release | Implemented PIN Gate, Portal Hub, Culture Ticker, 8 Launcher Tiles, Role-Adaptive FlowSLA (3-level tree, drag/resize timeline, FS SVG dependencies, Auto-Cascade, SLA Engine), Dual-View Notes, SMS Helper, Activity Log, Weekly Digest Preview, and 4-tab Portal Admin. |
| **v1.1.0** | 2026-12-06 | Admin Documentation | Added **READMEs** tab in Portal Admin housing the Hub Technical README and per-tile/per-function READMEs with live Markdown editing, copy, and \`.md\` download. |
| **v1.2.0** | 2026-12-09 | 20-Section Authoritative PDF | Upgraded Master README to the full 20-section AI-consumable technical reference with 5 inline SVG architecture/ERD/workflow diagrams, 6 live application screenshots, interactive TOC, and downloadable 20+ page PDF artifact. |

### Release Entry Template (For Future Versions)
\`\`\`markdown
### vX.Y.Z — YYYY-MM-DD — [Release Title]
- **Added:** [New modules, routes, or database tables]
- **Changed:** [Workflow, SLA, or UI adjustments]
- **Fixed:** [Bug fixes & edge-case patches]
- **Migration Notes:** [SQL DDL migrations or env var additions]
\`\`\`

---

## Section 19 — Appendix (Glossary, Field Definitions & Acronyms)

### 19.1 Acronyms & Technical Terms

| Term / Acronym | Definition |
| --- | --- |
| **SLA** | Service Level Agreement — enforceable operational deadline rule (\`daily_cutoff\`, \`relative_turnaround\`, \`hard_deadline\`). |
| **FS Dependency** | Finish-to-Start dependency — successor task cannot start until predecessor task finishes (\`succ.start_date >= pred.due_date\`). |
| **Auto-Cascade** | FlowSLA mode that transitively shifts downstream FS tasks forward whenever a blocking predecessor moves later. |
| **Hub-and-Spoke** | Architecture consolidating internal tools in one PIN-gated SPA while launching standalone public apps via external URL tiles. |
| **Dual-View Notes** | Simultaneous Product Perspective (in-context drawer per item) and System Perspective (global \`#notes-rollup\` grouped feed). |
| **DDL** | Data Definition Language — PostgreSQL \`CREATE SCHEMA\` / \`CREATE TABLE\` schema blueprint. |
| **\`pgcrypto\`** | PostgreSQL cryptographic extension used in Build 2 for server-side bcrypt/crypt PIN verification. |
| **\`ltree\`** | PostgreSQL hierarchical label tree extension enabling fast \`Location > Aisle > Shelf > Bin\` warehouse queries. |
| **E.164** | International phone formatting standard (e.g., \`+15550191919\`) stored in \`core.users.phone_e164\`. |
| **A2P 10DLC** | Application-to-Person 10-Digit Long Code carrier registration required for automated US SMS via Twilio. |
| **SOP** | Standard Operating Procedure stored in the Build 2 Training & FAQ CRM (\`#training-faq\`). |
| **SKU** | Stock Keeping Unit tracked across 3 warehouse locations and the planned Custom E-Commerce Storefront. |

### 19.2 Browser Storage Keys Reference
- \`localStorage['gsf_hub_workspace_store_v1']\`: Complete serialized \`WorkspaceStore\` JSON document.
- \`sessionStorage['gsf_hub_auth_session_v1']\`: Active tab \`AuthSession\` cleared automatically on Lock or tab close.

---

## Section 20 — Executive Summary

> **AI-Handoff Summary:** Build 1 delivers a complete, zero-config, production-ready operational Hub and FlowSLA workspace verified with automated unit tests and real headless browser checks, with a clean, rewrite-free bridge to Google Cloud SQL PostgreSQL 16+ for Build 2 scale.

### 20.1 Full Platform Summary & Key Capabilities
The **${org.name} Hub & FlowSLA** platform unites front-door PIN access control, live white-label branding, a culture & SLA reinforcement ticker, an 8-tile application launcher, a role-adaptive 3-level project & SLA engine with interactive drag-and-drop dependencies, dual-view chronological brain-dump notes, one-tap SMS update formatting, an immutable audit log, a Weekly Digest preview, and an embedded 20-section technical README & PDF knowledge base.

### 20.2 Competitive Advantages & White-Label Value
- **Zero Enterprise Bloat:** Purpose-built for fast solo/duo and small-team operations — Lamar opens directly into a distraction-free Brain-Dump list while Admin gets visual dependencies and SLA enforcement in one click.
- **Instant White-Label Rebranding:** Every logo, color, tile, ticker tip, PIN, and technical README can be reconfigured live in Portal Admin, enabling rapid client cloning across e-commerce, marketing, logistics, and service businesses.
- **Schema-First Durability:** Because Build 1's \`dataService\` maps 1:1 to the multi-schema PostgreSQL 16+ blueprint (\`core\`, \`flowsla\`, \`lens\`), upgrading to multi-user cloud persistence requires zero UI rewrites.

### 20.3 Phased Future Roadmap (Build 2 & Beyond)
1. **Phase 2A — Cloud SQL & Server Auth:** Deploy Express + PgBouncer + PostgreSQL 16+ (\`pgcrypto\` PIN auth + multi-device real-time sync).
2. **Phase 2B — Fulfillment & Automated Communications:** Activate \`#fulfillment\` exception queue, Twilio A2P SMS/voice follow-ups, and Monday 7:00 AM automated Weekly Digest emails.
3. **Phase 2C — 3-Location Warehouse & Barcode Intelligence:** Activate \`#warehouse\` 2D floor maps and \`#product-search\` \`#extension\` multi-SKU scanner backed by \`ltree\`.
4. **Phase 2D — Support CRM & Custom Storefront:** Activate \`#training-faq\` SOP library and launch the Custom E-Commerce Storefront directly on the shared inventory schema.
`;
}

const TILE_README_TEMPLATES: Record<string, { badge: string; content: string }> = {
  '#flowsla': {
    badge: 'Active · Core Engine',
    content: `# Roadmap & Projects (FlowSLA) — Technical README

**Route:** \`#flowsla\`  
**Primary Components:** \`src/components/FlowSlaWorkspace.tsx\`, \`src/components/TimelineCanvas.tsx\`, \`src/components/SlaRuleModal.tsx\`  
**Pure Logic Modules:** \`src/lib/treeUtils.ts\`, \`src/lib/slaEngine.ts\`

## 1. Purpose & Role-Adaptive Behavior
FlowSLA is a lightweight, 3-level nested project & SLA manager tailored for solo/duo execution:
- **Lamar (\`getsassy1\`) — Priority & Brain-Dump Mode:** Opens to a clean, uncluttered hierarchy list without timeline or SLA configuration overhead. Supports rapid project/task/sub-task creation, priority reordering, inline due dates, and one-tap brain-dump notes. Includes an optional **Show Timeline** toggle.
- **Admin (\`mst1919!\`) — Full Split-Screen Control Mode:** Opens with the synchronized 7/5 dual-pane layout featuring the interactive timeline canvas, Finish-to-Start dependency linking, Auto-Cascade toggle, and clickable SLA rule configuration.

## 2. Strict 3-Level Nesting Rules
- **Depth 0:** Project (\`+ Task\` enabled)
- **Depth 1:** Task (\`+ Sub-task\` enabled)
- **Depth 2:** Sub-task (leaf node — further nesting disabled by \`getChildDepth()\`)

## 3. Interactive Timeline & Finish-to-Start Dependencies
- **Row-for-Row Sync:** Expanding or collapsing branches in the left pane immediately updates row positions on the right timeline (\`48px\` fixed row pitch).
- **Drag & Resize:** Drag task bars horizontally to shift dates, or drag left/right edges to adjust duration.
- **FS Linking:** Drag from a bar's right-edge connector circle to a successor bar to create an SVG Finish-to-Start arrow. Click any arrow to delete the link. Circular loops are blocked automatically.
- **Auto-Cascade:** When **ON**, moving a predecessor forward pushes downstream tasks forward transitively. When **OFF**, overlapping dates surface a crimson \`Conflict\` warning.

## 4. SLA Engine Rules
Configure per row via \`SlaRuleModal\`:
- **Daily Cutoff** (e.g., \`15:00\` carrier pickup with 120m warning window)
- **Relative Turnaround** (e.g., \`24h\` from creation or latest predecessor completion)
- **Hard Deadline** (strict date/time with configurable warning offset)

## 5. Seed Roadmap Projects
1. Fulfillment & Customer Follow-Up Automation
2. Warehouse Product Tracking & Mapping (3 Locations)
3. myProspect (Lead & Ad Management)
4. Training & FAQ CRM
5. Custom E-Commerce Storefront (Shopify Alternative)
`,
  },
  '#notes-rollup': {
    badge: 'Active · Dual-View Notes',
    content: `# All Notes & Requirements (#notes-rollup) — Technical README

**Route:** \`#notes-rollup\`  
**Primary Components:** \`src/components/NotesRollupView.tsx\`, \`src/components/NoteDrawer.tsx\`

## 1. Purpose (System Perspective)
While FlowSLA provides in-context **Product Perspective** notes inside each Project and Task drawer, \`#notes-rollup\` provides the **System Perspective** — a global chronological feed of every requirement and brain-dump note across the entire workspace.

## 2. Hierarchy Grouping
Notes are grouped cleanly under two-tier headers:
- **Project Header:** Top-level roadmap project sorted by current priority (\`sort_order\`) with an \`Open in FlowSLA ->\` link.
- **Scope / Item Sub-Header:** \`Project Title -> Project-Level Notes\` or \`Project Title -> Task / Sub-task Title\` with a \`Jump & Reply ->\` button that routes to \`#flowsla\`, expands ancestor branches, highlights the row, and opens its Note Drawer.

## 3. Filtering & Search
- **Keyword Search:** Live case-insensitive matching across note body, project title, and task/sub-task title.
- **Project Filter:** Scope down to any single roadmap project.
- **Author Filter:** Filter by \`Lamar\`, \`Admin\`, or any future contributor.
- **Scope Filter:** Toggle between \`All Scopes\`, \`Project-Level Notes\`, and \`Task / Sub-task Notes\`.

## 4. Data Integrity Guarantee
All notes are strictly append-only in \`flowsla.notes\`. Creating a note writes \`project_id\`, \`item_id\`, \`scope\`, \`author_id\`, \`author_name\`, \`author_role\`, and \`created_at\`, and appends an audit record to \`core.activity_logs\`.
`,
  },
  'tile-myprospect': {
    badge: 'Connected · External URL',
    content: `# myProspect (Leads & Ads) — Tile & Integration README

**Launch Mode:** \`external_url\`  
**Default Target URL:** \`https://myprospect.getsassyfamily.com\` (configurable in \`Tile Manager\`)  
**Handoff Component:** \`ExternalPortalFrame\` in \`src/components/StagedModuleView.tsx\`

## 1. Architectural Role
\`myProspect\` remains a standalone public application for ad source UTM attribution and lead lifecycle pipeline tracking. Rather than duplicating its codebase inside the Hub, it connects as a first-class launcher tile.

## 2. Inherited Role Query Handoff
When launched from \`#hub\`, the Hub automatically appends the active session role as a query parameter:
- Admin launch: \`https://myprospect.getsassyfamily.com?hub_role=admin\`
- Lamar launch: \`https://myprospect.getsassyfamily.com?hub_role=collaborator\`

## 3. Configuration & Maintenance
- Update the destination URL anytime via \`Portal Admin -> Tile Manager -> myProspect -> Edit\`.
- Upload a custom cover image or keep the clean megaphone icon card fallback.
- Related roadmap requirements live under the **myProspect (Lead & Ad Management)** project in \`#flowsla\`.
`,
  },
  'tile-myportal': {
    badge: 'Connected · External URL',
    content: `# myPortal — Tile & Integration README

**Launch Mode:** \`external_url\`  
**Default Target URL:** \`https://myportal.getsassyfamily.com\` (configurable in \`Tile Manager\`)  
**Handoff Component:** \`ExternalPortalFrame\` in \`src/components/StagedModuleView.tsx\`

## 1. Architectural Role
\`myPortal\` serves as the standalone customer and partner portal application linked directly from the Get Sassy Family Hub launcher grid.

## 2. Safe External Launch Pattern
To respect iframe sandbox boundaries and avoid blocked popup windows, clicking the tile transitions to \`#external/tile-myportal\` with:
- Persistent \`<- Back to Hub\` header navigation.
- Role-aware handoff URL (\`?hub_role=admin\` or \`?hub_role=collaborator\`).
- Standard \`<a target="_blank" rel="noopener noreferrer">\` external launch control.

## 3. Configuration
Edit the target URL, subtitle, icon, visibility, or custom cover artwork directly in \`Portal Admin -> Tile Manager\`.
`,
  },
  '#fulfillment': {
    badge: 'Staged · Build 2 Module',
    content: `# Fulfillment Follow-Up (#fulfillment) — Technical README

**Route:** \`#fulfillment\`  
**Current State:** Staged Internal Module (Build 1 shell wired; Build 2 automation backend planned)

## 1. Operational Objective
Prevent missed carrier pickups and resolve shipping exceptions proactively ahead of the **3:00 PM Daily Carrier Pickup** cutoff.

## 2. Planned Functional Scope (Build 2)
- **Invalid Shipping Address Queue:** Automatically flag orders missing unit/apartment numbers or failing USPS/UPS validation by 1:00 PM.
- **Multi-Channel Preset Follow-Ups:** One-click email, SMS (via Twilio A2P), and automated voice call triggers requesting customer confirmation.
- **Returned Package Escalations:** Enforce 24-hour relative turnaround SLAs on returned-to-sender parcels with replacement/reship workflows.

## 3. Build 1 Integration Points
- Tracked live under **Fulfillment & Customer Follow-Up Automation** in \`#flowsla\`.
- Daily 15:00 cutoff reminder runs continuously in the top Culture & Support Ticker.
`,
  },
  '#warehouse': {
    badge: 'Staged · Build 2 Module',
    content: `# Warehouse Inventory (#warehouse) — Technical README

**Route:** \`#warehouse\`  
**Current State:** Staged Internal Module (3-Location Mapping & Stock Control)

## 1. Operational Objective
Provide visual inventory accuracy across all **3 Get Sassy Family warehouse locations** using a uniform hierarchical barcode taxonomy.

## 2. Location Taxonomy Standard
Every physical storage unit maps cleanly to PostgreSQL \`ltree\` paths:
\`\`\`
Location > Aisle > Shelf > Bin
Example: LOC1.A04.S02.B11
\`\`\`

## 3. Planned Functional Scope (Build 2)
- **Interactive 2D Warehouse Floor Maps:** Clickable aisle/bin layout per location displaying live stock counts and low-stock highlights.
- **Shared Inventory Schema:** Single source of truth consumed by both warehouse packers and the Custom E-Commerce Storefront.
- **Automated Low-Stock Reorder Digests:** Weekly threshold evaluation alerting purchasing before SKU stockouts.
`,
  },
  '#product-search': {
    badge: 'Staged · Build 2 Module',
    content: `# Product & Barcode Search (#product-search) — Technical README

**Route:** \`#product-search\`  
**Current State:** Staged Internal Module (Fast SKU & Bin Lookup)

## 1. Operational Objective
Enable packers, support staff, and new hires to find any product's exact physical bin across all 3 locations in seconds on desktop terminals or handheld mobile scanners.

## 2. Planned Functional Scope (Build 2)
- **Multi-SKU Keyword & Tag Search:** Supports compound queries and hashtag tags (e.g., \`#extension\`) returning matching SKUs grouped by location.
- **Barcode Scanner Input:** Keyboard-wedge and camera barcode input resolving straight to \`Location > Aisle > Shelf > Bin\`.
- **Instant Stock Adjustment Hooks:** Role-gated bin transfer and cycle count logging into \`core.activity_logs\`.
`,
  },
  '#training-faq': {
    badge: 'Staged · Build 2 Module',
    content: `# Training, Help & FAQ CRM (#training-faq) — Technical README

**Route:** \`#training-faq\`  
**Current State:** Staged Internal Module (Support SOPs & Canned Responses)

## 1. Operational Objective
Centralize Get Sassy Family customer service standards, onboarding playbooks, and pre-/post-purchase response templates so every team member delivers consistent, warm support.

## 2. Planned Functional Scope (Build 2)
- **Searchable SOP Library:** Indexed operational guides covering shipping cutoffs, returns, hair extension care, and order edits.
- **One-Click Canned Responses:** Categorized copyable macros for email, SMS, and chat inquiries.
- **Team Onboarding Checklists:** Track new hire completion of core service modules directly against \`core.users\`.
`,
  },
};

const CORE_FUNCTION_READMES: ReadmeDocumentRecord[] = [
  {
    id: 'readme-fn-admin',
    category: 'function',
    title: 'Portal Admin Console & Access Gate',
    subtitle: 'Branding, Tile Manager, PIN Management, Culture Ticker & READMEs',
    target_ref: '#admin',
    badge: 'Core Function',
    content: `# Portal Admin Console & Access Gate — Technical README

**Route:** \`#admin\`  
**Component:** \`src/components/AdminConsole.tsx\` & \`AdminPinModal\` in \`src/components/HubDashboard.tsx\`

## 1. Out-of-Sight Footer Entry
Portal Admin is intentionally hidden from the primary top navigation bar and tucked into the bottom-right footer of \`#hub\` so daily collaborator workflows remain calm and focused.

## 2. Security & Role Elevation
- **Admin Session:** Navigates directly to \`#admin\`.
- **Collaborator Session (Lamar):** Triggers \`AdminPinModal\` requiring valid Admin PIN verification before elevating the active \`sessionStorage\` role to \`admin\`.

## 3. Configuration Tabs
1. **Branding Settings:** Live-updates \`core.organizations\` (Company Name, Logo URL or uploaded Data URL, Primary & Accent hex colors).
2. **Tile Manager:** Add, edit, reorder, hide/show, or delete launcher tiles; upload custom tile cover images or reset to the default icon card.
3. **PIN Management:** Update alphanumeric PIN passcodes (minimum 4 characters, hashed via \`hashPin()\`).
4. **Culture Ticker:** Manage active/paused marquee tips across \`sla_reminder\`, \`support_tip\`, and \`culture\` categories.
5. **READMEs:** Centralized technical documentation viewer/editor housing the 20-section Hub Master README, SVG diagrams, screenshots, PDF export, and individual tile/function READMEs.
`,
  },
  {
    id: 'readme-fn-audit-digest',
    category: 'function',
    title: 'Activity Log, SMS Helper & Weekly Digest',
    subtitle: 'Immutable audit trail, one-tap SMS snippets, and Monday 7:00 AM digest',
    target_ref: 'Header Drawers & Modals',
    badge: 'Core Function',
    content: `# Activity Log, SMS Helper & Weekly Digest — Technical README

**Components:** \`ActivityLogDrawer.tsx\`, \`SmsHelperModal.tsx\`, \`WeeklyDigestModal.tsx\`  
**Pure Formatter:** \`src/lib/digestFormatter.ts\`

## 1. Immutable Activity Log
Every write operation in \`dataService.ts\` appends a record to \`core.activity_logs\` with:
- \`id\` (monotonic numeric identity), \`org_id\`, \`module\` (\`core\` or \`flowsla\`)
- \`entity_type\`, \`entity_id\`, \`actor_id\`, \`actor_name\`, \`action\`, \`summary\`, \`created_at\`
Records are strictly append-only (no edit or delete controls exist in the UI).

## 2. One-Tap SMS Update Helper
Generates a compact text snippet containing the active user's top roadmap priorities and latest notes (or item-specific notes when launched from a Note Drawer), offering both:
- One-click clipboard copy (\`navigator.clipboard.writeText\`).
- Mobile \`sms:\` deep link pre-populated with Admin's phone number and URL-encoded message body.

## 3. Weekly Digest Preview Modal
Aggregates the trailing 7 days into three structured sections:
1. **Upcoming & At-Risk / Breached SLAs** (sorted Breached first, then At Risk).
2. **Recent Brain-Dump Notes** grouped with \`Project -> Item\` context and author.
3. **Completed Milestones** finished within the past 7 days.
Includes one-click plain-text export structured for the Monday 7:00 AM scheduled email worker in Build 2.
`,
  },
];

function buildDynamicTileReadme(tile: PortalTileRecord): string {
  const modeLabel = tile.route_type === 'external_url' ? 'External URL' : 'Internal Tab';
  return `# ${tile.title} — Module Technical README

**Tile ID:** \`${tile.id}\`  
**Launch Mode:** ${modeLabel} (\`${tile.route_type}\`)  
**Target Path / URL:** \`${tile.target_path}\`  
**Status Label:** ${tile.badge_text || 'Active'}  
**Fallback Icon:** \`${tile.icon_name}\`

## 1. Overview
${tile.subtitle || 'Custom launcher module configured in Get Sassy Family Portal Admin.'}

## 2. Routing & Session Behavior
${
  tile.route_type === 'external_url'
    ? `Clicking this tile opens \`ExternalPortalFrame\` with \`?hub_role=<role>\` appended to \`${tile.target_path}\` and a persistent \`<- Back to Hub\` header bar.`
    : `Clicking this tile routes internally via hash navigation to \`${tile.target_path}\`, inheriting the active \`sessionStorage\` PIN session automatically.`
}

## 3. Administration
- Manage title, subtitle, target URL/route, visibility, sort order, and optional cover image in **Portal Admin -> Tile Manager**.
- Edit this README directly inside **Portal Admin -> READMEs** to document module-specific runbooks, API contracts, or SOPs.
`;
}

/**
 * Builds the complete ordered list of README documents:
 * 1. Master 20-Section Authoritative Technical README for the Hub itself
 * 2. One dedicated README per configured Portal Tile (default + any custom tiles)
 * 3. Core Portal Function READMEs (Admin Console, Audit Log / SMS / Digest)
 */
export function buildReadmeLibrary(
  org: OrganizationRecord,
  tiles: PortalTileRecord[],
  overrides: Record<string, { content: string; updated_at: string }> = {}
): ReadmeDocumentRecord[] {
  const docs: ReadmeDocumentRecord[] = [];

  const masterOverride = overrides[MASTER_HUB_README_ID];
  docs.push({
    id: MASTER_HUB_README_ID,
    category: 'hub_master',
    title: `${org.name} Hub — Master Technical README`,
    subtitle: '20-section authoritative architecture, data dictionary, diagrams & AI handoff',
    target_ref: 'Sections 1–20 · PDF Ready',
    badge: '20-Page Master',
    content: masterOverride ? masterOverride.content : buildMasterHubReadme(org),
    is_customized: Boolean(masterOverride),
    updated_at: masterOverride?.updated_at ?? org.updated_at,
  });

  const sortedTiles = [...tiles].sort((a, b) => a.sort_order - b.sort_order);
  for (const tile of sortedTiles) {
    const docId = `readme-tile-${tile.id}`;
    const template =
      TILE_README_TEMPLATES[tile.target_path] ?? TILE_README_TEMPLATES[tile.id];
    const override = overrides[docId];
    docs.push({
      id: docId,
      category: 'tile',
      title: tile.title,
      subtitle: tile.subtitle || tile.target_path,
      target_ref: tile.target_path,
      badge: template?.badge ?? (tile.badge_text || 'Tile Module'),
      content: override
        ? override.content
        : template
        ? template.content
        : buildDynamicTileReadme(tile),
      is_customized: Boolean(override),
      updated_at: override?.updated_at ?? tile.updated_at,
    });
  }

  for (const fnDoc of CORE_FUNCTION_READMES) {
    const override = overrides[fnDoc.id];
    docs.push({
      ...fnDoc,
      content: override ? override.content : fnDoc.content,
      is_customized: Boolean(override),
      updated_at: override?.updated_at ?? org.updated_at,
    });
  }

  return docs;
}

/**
 * Extracts Level-2 headings (## ...) for quick in-document Table of Contents navigation.
 */
export function extractReadmeHeadings(markdown: string): Array<{ id: string; text: string }> {
  const lines = markdown.split('\n');
  const headings: Array<{ id: string; text: string }> = [];
  let inFence = false;
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^##\s+(.+)$/.exec(line.trim());
    if (match) {
      const text = match[1].trim();
      const slug = text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      headings.push({ id: `sec-${slug}`, text });
    }
  }
  return headings;
}
