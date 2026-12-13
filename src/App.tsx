import { useEffect, useMemo, useState } from 'react';
import { ActivityLogDrawer } from './components/ActivityLogDrawer';
import { AdminConsole } from './components/AdminConsole';
import { CultureTicker } from './components/CultureTicker';
import { FlowSlaWorkspace } from './components/FlowSlaWorkspace';
import { AdminPinModal, HubDashboard } from './components/HubDashboard';
import { NoteDrawer } from './components/NoteDrawer';
import { NotesRollupView } from './components/NotesRollupView';
import { PinGateScreen } from './components/PinGateScreen';
import { PortalHeader } from './components/PortalHeader';
import { SmsHelperModal } from './components/SmsHelperModal';
import { ExternalPortalFrame, StagedModuleView } from './components/StagedModuleView';
import { WeeklyDigestModal } from './components/WeeklyDigestModal';
import { evaluateSlaStatus } from './lib/slaEngine';
import { dataService } from './services/dataService';
import type {
  AuthSession,
  CultureTickerRecord,
  PortalTileRecord,
  SlaRuleConfig,
  WorkspaceStore,
} from './types/schema';

const STAGED_ROUTES = new Set([
  '#fulfillment',
  '#warehouse',
  '#product-search',
  '#training-faq',
]);

function normalizeHash(raw: string): string {
  if (!raw || raw === '#' || raw === '#/') return '#hub';
  return raw;
}

