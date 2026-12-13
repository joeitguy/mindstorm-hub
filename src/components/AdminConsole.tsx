import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  ImageOff,
  KeyRound,
  LayoutGrid,
  Megaphone,
  Palette,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import type {
  CultureTickerRecord,
  OrganizationRecord,
  PortalTileRecord,
  TickerCategory,
  TileRouteType,
  UserRecord,
} from '../types/schema';
import { ReadmeViewer } from './ReadmeViewer';
import { TILE_ICON_OPTIONS, TileIcon } from './TileIcon';

type AdminTab = 'branding' | 'tiles' | 'pins' | 'ticker' | 'readmes';

interface AdminConsoleProps {
  organization: OrganizationRecord;
  users: UserRecord[];
  tiles: PortalTileRecord[];
  tickerMessages: CultureTickerRecord[];
  readmeOverrides: Record<string, { content: string; updated_at: string }>;
  onUpdateBranding: (updates: {
    name: string;
    logo_url: string | null;
    primary_hex: string;
    accent_hex: string;
  }) => void;
  onSaveTile: (tile: Partial<PortalTileRecord> & { title: string; target_path: string }) => void;
  onDeleteTile: (tileId: string) => void;
  onReorderTile: (tileId: string, dir: 'up' | 'down') => void;
  onUpdatePin: (userId: string, newPin: string) => void;
  onSaveTicker: (ticker: Partial<CultureTickerRecord> & { message: string }) => void;
  onDeleteTicker: (tickerId: string) => void;
  onReorderTicker: (tickerId: string, dir: 'up' | 'down') => void;
  onSaveReadme: (docId: string, docTitle: string, content: string) => void;
  onResetReadme: (docId: string, docTitle: string) => void;
}

