import { ArrowLeft, CalendarClock, History, LogOut, NotebookPen } from 'lucide-react';
import { useState } from 'react';
import type { AuthSession, OrganizationRecord } from '../types/schema';

interface PortalHeaderProps {
  organization: OrganizationRecord;
  session: AuthSession;
  currentRoute: string;
  onNavigate: (hashRoute: string) => void;
  onOpenActivityLog: () => void;
  onOpenWeeklyDigest: () => void;
  onLock: () => void;
}

export function PortalHeader({
  organization,
  session,
  currentRoute,
  onNavigate,
  onOpenActivityLog,
  onOpenWeeklyDigest,
  onLock,
}: PortalHeaderProps) {
  const [logoError, setLogoError] = useState(false);
  const isHub = currentRoute === '#hub' || currentRoute === '';
  const initials = organization.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand mark + contextual Back to Hub */}
        <div className="flex items-center gap-3 min-w-0">
          {!isHub && (
            <button
              type="button"
              onClick={() => onNavigate('#hub')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Hub</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('#hub')}
            className="flex items-center gap-2.5 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-slate-900 rounded-lg cursor-pointer"
          >
            {organization.logo_url && !logoError ? (
              <img
                src={organization.logo_url}
                alt={`${organization.name} logo`}
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-8 w-auto max-w-[120px] object-contain shrink-0"
              />
            ) : (
              <span
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-display font-bold text-xs tracking-tight shrink-0"
                style={{ backgroundColor: organization.primary_hex }}
                aria-hidden="true"
              >
                {initials || 'GS'}
              </span>
            )}
            <span className="font-display text-base font-bold tracking-tight text-slate-900 truncate whitespace-nowrap">
              {organization.name}
            </span>
          </button>
        </div>

        {/* Zone 2: Clean single-line utility links */}
        <nav
          aria-label="Primary workspace navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#flowsla"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#flowsla');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
              currentRoute === '#flowsla' ? 'text-slate-900 font-semibold underline underline-offset-8 decoration-2' : ''
            }`}
            style={
              currentRoute === '#flowsla'
                ? { textDecorationColor: organization.accent_hex }
                : undefined
            }
          >
            FlowSLA
          </a>
          <a
            href="#notes-rollup"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#notes-rollup');
            }}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
              currentRoute === '#notes-rollup'
                ? 'text-slate-900 font-semibold underline underline-offset-8 decoration-2'
                : ''
            }`}
            style={
              currentRoute === '#notes-rollup'
                ? { textDecorationColor: organization.accent_hex }
                : undefined
            }
          >
            <NotebookPen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All Notes &amp; Requirements</span>
          </a>
          <button
            type="button"
            onClick={onOpenWeeklyDigest}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Weekly Digest</span>
          </button>
          <button
            type="button"
            onClick={onOpenActivityLog}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <History className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Activity Log</span>
          </button>
        </nav>

        {/* Zone 3: Active role label & Lock / Switch User */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-600 whitespace-nowrap shrink-0">
            <span className="font-semibold text-slate-900">{session.display_name}</span>
            {session.display_name.toLowerCase() !== session.role && (
              <>
                <span aria-hidden="true">·</span>
                <span>{session.role === 'admin' ? 'Admin' : 'Collaborator'}</span>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-0.5">
            <button
              type="button"
              onClick={() => onNavigate('#notes-rollup')}
              aria-label="Open All Notes and Requirements"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              <NotebookPen className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenWeeklyDigest}
              aria-label="Preview Weekly Digest"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              <CalendarClock className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenActivityLog}
              aria-label="Open Activity Log"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              <History className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onLock}
            aria-label="Lock / Switch User"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white rounded-lg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            style={{ backgroundColor: organization.primary_hex }}
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="sm:hidden">Lock</span>
            <span className="hidden sm:inline">Lock / Switch User</span>
          </button>
        </div>
      </div>
    </header>
  );
}
