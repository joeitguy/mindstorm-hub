import { ArrowUpRight, ChevronRight, Lock, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  AuthSession,
  OrganizationRecord,
  PortalTileRecord,
} from '../types/schema';
import { TileIcon } from './TileIcon';

interface HubDashboardProps {
  organization: OrganizationRecord;
  session: AuthSession;
  tiles: PortalTileRecord[];
  projectCount: number;
  noteCount: number;
  atRiskCount: number;
  breachedCount: number;
  onLaunchTile: (tile: PortalTileRecord) => void;
  onRequestAdmin: () => void;
}

function LauncherTileCard({
  tile,
  accentHex,
  onLaunch,
}: {
  tile: PortalTileRecord;
  accentHex: string;
  onLaunch: (tile: PortalTileRecord) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const hasImage = Boolean(tile.cover_image_url && !imgFailed);
  const isExternal = tile.route_type === 'external_url';
  const isStaged = tile.badge_text?.toLowerCase() === 'staged';

  return (
    <button
      type="button"
      onClick={() => onLaunch(tile)}
      className="group relative text-left rounded-2xl border border-slate-200 bg-white overflow-hidden transition-all duration-150 hover:border-slate-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 min-h-[196px] flex flex-col justify-between cursor-pointer"
    >
      {hasImage ? (
        <>
          <img
            src={tile.cover_image_url!}
            alt={`${tile.title} cover`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-slate-950/15"
            aria-hidden="true"
          />
          <div className="relative z-10 p-5 flex flex-col justify-between h-full text-white">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-200">
                {tile.badge_text || (isExternal ? 'Connected' : 'Active')}
                <span className="mx-1.5 opacity-60" aria-hidden="true">
                  ·
                </span>
                {isExternal ? 'External URL' : 'Internal'}
              </span>
              {isExternal ? (
                <ArrowUpRight className="w-4 h-4 text-white/80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              ) : (
                <ChevronRight className="w-4 h-4 text-white/80 group-hover:translate-x-0.5 transition-transform" />
              )}
            </div>

            <div className="mt-10">
              <h2 className="font-display text-base font-bold leading-snug text-white">
                {tile.title}
              </h2>
              {tile.subtitle && (
                <p className="text-xs text-slate-200 mt-1.5 line-clamp-2 leading-relaxed">
                  {tile.subtitle}
                </p>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="p-5 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
                style={{
                  backgroundColor: isStaged ? '#f1f5f9' : `${accentHex}14`,
                  color: isStaged ? '#475569' : accentHex,
                }}
              >
                <TileIcon name={tile.icon_name} className="w-5 h-5" />
              </div>

              {isExternal ? (
                <ArrowUpRight
                  className="w-4 h-4 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                  aria-hidden="true"
                />
              ) : (
                <ChevronRight
                  className="w-4 h-4 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all"
                  aria-hidden="true"
                />
              )}
            </div>

            <h2 className="font-display text-base font-bold text-slate-900 leading-snug group-hover:text-slate-950">
              {tile.title}
            </h2>
            {tile.subtitle && (
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed line-clamp-2">
                {tile.subtitle}
              </p>
            )}
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span
              className={`font-medium ${
                isStaged
                  ? 'text-slate-400'
                  : isExternal
                  ? 'text-slate-700'
                  : 'text-emerald-700'
              }`}
            >
              {tile.badge_text || (isExternal ? 'Connected' : 'Active')}
            </span>
            <span className="text-slate-400 font-mono-tabular">
              {isExternal ? 'External' : tile.target_path}
            </span>
          </div>
        </div>
      )}
    </button>
  );
}

export function HubDashboard({
  organization,
  session,
  tiles,
  projectCount,
  noteCount,
  atRiskCount,
  breachedCount,
  onLaunchTile,
  onRequestAdmin,
}: HubDashboardProps) {
  const activeTiles = tiles
    .filter((t) => t.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);

  return (
    <div className="min-h-[calc(100vh-5.75rem)] flex flex-col">
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Clean greeting & live workspace snapshot */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {session.role === 'admin' ? 'Admin Workspace' : 'Team Operations Hub'}
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              Signed in as {session.display_name}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1 text-balance">
              {organization.name} Launcher
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 tabular-nums">
            <span>
              <strong className="font-semibold text-slate-900">{projectCount}</strong> Active Projects
            </span>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <span>
              <strong className="font-semibold text-slate-900">{noteCount}</strong> Notes Captured
            </span>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <span className={atRiskCount > 0 ? 'text-amber-700 font-medium' : ''}>
              <strong className="font-semibold">{atRiskCount}</strong> At Risk
            </span>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <span className={breachedCount > 0 ? 'text-rose-700 font-medium' : ''}>
              <strong className="font-semibold">{breachedCount}</strong> Breached SLAs
            </span>
          </div>
        </section>

        {/* Responsive Box-Tile Launcher Grid */}
        {activeTiles.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <p className="text-sm font-medium text-slate-900">No active launcher tiles configured.</p>
            <p className="text-xs text-slate-500 mt-1">
              Open Portal Admin from the bottom-right footer to enable or add modules.
            </p>
          </div>
        ) : (
          <section
            aria-label="Application launcher tiles"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {activeTiles.map((tile) => (
              <LauncherTileCard
                key={tile.id}
                tile={tile}
                accentHex={organization.accent_hex}
                onLaunch={onLaunchTile}
              />
            ))}
          </section>
        )}
      </main>

      {/* Subtle footer with out-of-sight Portal Admin entry in bottom-right */}
      <footer className="border-t border-slate-200/80 bg-white/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-12 flex items-center justify-between text-xs text-slate-400">
          <span>{organization.name} Internal Hub</span>
          <button
            type="button"
            onClick={onRequestAdmin}
            className={`transition-colors focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1.5 py-1 cursor-pointer ${
              session.role === 'admin'
                ? 'text-slate-600 hover:text-slate-950 font-medium'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            Portal Admin
          </button>
        </div>
      </footer>
    </div>
  );
}

interface AdminPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (pin: string) => boolean;
}

export function AdminPinModal({ isOpen, onClose, onVerify }: AdminPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError('Enter the Admin PIN passcode to continue.');
      return;
    }
    const ok = onVerify(pin.trim());
    if (!ok) {
      setError('Invalid Admin PIN passcode.');
      setPin('');
    } else {
      setPin('');
      setError(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-pin-modal-title"
    >
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2
              id="admin-pin-modal-title"
              className="font-display text-base font-bold text-slate-900"
            >
              Admin Verification Required
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter the Admin PIN passcode to open Portal Admin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin verification modal"
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          <div>
            <label htmlFor="admin-elevate-pin" className="sr-only">
              Admin PIN Passcode
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="admin-elevate-pin"
                type="password"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError(null);
                }}
                autoFocus
                placeholder="Admin PIN passcode"
                className="w-full pl-9 pr-3 py-2.5 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
              />
            </div>
            {error && (
              <p role="alert" className="text-xs text-rose-600 font-medium mt-1.5">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Verify &amp; Open Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