export function AdminConsole({
  organization,
  users,
  tiles,
  tickerMessages,
  readmeOverrides,
  onUpdateBranding,
  onSaveTile,
  onDeleteTile,
  onReorderTile,
  onUpdatePin,
  onSaveTicker,
  onDeleteTicker,
  onReorderTicker,
  onSaveReadme,
  onResetReadme,
}: AdminConsoleProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('branding');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const flashNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  // --- Branding Tab State ---
  const [brandName, setBrandName] = useState(organization.name);
  const [logoUrl, setLogoUrl] = useState(organization.logo_url ?? '');
  const [primaryHex, setPrimaryHex] = useState(organization.primary_hex);
  const [accentHex, setAccentHex] = useState(organization.accent_hex);

  const handleBrandingSave = (e: FormEvent) => {
    e.preventDefault();
    onUpdateBranding({
      name: brandName.trim() || 'Get Sassy Family',
      logo_url: logoUrl.trim() || null,
      primary_hex: primaryHex,
      accent_hex: accentHex,
    });
    flashNotice('Branding updated live across the portal.');
  };

  const handleLogoFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // --- Tile Manager State ---
  const sortedTiles = [...tiles].sort((a, b) => a.sort_order - b.sort_order);
  const [editingTileId, setEditingTileId] = useState<string | null>(null);
  const [tileTitle, setTileTitle] = useState('');
  const [tileSubtitle, setTileSubtitle] = useState('');
  const [tileRouteType, setTileRouteType] = useState<TileRouteType>('internal_tab');
  const [tileTargetPath, setTileTargetPath] = useState('#flowsla');
  const [tileIconName, setTileIconName] = useState('layers');
  const [tileBadgeText, setTileBadgeText] = useState('Active');
  const [tileCoverImage, setTileCoverImage] = useState('');
  const [tileFormError, setTileFormError] = useState<string | null>(null);

  const loadTileIntoEditor = (tile: PortalTileRecord) => {
    setEditingTileId(tile.id);
    setTileTitle(tile.title);
    setTileSubtitle(tile.subtitle ?? '');
    setTileRouteType(tile.route_type);
    setTileTargetPath(tile.target_path);
    setTileIconName(tile.icon_name);
    setTileBadgeText(tile.badge_text ?? '');
    setTileCoverImage(tile.cover_image_url ?? '');
    setTileFormError(null);
  };

  const clearTileEditor = () => {
    setEditingTileId(null);
    setTileTitle('');
    setTileSubtitle('');
    setTileRouteType('internal_tab');
    setTileTargetPath('#');
    setTileIconName('layers');
    setTileBadgeText('Active');
    setTileCoverImage('');
    setTileFormError(null);
  };

  const handleTileCoverUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setTileCoverImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTileSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!tileTitle.trim() || !tileTargetPath.trim()) {
      setTileFormError('Tile title and target path or URL are required.');
      return;
    }
    onSaveTile({
      id: editingTileId ?? undefined,
      title: tileTitle.trim(),
      subtitle: tileSubtitle.trim() || null,
      route_type: tileRouteType,
      target_path: tileTargetPath.trim(),
      icon_name: tileIconName,
      badge_text: tileBadgeText.trim() || null,
      cover_image_url: tileCoverImage.trim() || null,
    });
    flashNotice(editingTileId ? `Updated "${tileTitle.trim()}".` : `Added "${tileTitle.trim()}".`);
    clearTileEditor();
  };

  // --- PIN Management State ---
  const [pinDrafts, setPinDrafts] = useState<Record<string, string>>({});
  const [pinErrors, setPinErrors] = useState<Record<string, string>>({});

  const handlePinUpdate = (user: UserRecord) => {
    const draft = (pinDrafts[user.id] ?? '').trim();
    if (draft.length < 4) {
      setPinErrors((prev) => ({ ...prev, [user.id]: 'PIN must be at least 4 characters.' }));
      return;
    }
    onUpdatePin(user.id, draft);
    setPinDrafts((prev) => ({ ...prev, [user.id]: '' }));
    setPinErrors((prev) => ({ ...prev, [user.id]: '' }));
    flashNotice(`Updated PIN passcode for ${user.display_name}.`);
  };

  // --- Culture Ticker Manager State ---
  const sortedTickers = [...tickerMessages].sort((a, b) => a.sort_order - b.sort_order);
  const [editingTickerId, setEditingTickerId] = useState<string | null>(null);
  const [tickerCategory, setTickerCategory] = useState<TickerCategory>('culture');
  const [tickerMessage, setTickerMessage] = useState('');
  const [tickerError, setTickerError] = useState<string | null>(null);

  const handleTickerSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!tickerMessage.trim()) {
      setTickerError('Enter a ticker message before saving.');
      return;
    }
    onSaveTicker({
      id: editingTickerId ?? undefined,
      category: tickerCategory,
      message: tickerMessage.trim(),
    });
    flashNotice(editingTickerId ? 'Updated ticker message.' : 'Added ticker message.');
    setEditingTickerId(null);
    setTickerMessage('');
    setTickerCategory('culture');
    setTickerError(null);
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Palette }> = [
    { id: 'branding', label: 'Branding Settings', icon: Palette },
    { id: 'tiles', label: 'Tile Manager', icon: LayoutGrid },
    { id: 'pins', label: 'PIN Management', icon: KeyRound },
    { id: 'ticker', label: 'Culture Ticker', icon: Megaphone },
    { id: 'readmes', label: 'READMEs', icon: BookOpen },
  ];

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Hidden Console <span aria-hidden="true">·</span> Live Portal Configuration
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Portal Admin
          </h1>
        </div>
        {statusNotice && (
          <div
            role="status"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{statusNotice}</span>
          </div>
        )}
      </div>

      {/* Tab Navigation */}
      <div
        role="tablist"
        aria-label="Portal Admin configuration sections"
        className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl mt-6 w-fit"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: BRANDING */}
      {activeTab === 'branding' && (
        <section className="mt-6 bg-white border border-slate-200 rounded-2xl p-6 max-w-2xl">
          <h2 className="font-display text-base font-bold text-slate-900">
            Organization Branding &amp; Theme
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Changes update the front-door PIN screen, persistent header, culture ticker, and launcher immediately.
          </p>

          <form onSubmit={handleBrandingSave} className="mt-6 space-y-5">
            <div>
              <label htmlFor="brand-name-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Company Name
              </label>
              <input
                id="brand-name-input"
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
              />
            </div>

            <div>
              <label htmlFor="brand-logo-url" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Company Logo URL or Upload
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="brand-logo-url"
                  type="text"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://... or upload an image file"
                  className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
                />
                <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer whitespace-nowrap shrink-0">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoFileUpload}
                    className="sr-only"
                  />
                </label>
                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoUrl('')}
                    className="inline-flex items-center justify-center gap-1 px-3 py-2.5 text-xs font-medium text-slate-600 hover:text-rose-700 border border-slate-200 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="brand-primary-hex" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Primary Color
                </label>
                <div className="flex items-center gap-2.5">
                  <input
                    id="brand-primary-hex"
                    type="color"
                    value={primaryHex}
                    onChange={(e) => setPrimaryHex(e.target.value)}
                    className="w-10 h-10 rounded-lg border border-slate-300 cursor-pointer bg-white p-0.5"
                  />
                  <input
                    type="text"
                    aria-label="Primary hex value"
                    value={primaryHex}
                    onChange={(e) => setPrimaryHex(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs font-mono-tabular bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="brand-accent-hex" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Accent Color
                </label>
                <div className="flex items-center gap-2.5">
                  <input
                    id="brand-accent-hex"
                    type="color"
                    value={accentHex}
                    onChange={(e) => setAccentHex(e.target.value)}
                    className="w-10 h-10 rounded-lg border border-slate-300 cursor-pointer bg-white p-0.5"
                  />
                  <input
                    type="text"
                    aria-label="Accent hex value"
                    value={accentHex}
                    onChange={(e) => setAccentHex(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs font-mono-tabular bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                className="px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                Save Branding Changes
              </button>
              <button
                type="button"
                onClick={() => {
                  setBrandName('Get Sassy Family');
                  setLogoUrl('');
                  setPrimaryHex('#0F172A');
                  setAccentHex('#EC4899');
                }}
                className="px-3.5 py-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Restore Defaults
              </button>
            </div>
          </form>
        </section>
      )}

      {/* TAB 2: TILE MANAGER */}
      {activeTab === 'tiles' && (
        <section className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Tile List */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Launcher Tiles ({sortedTiles.length})
              </h2>
              <button
                type="button"
                onClick={clearTileEditor}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>New Tile</span>
              </button>
            </div>

            <ul className="divide-y divide-slate-100">
              {sortedTiles.map((tile, idx) => (
                <li
                  key={tile.id}
                  className={`px-5 py-3.5 flex items-center justify-between gap-3 ${
                    editingTileId === tile.id ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                      {tile.cover_image_url ? (
                        <img
                          src={tile.cover_image_url}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <TileIcon name={tile.icon_name} className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {tile.title}
                        {!tile.is_active && (
                          <span className="ml-2 text-xs font-normal text-slate-400">(Hidden)</span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500 truncate font-mono-tabular">
                        {tile.route_type === 'external_url' ? 'External' : 'Internal'} · {tile.target_path}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onReorderTile(tile.id, 'up')}
                      aria-label={`Move ${tile.title} up`}
                      className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded-lg cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sortedTiles.length - 1}
                      onClick={() => onReorderTile(tile.id, 'down')}
                      aria-label={`Move ${tile.title} down`}
                      className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded-lg cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveTile({
                          id: tile.id,
                          title: tile.title,
                          target_path: tile.target_path,
                          is_active: !tile.is_active,
                        })
                      }
                      className="px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg cursor-pointer"
                    >
                      {tile.is_active ? 'Hide' : 'Show'}
                    </button>
                    <button
                      type="button"
                      onClick={() => loadTileIntoEditor(tile)}
                      className="px-2.5 py-1 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteTile(tile.id);
                        if (editingTileId === tile.id) clearTileEditor();
                        flashNotice(`Deleted tile "${tile.title}".`);
                      }}
                      aria-label={`Delete ${tile.title}`}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Tile Editor Form */}
          <form
            onSubmit={handleTileSubmit}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
          >
            <h3 className="font-display text-sm font-bold text-slate-900">
              {editingTileId ? 'Edit Launcher Tile' : 'Add Launcher Tile'}
            </h3>

            <div>
              <label htmlFor="tile-title-input" className="block text-xs font-semibold text-slate-700 mb-1">
                Tile Title
              </label>
              <input
                id="tile-title-input"
                type="text"
                value={tileTitle}
                onChange={(e) => setTileTitle(e.target.value)}
                placeholder="e.g., Shipping Dashboard"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
              />
            </div>

            <div>
              <label htmlFor="tile-subtitle-input" className="block text-xs font-semibold text-slate-700 mb-1">
                Subtitle
              </label>
              <input
                id="tile-subtitle-input"
                type="text"
                value={tileSubtitle}
                onChange={(e) => setTileSubtitle(e.target.value)}
                placeholder="Short operational description"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="tile-mode-select" className="block text-xs font-semibold text-slate-700 mb-1">
                  Launch Mode
                </label>
                <select
                  id="tile-mode-select"
                  value={tileRouteType}
                  onChange={(e) => setTileRouteType(e.target.value as TileRouteType)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
                >
                  <option value="internal_tab">Internal Tab</option>
                  <option value="external_url">External URL</option>
                </select>
              </div>
              <div>
                <label htmlFor="tile-badge-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Status Label
                </label>
                <input
                  id="tile-badge-input"
                  type="text"
                  value={tileBadgeText}
                  onChange={(e) => setTileBadgeText(e.target.value)}
                  placeholder="Active / Connected / Staged"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
                />
              </div>
            </div>

            <div>
              <label htmlFor="tile-target-input" className="block text-xs font-semibold text-slate-700 mb-1">
                Target Path / URL
              </label>
              <input
                id="tile-target-input"
                type="text"
                value={tileTargetPath}
                onChange={(e) => setTileTargetPath(e.target.value)}
                placeholder={tileRouteType === 'external_url' ? 'https://...' : '#flowsla'}
                className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
              />
            </div>

            <div>
              <label htmlFor="tile-icon-select" className="block text-xs font-semibold text-slate-700 mb-1">
                Fallback Icon
              </label>
              <select
                id="tile-icon-select"
                value={tileIconName}
                onChange={(e) => setTileIconName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
              >
                {TILE_ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tile-cover-input" className="block text-xs font-semibold text-slate-700 mb-1">
                Optional Cover Image (URL or Upload)
              </label>
              <div className="flex gap-2">
                <input
                  id="tile-cover-input"
                  type="text"
                  value={tileCoverImage}
                  onChange={(e) => setTileCoverImage(e.target.value)}
                  placeholder="Leave blank for icon card"
                  className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer whitespace-nowrap shrink-0">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleTileCoverUpload}
                    className="sr-only"
                  />
                </label>
              </div>
              {tileCoverImage && (
                <button
                  type="button"
                  onClick={() => setTileCoverImage('')}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 hover:text-rose-800 cursor-pointer"
                >
                  <ImageOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset to Default Icon Card</span>
                </button>
              )}
            </div>

            {tileFormError && (
              <p role="alert" className="text-xs font-medium text-rose-600">
                {tileFormError}
              </p>
            )}

            <div className="flex items-center gap-2 pt-2">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl cursor-pointer"
              >
                {editingTileId ? 'Save Tile Updates' : 'Create Launcher Tile'}
              </button>
              {editingTileId && (
                <button
                  type="button"
                  onClick={clearTileEditor}
                  className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      {/* TAB 3: PIN MANAGEMENT */}
      {activeTab === 'pins' && (
        <section className="mt-6 bg-white border border-slate-200 rounded-2xl p-6 max-w-2xl">
          <h2 className="font-display text-base font-bold text-slate-900">
            Alphanumeric PIN Passcodes
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            PINs are stored as salted hashes matching PostgreSQL pgcrypto conventions. Updating a PIN takes effect on next sign-in.
          </p>

          <div className="mt-6 divide-y divide-slate-100">
            {users.map((user) => (
              <div key={user.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{user.display_name}</p>
                  <p className="text-xs text-slate-500">
                    Role: {user.role === 'admin' ? 'Admin (Full Control)' : 'Collaborator (Brain-Dump Mode)'}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-center gap-2">
                    <label htmlFor={`pin-input-${user.id}`} className="sr-only">
                      New PIN for {user.display_name}
                    </label>
                    <input
                      id={`pin-input-${user.id}`}
                      type="password"
                      value={pinDrafts[user.id] ?? ''}
                      onChange={(e) => {
                        setPinDrafts((prev) => ({ ...prev, [user.id]: e.target.value }));
                        if (pinErrors[user.id]) {
                          setPinErrors((prev) => ({ ...prev, [user.id]: '' }));
                        }
                      }}
                      placeholder="New PIN (min 4 chars)"
                      className="w-44 px-3 py-2 text-xs font-mono-tabular bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => handlePinUpdate(user)}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Update PIN
                    </button>
                  </div>
                  {pinErrors[user.id] && (
                    <p role="alert" className="text-xs text-rose-600">
                      {pinErrors[user.id]}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: CULTURE TICKER MANAGER */}
      {activeTab === 'ticker' && (
        <section className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Active &amp; Scheduled Ticker Messages ({sortedTickers.length})
              </h2>
            </div>

            <ul className="divide-y divide-slate-100">
              {sortedTickers.map((item, idx) => (
                <li
                  key={item.id}
                  className="px-5 py-3.5 flex items-start justify-between gap-3 hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-500">
                      {item.category === 'sla_reminder'
                        ? 'SLA Cutoff'
                        : item.category === 'support_tip'
                        ? 'Support Tip'
                        : 'Team Culture'}
                      {!item.is_active && ' · Paused'}
                    </p>
                    <p className="text-sm text-slate-900 mt-0.5 leading-snug">{item.message}</p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onReorderTicker(item.id, 'up')}
                      aria-label={`Move ticker message ${idx + 1} up`}
                      className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded-lg cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sortedTickers.length - 1}
                      onClick={() => onReorderTicker(item.id, 'down')}
                      aria-label={`Move ticker message ${idx + 1} down`}
                      className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded-lg cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveTicker({
                          id: item.id,
                          message: item.message,
                          category: item.category,
                          is_active: !item.is_active,
                        })
                      }
                      className="px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg cursor-pointer"
                    >
                      {item.is_active ? 'Pause' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTickerId(item.id);
                        setTickerCategory(item.category);
                        setTickerMessage(item.message);
                      }}
                      className="px-2.5 py-1 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteTicker(item.id);
                        flashNotice('Removed ticker message.');
                      }}
                      aria-label={`Delete ticker message ${idx + 1}`}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <form
            onSubmit={handleTickerSubmit}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
          >
            <h3 className="font-display text-sm font-bold text-slate-900">
              {editingTickerId ? 'Edit Ticker Message' : 'Add Ticker Message'}
            </h3>

            <div>
              <label htmlFor="ticker-category-select" className="block text-xs font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                id="ticker-category-select"
                value={tickerCategory}
                onChange={(e) => setTickerCategory(e.target.value as TickerCategory)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
              >
                <option value="sla_reminder">SLA Cutoff Reminder</option>
                <option value="support_tip">Customer Support Tip</option>
                <option value="culture">Team Culture</option>
              </select>
            </div>

            <div>
              <label htmlFor="ticker-message-input" className="block text-xs font-semibold text-slate-700 mb-1">
                Message
              </label>
              <textarea
                id="ticker-message-input"
                rows={3}
                value={tickerMessage}
                onChange={(e) => {
                  setTickerMessage(e.target.value);
                  if (tickerError) setTickerError(null);
                }}
                placeholder="e.g., 3:00 PM Daily Carrier Pickup — Confirm red-flag addresses by 1:00 PM"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
              />
              {tickerError && (
                <p role="alert" className="text-xs text-rose-600 mt-1">
                  {tickerError}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl cursor-pointer"
              >
                {editingTickerId ? 'Save Message' : 'Add to Ticker'}
              </button>
              {editingTickerId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTickerId(null);
                    setTickerMessage('');
                    setTickerCategory('culture');
                  }}
                  className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      {/* TAB 5: TECHNICAL READMES */}
      {activeTab === 'readmes' && (
        <ReadmeViewer
          organization={organization}
          tiles={tiles}
          readmeOverrides={readmeOverrides}
          onSaveReadme={onSaveReadme}
          onResetReadme={onResetReadme}
          onNotify={flashNotice}
        />
      )}
    </main>
  );
}