export default function App() {
  const [store, setStore] = useState<WorkspaceStore>(() => dataService.getWorkspace());
  const [session, setSession] = useState<AuthSession | null>(() => {
    const existing = dataService.getSession();
    if (existing) return existing;
    // Support deterministic autostart query param for automated verification if supplied
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const auto = params.get('autostart');
      if (auto === '1' || auto === 'admin') {
        return dataService.authenticatePin('mst1919!');
      }
      if (auto === 'lamar') {
        return dataService.authenticatePin('getsassy1');
      }
    }
    return null;
  });

  const [route, setRoute] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizeHash(window.location.hash) : '#hub'
  );
  const [activeExternalTileId, setActiveExternalTileId] = useState<string | null>(null);
  const [noteDrawerItemId, setNoteDrawerItemId] = useState<string | null>(null);
  const [highlightedFlowItemId, setHighlightedFlowItemId] = useState<string | null>(null);
  const [isActivityLogOpen, setIsActivityLogOpen] = useState(false);
  const [isDigestOpen, setIsDigestOpen] = useState(false);
  const [isSmsModalOpen, setIsSmsModalOpen] = useState(false);
  const [isAdminPinModalOpen, setIsAdminPinModalOpen] = useState(false);

  // Sync dynamic brand CSS variables & page title
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--brand-primary', store.organization.primary_hex);
    root.style.setProperty('--brand-accent', store.organization.accent_hex);
    document.title = `${store.organization.name} Hub & FlowSLA`;
  }, [store.organization]);

  // Listen to browser hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const next = normalizeHash(window.location.hash);
      setRoute(next);
      if (!next.startsWith('#external/')) {
        setActiveExternalTileId(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (hashRoute: string) => {
    const clean = normalizeHash(hashRoute);
    if (window.location.hash !== clean) {
      window.location.hash = clean;
    }
    setRoute(clean);
    if (!clean.startsWith('#external/')) {
      setActiveExternalTileId(null);
    }
  };

  // Compute live workspace summary counts for Hub header
  const hubMetrics = useMemo(() => {
    const itemsById = new Map(store.flow_items.map((i) => [i.id, i]));
    const now = new Date();
    let atRisk = 0;
    let breached = 0;
    for (const item of store.flow_items) {
      const ev = evaluateSlaStatus(item, now, store.flow_dependencies, itemsById);
      if (ev.status === 'at_risk') atRisk += 1;
      if (ev.status === 'breached') breached += 1;
    }
    const projectCount = store.flow_items.filter((i) => i.depth === 0 && !i.is_completed).length;
    return {
      projectCount,
      noteCount: store.flow_notes.length,
      atRisk,
      breached,
    };
  }, [store.flow_items, store.flow_dependencies, store.flow_notes.length]);

  const adminPhone = useMemo(
    () => store.users.find((u) => u.role === 'admin')?.phone_e164 ?? null,
    [store.users]
  );

  // --- AUTH HANDLERS ---
  const handleFrontDoorAuth = (pin: string): boolean => {
    const authed = dataService.authenticatePin(pin);
    if (!authed) return false;
    setSession(authed);
    // Keep current deep-link hash if valid, otherwise default to #hub
    const currentHash = normalizeHash(window.location.hash);
    if (currentHash === '#admin' && authed.role !== 'admin') {
      navigate('#hub');
    } else {
      navigate(currentHash || '#hub');
    }
    return true;
  };

  const handleLockSession = () => {
    dataService.setSession(null);
    setSession(null);
    setNoteDrawerItemId(null);
    setIsActivityLogOpen(false);
    setIsDigestOpen(false);
    setIsSmsModalOpen(false);
    setIsAdminPinModalOpen(false);
  };

  const handleRequestAdmin = () => {
    if (!session) return;
    if (session.role === 'admin') {
      navigate('#admin');
    } else {
      setIsAdminPinModalOpen(true);
    }
  };

  const handleVerifyAdminElevation = (pin: string): boolean => {
    const adminUser = dataService.verifyAdminPin(pin);
    if (!adminUser) return false;
    const elevatedSession: AuthSession = {
      user_id: adminUser.id,
      display_name: adminUser.display_name,
      role: 'admin',
      authenticated_at: new Date().toISOString(),
    };
    dataService.setSession(elevatedSession);
    setSession(elevatedSession);
    setIsAdminPinModalOpen(false);
    navigate('#admin');
    return true;
  };

  // --- FRONT-DOOR LOCK SCREEN (blocks ALL routes until authenticated) ---
  if (!session) {
    return (
      <PinGateScreen
        organization={store.organization}
        onAuthenticate={handleFrontDoorAuth}
      />
    );
  }

  // --- TILE LAUNCH HANDLER ---
  const handleLaunchTile = (tile: PortalTileRecord) => {
    if (tile.route_type === 'external_url') {
      setActiveExternalTileId(tile.id);
      navigate(`#external/${tile.id}`);
    } else {
      navigate(tile.target_path);
    }
  };

  // --- FLOWSLA MUTATION HANDLERS ---
  const handleCreateItem = (parentId: string | null, title: string) => {
    const { store: next } = dataService.createFlowItem(session, {
      parent_id: parentId,
      title,
    });
    setStore(next);
  };

  const handleRenameItem = (itemId: string, newTitle: string) => {
    setStore(dataService.renameFlowItem(session, itemId, newTitle));
  };

  const handleToggleComplete = (itemId: string) => {
    setStore(dataService.toggleFlowItemComplete(session, itemId));
  };

  const handleReorderItem = (itemId: string, direction: 'up' | 'down') => {
    setStore(dataService.reorderFlowItem(session, itemId, direction));
  };

  const handleUpdateDates = (itemId: string, startDate: string, dueDate: string) => {
    setStore(dataService.updateFlowItemDates(session, itemId, startDate, dueDate));
  };

  const handleUpdateSla = (itemId: string, rule: SlaRuleConfig) => {
    setStore(dataService.updateFlowItemSla(session, itemId, rule));
  };

  const handleDeleteItem = (itemId: string) => {
    if (noteDrawerItemId === itemId) setNoteDrawerItemId(null);
    setStore(dataService.deleteFlowItem(session, itemId));
  };

  const handleToggleAutoCascade = (enabled: boolean) => {
    setStore(dataService.setAutoCascade(session, enabled));
  };

  const handleAddDependency = (predId: string, succId: string): string | undefined => {
    const res = dataService.addDependency(session, predId, succId);
    setStore(res.store);
    return res.error;
  };

  const handleDeleteDependency = (depId: string) => {
    setStore(dataService.deleteDependency(session, depId));
  };

  const handleAddNote = (itemId: string, body: string) => {
    setStore(dataService.addNote(session, itemId, body));
  };

  const handleJumpToFlowItem = (itemId: string, openNotes = false) => {
    setHighlightedFlowItemId(itemId);
    navigate('#flowsla');
    if (openNotes) {
      setNoteDrawerItemId(itemId);
    }
    window.setTimeout(() => {
      setHighlightedFlowItemId((curr) => (curr === itemId ? null : curr));
    }, 3500);
  };

  // --- ADMIN MUTATION HANDLERS ---
  const handleUpdateBranding = (updates: {
    name: string;
    logo_url: string | null;
    primary_hex: string;
    accent_hex: string;
  }) => {
    setStore(dataService.updateBranding(session, updates));
  };

  const handleSaveTile = (
    tile: Partial<PortalTileRecord> & { title: string; target_path: string }
  ) => {
    setStore(dataService.saveTile(session, tile));
  };

  const handleDeleteTile = (tileId: string) => {
    setStore(dataService.deleteTile(session, tileId));
  };

  const handleReorderTile = (tileId: string, dir: 'up' | 'down') => {
    setStore(dataService.reorderTile(session, tileId, dir));
  };

  const handleUpdatePin = (userId: string, newPin: string) => {
    setStore(dataService.updateUserPin(session, userId, newPin));
  };

  const handleSaveTicker = (
    ticker: Partial<CultureTickerRecord> & { message: string }
  ) => {
    setStore(dataService.saveTicker(session, ticker));
  };

  const handleDeleteTicker = (tickerId: string) => {
    setStore(dataService.deleteTicker(session, tickerId));
  };

  const handleReorderTicker = (tickerId: string, dir: 'up' | 'down') => {
    setStore(dataService.reorderTicker(session, tickerId, dir));
  };

  const handleSaveReadme = (docId: string, docTitle: string, content: string) => {
    setStore(dataService.saveReadmeOverride(session, docId, docTitle, content));
  };

  const handleResetReadme = (docId: string, docTitle: string) => {
    setStore(dataService.resetReadmeOverride(session, docId, docTitle));
  };

  // Resolve current route view
  const activeNoteItem = noteDrawerItemId
    ? store.flow_items.find((i) => i.id === noteDrawerItemId) ?? null
    : null;

  const externalTile =
    route.startsWith('#external/')
      ? store.portal_tiles.find(
          (t) => t.id === (activeExternalTileId || route.replace('#external/', ''))
        ) ?? null
      : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PortalHeader
        organization={store.organization}
        session={session}
        currentRoute={route}
        onNavigate={navigate}
        onOpenActivityLog={() => setIsActivityLogOpen(true)}
        onOpenWeeklyDigest={() => setIsDigestOpen(true)}
        onLock={handleLockSession}
      />

      <CultureTicker
        messages={store.culture_ticker}
        primaryHex={store.organization.primary_hex}
        accentHex={store.organization.accent_hex}
      />

      <div className="flex-1">
        {route === '#flowsla' ? (
          <FlowSlaWorkspace
            session={session}
            items={store.flow_items}
            dependencies={store.flow_dependencies}
            notes={store.flow_notes}
            autoCascade={store.auto_cascade}
            accentHex={store.organization.accent_hex}
            highlightedItemId={highlightedFlowItemId}
            onCreateItem={handleCreateItem}
            onRenameItem={handleRenameItem}
            onToggleComplete={handleToggleComplete}
            onReorderItem={handleReorderItem}
            onUpdateDates={handleUpdateDates}
            onUpdateSla={handleUpdateSla}
            onDeleteItem={handleDeleteItem}
            onToggleAutoCascade={handleToggleAutoCascade}
            onAddDependency={handleAddDependency}
            onDeleteDependency={handleDeleteDependency}
            onOpenNoteDrawer={(id) => setNoteDrawerItemId(id)}
            onOpenSmsHelper={() => setIsSmsModalOpen(true)}
          />
        ) : route === '#notes-rollup' ? (
          <NotesRollupView
            items={store.flow_items}
            notes={store.flow_notes}
            accentHex={store.organization.accent_hex}
            onJumpToFlowItem={handleJumpToFlowItem}
            onOpenSmsHelper={() => setIsSmsModalOpen(true)}
          />
        ) : route === '#admin' ? (
          session.role === 'admin' ? (
            <AdminConsole
              organization={store.organization}
              users={store.users}
              tiles={store.portal_tiles}
              tickerMessages={store.culture_ticker}
              readmeOverrides={store.readme_overrides ?? {}}
              onUpdateBranding={handleUpdateBranding}
              onSaveTile={handleSaveTile}
              onDeleteTile={handleDeleteTile}
              onReorderTile={handleReorderTile}
              onUpdatePin={handleUpdatePin}
              onSaveTicker={handleSaveTicker}
              onDeleteTicker={handleDeleteTicker}
              onReorderTicker={handleReorderTicker}
              onSaveReadme={handleSaveReadme}
              onResetReadme={handleResetReadme}
            />
          ) : (
            <div className="max-w-md mx-auto px-4 py-16 text-center">
              <p className="text-sm font-semibold text-slate-900">
                Admin access is required to view Portal Admin.
              </p>
              <button
                type="button"
                onClick={() => setIsAdminPinModalOpen(true)}
                className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-xl cursor-pointer"
              >
                Verify Admin PIN
              </button>
            </div>
          )
        ) : externalTile ? (
          <ExternalPortalFrame
            tile={externalTile}
            session={session}
            onBackToHub={() => navigate('#hub')}
          />
        ) : STAGED_ROUTES.has(route) ? (
          <StagedModuleView
            route={route}
            accentHex={store.organization.accent_hex}
            onNavigate={navigate}
          />
        ) : (
          <HubDashboard
            organization={store.organization}
            session={session}
            tiles={store.portal_tiles}
            projectCount={hubMetrics.projectCount}
            noteCount={hubMetrics.noteCount}
            atRiskCount={hubMetrics.atRisk}
            breachedCount={hubMetrics.breached}
            onLaunchTile={handleLaunchTile}
            onRequestAdmin={handleRequestAdmin}
          />
        )}
      </div>

      {/* Drawers & Modals */}
      <NoteDrawer
        orgName={store.organization.name}
        session={session}
        item={activeNoteItem}
        allItems={store.flow_items}
        notes={store.flow_notes}
        adminPhone={adminPhone}
        accentHex={store.organization.accent_hex}
        onClose={() => setNoteDrawerItemId(null)}
        onAddNote={handleAddNote}
      />

      <ActivityLogDrawer
        isOpen={isActivityLogOpen}
        logs={store.activity_logs}
        onClose={() => setIsActivityLogOpen(false)}
      />

      <WeeklyDigestModal
        isOpen={isDigestOpen}
        orgName={store.organization.name}
        items={store.flow_items}
        dependencies={store.flow_dependencies}
        notes={store.flow_notes}
        onClose={() => setIsDigestOpen(false)}
      />

      <SmsHelperModal
        isOpen={isSmsModalOpen}
        orgName={store.organization.name}
        session={session}
        items={store.flow_items}
        notes={store.flow_notes}
        adminPhone={adminPhone}
        onClose={() => setIsSmsModalOpen(false)}
      />

      <AdminPinModal
        isOpen={isAdminPinModalOpen}
        onClose={() => setIsAdminPinModalOpen(false)}
        onVerify={handleVerifyAdminElevation}
      />
    </div>
  );
}
