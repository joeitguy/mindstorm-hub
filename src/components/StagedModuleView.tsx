import { ArrowRight, ExternalLink, Layers } from 'lucide-react';
import type { AuthSession, PortalTileRecord } from '../types/schema';
import { TileIcon } from './TileIcon';

interface StagedModuleViewProps {
  route: string;
  accentHex: string;
  onNavigate: (hashRoute: string) => void;
}

const STAGED_METADATA: Record<
  string,
  {
    title: string;
    subtitle: string;
    icon: string;
    scopePoints: string[];
    linkedProjectKeyword: string;
  }
> = {
  '#fulfillment': {
    title: 'Fulfillment Follow-Up',
    subtitle: 'Invalid shipping address alerts and returned package follow-up automation.',
    icon: 'truck',
    scopePoints: [
      'Preset email, SMS, and automated voice call follow-ups for invalid addresses before 3:00 PM carrier pickup.',
      '24-hour relative turnaround tracking on returned packages and address exception resolutions.',
      'Shared directly with the core PostgreSQL fulfillment & FlowSLA roadmap tables.',
    ],
    linkedProjectKeyword: 'Fulfillment',
  },
  '#warehouse': {
    title: 'Warehouse Inventory',
    subtitle: '3-location floor mapping, barcode bin hierarchy, and low-stock reorder digests.',
    icon: 'warehouse',
    scopePoints: [
      'Uniform Location > Aisle > Shelf > Bin barcode taxonomy across all 3 warehouse locations.',
      'Interactive 2D warehouse floor maps showing live bin occupancy and replenishment status.',
      'Automated Monday low-stock reorder emails synced to shared inventory schemas.',
    ],
    linkedProjectKeyword: 'Warehouse',
  },
  '#product-search': {
    title: 'Product & Barcode Search',
    subtitle: 'Instant multi-SKU keyword lookup (e.g., #extension) and barcode bin locator.',
    icon: 'scan-barcode',
    scopePoints: [
      'Fast multi-SKU keyword and tag search across all 3 warehouse locations.',
      'Barcode scan input resolving directly to exact Location > Aisle > Shelf > Bin coordinates.',
      'Designed for warehouse packers on desktop terminals and mobile scanners.',
    ],
    linkedProjectKeyword: 'Warehouse',
  },
  '#training-faq': {
    title: 'Training, Help & FAQ CRM',
    subtitle: 'Searchable pre- and post-purchase customer support SOPs and canned responses.',
    icon: 'book-open-check',
    scopePoints: [
      'Instant searchable SOP library for onboarding new customer support team members.',
      'One-click canned response snippets aligned with Get Sassy Family service standards.',
      'Connected to the Training & FAQ CRM roadmap project in FlowSLA.',
    ],
    linkedProjectKeyword: 'Training',
  },
};

export function StagedModuleView({ route, accentHex, onNavigate }: StagedModuleViewProps) {
  const meta = STAGED_METADATA[route] ?? {
    title: 'Staged Operations Module',
    subtitle: 'Planned internal workspace module sharing the unified Get Sassy Family data schema.',
    icon: 'layers',
    scopePoints: [
      'Protected behind the single front-door PIN security gate.',
      'Wired to the Build 1 roadmap in FlowSLA for live requirements capture.',
    ],
    linkedProjectKeyword: '',
  };

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white border border-slate-200 rounded-2xl p-8">
        <div className="flex items-start gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-slate-100 text-slate-900"
            style={{ color: accentHex }}
          >
            <TileIcon name={meta.icon} className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">
              Staged Internal Module <span aria-hidden="true">·</span> Planned Build 2
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 mt-1 text-balance">
              {meta.title}
            </h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">{meta.subtitle}</p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">
            Locked Roadmap Scope
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-600">
            {meta.scopePoints.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <Layers className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('#flowsla')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <span>Open Roadmap in FlowSLA</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('#notes-rollup')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
          >
            <span>Add Requirements Note</span>
          </button>
        </div>
      </div>
    </main>
  );
}

interface ExternalPortalFrameProps {
  tile: PortalTileRecord;
  session: AuthSession;
  onBackToHub: () => void;
}

export function ExternalPortalFrame({
  tile,
  session,
  onBackToHub,
}: ExternalPortalFrameProps) {
  const handoffUrl = (() => {
    try {
      const url = new URL(tile.target_path);
      url.searchParams.set('hub_role', session.role);
      return url.toString();
    } catch {
      const joiner = tile.target_path.includes('?') ? '&' : '?';
      return `${tile.target_path}${joiner}hub_role=${encodeURIComponent(session.role)}`;
    }
  })();

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50/70">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">
              Connected External Application <span aria-hidden="true">·</span> Inherited handoff:{' '}
              <span className="font-mono-tabular text-slate-700">?hub_role={session.role}</span>
            </p>
            <h1 className="font-display text-lg font-bold text-slate-900 mt-0.5 truncate">
              {tile.title}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={handoffUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Launch Standalone URL</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onBackToHub}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Return to Hub
            </button>
          </div>
        </div>

        <div className="p-8 sm:p-12 text-center bg-white">
          <div className="max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center mx-auto mb-4">
              <TileIcon name={tile.icon_name} className="w-6 h-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Ready to open {tile.title}
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {tile.subtitle || 'External standalone application connected to the Get Sassy Family Hub.'}
            </p>
            <div className="mt-5 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono-tabular text-slate-700 break-all">
              {handoffUrl}
            </div>
            <p className="text-xs text-slate-500 mt-4">
              Destination URLs can be updated anytime in Portal Admin &rarr; Tile Manager.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
