import {
  BookOpen,
  Check,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileDown,
  FileText,
  Layers,
  Printer,
  RotateCcw,
  Save,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { README_DIAGRAMS } from '../services/readmeDiagrams';
import {
  buildReadmeLibrary,
  extractReadmeHeadings,
  MASTER_HUB_README_ID,
  MASTER_SCREENSHOTS,
} from '../services/readmeLibrary';
import type {
  OrganizationRecord,
  PortalTileRecord,
  ReadmeDocumentRecord,
} from '../types/schema';

interface ReadmeViewerProps {
  organization: OrganizationRecord;
  tiles: PortalTileRecord[];
  readmeOverrides: Record<string, { content: string; updated_at: string }>;
  onSaveReadme: (docId: string, docTitle: string, content: string) => void;
  onResetReadme: (docId: string, docTitle: string) => void;
  onNotify: (message: string) => void;
}

/**
 * Renders inline Markdown formatting (**bold**, *italic*, `inline code`) safely as React nodes.
 */
function renderInlineMarkdown(text: string): ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length >= 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 text-[12px] font-mono-tabular bg-slate-100 text-slate-900 rounded"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length >= 4) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('*') && tok.endsWith('*') && tok.length >= 2) {
      return (
        <em key={i} className="italic">
          {tok.slice(1, -1)}
        </em>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}

function slugifyHeading(text: string): string {
  return `sec-${text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
}

/**
 * Safe, zero-HTML-injection Markdown block renderer for technical READMEs.
 * Supports h1-h3, blockquotes, horizontal rules, fenced code blocks, Markdown tables,
 * ordered/unordered lists, and prose paragraphs.
 */
function MarkdownArticle({ markdown }: { markdown: string }) {
  const blocks = useMemo(() => {
    const lines = markdown.split('\n');
    const nodes: ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i += 1;
        continue;
      }

      // Fenced code block
      if (trimmed.startsWith('```')) {
        const lang = trimmed.slice(3).trim();
        const codeLines: string[] = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i += 1;
        }
        i += 1; // skip closing fence
        nodes.push(
          <div key={`code-${i}`} className="my-4 rounded-xl overflow-hidden border border-slate-200">
            {lang && (
              <div className="px-3.5 py-1.5 bg-slate-900 text-[11px] font-mono-tabular text-slate-300 border-b border-slate-800">
                {lang}
              </div>
            )}
            <pre className="p-4 bg-slate-950 text-slate-100 text-xs font-mono-tabular overflow-x-auto leading-relaxed">
              <code>{codeLines.join('\n')}</code>
            </pre>
          </div>
        );
        continue;
      }

      // Embedded Architecture / ERD / Workflow / Automation / QR SVG Diagram
      if (trimmed.startsWith(':::diagram:')) {
        const diagramId = trimmed.slice(':::diagram:'.length).trim();
        const diag = README_DIAGRAMS[diagramId];
        if (diag) {
          const svgSrc = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(diag.svg)}`;
          nodes.push(
            <figure
              key={`diag-${i}`}
              className="my-5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 break-inside-avoid"
            >
              <img
                src={svgSrc}
                alt={diag.title}
                className="w-full h-auto rounded-lg bg-white border border-slate-100"
              />
              <figcaption className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                <strong className="font-semibold text-slate-900">{diag.title}:</strong>{' '}
                {diag.caption}
              </figcaption>
            </figure>
          );
        }
        i += 1;
        continue;
      }

      // Embedded Live Application Screenshot
      if (trimmed.startsWith(':::screenshot:')) {
        const shotId = trimmed.slice(':::screenshot:'.length).trim();
        const shot = MASTER_SCREENSHOTS.find((s) => s.id === shotId);
        if (shot) {
          nodes.push(
            <figure
              key={`shot-${i}`}
              className="my-5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 break-inside-avoid"
            >
              <img
                src={shot.path}
                alt={shot.title}
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-lg border border-slate-200 bg-white"
              />
              <figcaption className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                <strong className="font-semibold text-slate-900">{shot.title}:</strong>{' '}
                {shot.caption}
              </figcaption>
            </figure>
          );
        }
        i += 1;
        continue;
      }

      // Horizontal rule
      if (/^---+$/.test(trimmed)) {
        nodes.push(<hr key={`hr-${i}`} className="my-6 border-slate-200" />);
        i += 1;
        continue;
      }

      // Headings
      if (trimmed.startsWith('# ')) {
        nodes.push(
          <h1
            key={`h1-${i}`}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mb-3 text-balance"
          >
            {renderInlineMarkdown(trimmed.slice(2))}
          </h1>
        );
        i += 1;
        continue;
      }

      if (trimmed.startsWith('## ')) {
        const text = trimmed.slice(3).trim();
        nodes.push(
          <h2
            key={`h2-${i}`}
            id={slugifyHeading(text)}
            className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 mt-7 mb-2.5 pt-2 scroll-mt-6"
          >
            {renderInlineMarkdown(text)}
          </h2>
        );
        i += 1;
        continue;
      }

      if (trimmed.startsWith('### ')) {
        nodes.push(
          <h3
            key={`h3-${i}`}
            className="font-display text-sm font-bold text-slate-900 mt-5 mb-2"
          >
            {renderInlineMarkdown(trimmed.slice(4))}
          </h3>
        );
        i += 1;
        continue;
      }

      // Blockquote (styled cleanly without thick border-l-4 cliché)
      if (trimmed.startsWith('> ')) {
        const quoteLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('> ')) {
          quoteLines.push(lines[i].trim().slice(2));
          i += 1;
        }
        nodes.push(
          <blockquote
            key={`bq-${i}`}
            className="my-4 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 leading-relaxed"
          >
            {renderInlineMarkdown(quoteLines.join(' '))}
          </blockquote>
        );
        continue;
      }

      // Markdown Table
      if (
        trimmed.startsWith('|') &&
        i + 1 < lines.length &&
        /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())
      ) {
        const parseRow = (rowLine: string) =>
          rowLine
            .trim()
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((cell) => cell.trim());

        const headers = parseRow(trimmed);
        i += 2; // skip header + separator
        const rows: string[][] = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          rows.push(parseRow(lines[i]));
          i += 1;
        }

        nodes.push(
          <div
            key={`tbl-${i}`}
            className="my-4 overflow-x-auto border border-slate-200 rounded-xl"
          >
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {headers.map((h, idx) => (
                    <th
                      key={idx}
                      className="px-3.5 py-2.5 font-semibold text-slate-800 whitespace-nowrap"
                    >
                      {renderInlineMarkdown(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {rows.map((cells, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/70">
                    {cells.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3.5 py-2.5 text-slate-700 align-top">
                        {renderInlineMarkdown(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }

      // Unordered list
      if (/^[-*]\s+/.test(trimmed)) {
        const items: string[] = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
          i += 1;
        }
        nodes.push(
          <ul key={`ul-${i}`} className="my-3 space-y-1.5 pl-5 list-disc text-sm text-slate-700 leading-relaxed">
            {items.map((it, idx) => (
              <li key={idx}>{renderInlineMarkdown(it)}</li>
            ))}
          </ul>
        );
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        const items: string[] = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
          i += 1;
        }
        nodes.push(
          <ol key={`ol-${i}`} className="my-3 space-y-1.5 pl-5 list-decimal text-sm text-slate-700 leading-relaxed">
            {items.map((it, idx) => (
              <li key={idx}>{renderInlineMarkdown(it)}</li>
            ))}
          </ol>
        );
        continue;
      }

      // Standard paragraph (join consecutive non-special lines)
      const paraLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith('#') &&
        !lines[i].trim().startsWith('```') &&
        !lines[i].trim().startsWith(':::') &&
        !lines[i].trim().startsWith('> ') &&
        !lines[i].trim().startsWith('|') &&
        !/^---+$/.test(lines[i].trim()) &&
        !/^[-*]\s+/.test(lines[i].trim()) &&
        !/^\d+\.\s+/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }
      nodes.push(
        <p key={`p-${i}`} className="my-2.5 text-sm text-slate-700 leading-relaxed">
          {renderInlineMarkdown(paraLines.join(' '))}
        </p>
      );
    }

    return nodes;
  }, [markdown]);

  return <div>{blocks}</div>;
}

export function ReadmeViewer({
  organization,
  tiles,
  readmeOverrides,
  onSaveReadme,
  onResetReadme,
  onNotify,
}: ReadmeViewerProps) {
  const docs = useMemo(
    () => buildReadmeLibrary(organization, tiles, readmeOverrides),
    [organization, tiles, readmeOverrides]
  );

  const [selectedId, setSelectedId] = useState<string>(MASTER_HUB_README_ID);
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [draftContent, setDraftContent] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return docs;
    return docs.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.subtitle.toLowerCase().includes(q) ||
        d.target_ref.toLowerCase().includes(q) ||
        d.content.toLowerCase().includes(q)
    );
  }, [docs, searchQuery]);

  const activeDoc: ReadmeDocumentRecord =
    docs.find((d) => d.id === selectedId) ?? docs[0];

  const tocHeadings = useMemo(
    () => extractReadmeHeadings(activeDoc.content),
    [activeDoc.content]
  );

  const hubDocs = filteredDocs.filter((d) => d.category === 'hub_master');
  const tileDocs = filteredDocs.filter((d) => d.category === 'tile');
  const functionDocs = filteredDocs.filter((d) => d.category === 'function');

  const handleSelectDoc = (doc: ReadmeDocumentRecord) => {
    setSelectedId(doc.id);
    setIsEditing(false);
    setShowPdfPreview(false);
    setDraftContent(doc.content);
  };

  const handleStartEdit = () => {
    setShowPdfPreview(false);
    setDraftContent(activeDoc.content);
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    if (!draftContent.trim()) return;
    onSaveReadme(activeDoc.id, activeDoc.title, draftContent);
    setIsEditing(false);
    onNotify(`Saved updates to "${activeDoc.title}".`);
  };

  const handleResetDoc = () => {
    onResetReadme(activeDoc.id, activeDoc.title);
    setIsEditing(false);
    onNotify(`Restored standard README for "${activeDoc.title}".`);
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(activeDoc.content);
    } catch {
      // Visual confirmation fallback
    }
    setCopiedId(activeDoc.id);
    window.setTimeout(() => setCopiedId((curr) => (curr === activeDoc.id ? null : curr)), 2200);
  };

  const handleDownloadMarkdown = () => {
    const slug = activeDoc.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const blob = new Blob([activeDoc.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug || 'readme'}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${slug || 'readme'}.md`);
  };

  const handleDownloadMasterPdf = async () => {
    const pdfPath = '/assets/docs/Get_Sassy_Family_Hub_Master_README.pdf';
    const fileName = 'Get_Sassy_Family_Hub_Master_README.pdf';
    setIsDownloadingPdf(true);
    try {
      const res = await fetch(pdfPath);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      onNotify(`Downloaded ${fileName} (31 pages).`);
    } catch {
      const link = document.createElement('a');
      link.href = pdfPath;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onNotify('Started 31-page PDF download.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const scrollToHeading = (headingId: string) => {
    const el = document.getElementById(headingId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const renderDocListItem = (doc: ReadmeDocumentRecord) => {
    const isActive = doc.id === activeDoc.id;
    return (
      <li key={doc.id}>
        <button
          type="button"
          onClick={() => handleSelectDoc(doc)}
          aria-current={isActive ? 'page' : undefined}
          className={`w-full text-left px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer ${
            isActive
              ? 'bg-slate-900 text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold truncate">{doc.title}</span>
            {doc.is_customized && (
              <span
                className={`text-[10px] font-mono-tabular shrink-0 ${
                  isActive ? 'text-pink-300' : 'text-pink-600'
                }`}
              >
                Edited
              </span>
            )}
          </div>
          <p
            className={`text-[11px] truncate mt-0.5 ${
              isActive ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            {doc.target_ref} · {doc.badge}
          </p>
        </button>
      </li>
    );
  };

  return (
    <section
      aria-label="Technical README documentation library"
      className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
    >
      {/* Left Sidebar: Master Hub README + Per-Tile READMEs + Core Functions */}
      <aside className="no-print lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900">
              Documentation Library
            </h2>
            <p className="text-[11px] text-slate-500 tabular-nums">
              {docs.length} technical READMEs indexed
            </p>
          </div>
          <BookOpen className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
        </div>

        <div className="relative">
          <label htmlFor="readme-search-input" className="sr-only">
            Search READMEs
          </label>
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="readme-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Hub, tiles, SQL, SLAs..."
            className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
          />
        </div>

        <div className="space-y-4 max-h-[68vh] overflow-y-auto pr-1">
          {hubDocs.length > 0 && (
            <div>
              <p className="px-2 text-[11px] font-semibold text-slate-500 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hub Master Reference</span>
              </p>
              <ul className="space-y-1">{hubDocs.map(renderDocListItem)}</ul>
            </div>
          )}

          {tileDocs.length > 0 && (
            <div>
              <p className="px-2 text-[11px] font-semibold text-slate-500 mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Launcher Tile READMEs ({tileDocs.length})</span>
              </p>
              <ul className="space-y-1">{tileDocs.map(renderDocListItem)}</ul>
            </div>
          )}

          {functionDocs.length > 0 && (
            <div>
              <p className="px-2 text-[11px] font-semibold text-slate-500 mb-1.5 flex items-center gap-1.5">
                <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Core Function READMEs ({functionDocs.length})</span>
              </p>
              <ul className="space-y-1">{functionDocs.map(renderDocListItem)}</ul>
            </div>
          )}

          {filteredDocs.length === 0 && (
            <p className="text-xs text-slate-500 text-center py-6">
              No README documents match &ldquo;{searchQuery}&rdquo;.
            </p>
          )}
        </div>
      </aside>

      {/* Right Main Pane: Active Document Viewer / Editor */}
      <div className="readme-print-container lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {/* Document Action Header */}
        <div className="no-print px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">
              {activeDoc.target_ref} <span aria-hidden="true">·</span> {activeDoc.badge}
              {activeDoc.is_customized && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="text-pink-700 font-medium">Customized</span>
                </>
              )}
            </p>
            <h2 className="font-display text-base font-bold text-slate-900 truncate mt-0.5">
              {activeDoc.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Save README</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 bg-white rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cancel</span>
                </button>
              </>
            ) : (
              <>
                {activeDoc.id === MASTER_HUB_README_ID && (
                  <>
                    <button
                      type="button"
                      onClick={handleDownloadMasterPdf}
                      disabled={isDownloadingPdf}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isDownloadingPdf ? 'Downloading...' : 'Download PDF (31p)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPdfPreview((prev) => !prev)}
                      aria-pressed={showPdfPreview}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer whitespace-nowrap ${
                        showPdfPreview
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'text-slate-800 bg-white border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{showPdfPreview ? 'View Interactive Doc' : 'Preview PDF'}</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Print / PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  {copiedId === activeDoc.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>.md</span>
                </button>
                {activeDoc.is_customized && (
                  <button
                    type="button"
                    onClick={handleResetDoc}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Section Quick-Jump Bar & Expandable Internal TOC */}
        {!isEditing && !showPdfPreview && tocHeadings.length > 2 && (
          <div className="no-print px-6 py-3 border-b border-slate-100 bg-slate-50/40 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="readme-section-jump"
                  className="text-[11px] font-semibold text-slate-500"
                >
                  Jump to Section ({tocHeadings.length}):
                </label>
                <select
                  id="readme-section-jump"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      scrollToHeading(e.target.value);
                    }
                  }}
                  className="max-w-full sm:max-w-md px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-slate-900"
                >
                  <option value="" disabled>
                    Select a section...
                  </option>
                  {tocHeadings.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.text}
                    </option>
                  ))}
                </select>
              </div>
              {activeDoc.id === MASTER_HUB_README_ID && (
                <a
                  href="/assets/docs/Get_Sassy_Family_Hub_Master_README.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-950 underline underline-offset-2"
                >
                  <span>Open 31-page PDF in new tab</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>

            {tocHeadings.length >= 10 && (
              <details className="group">
                <summary className="text-xs font-semibold text-slate-700 cursor-pointer select-none hover:text-slate-950">
                  View clickable Table of Contents ({tocHeadings.length} sections)
                </summary>
                <nav
                  aria-label="README Table of Contents"
                  className="mt-2.5 pt-2.5 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-1.5"
                >
                  {tocHeadings.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => scrollToHeading(h.id)}
                      className="text-left text-xs text-slate-700 hover:text-slate-950 hover:bg-slate-100 px-2 py-1 rounded-md truncate cursor-pointer"
                    >
                      {h.text}
                    </button>
                  ))}
                </nav>
              </details>
            )}
          </div>
        )}

        {/* Document Body, Embedded PDF Preview, OR Markdown Editor */}
        {isEditing ? (
          <div className="p-6">
            <label htmlFor="readme-markdown-editor" className="sr-only">
              Edit Markdown content for {activeDoc.title}
            </label>
            <textarea
              id="readme-markdown-editor"
              rows={24}
              value={draftContent}
              onChange={(e) => setDraftContent(e.target.value)}
              className="w-full p-4 text-xs font-mono-tabular bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-slate-900 leading-relaxed"
            />
          </div>
        ) : showPdfPreview && activeDoc.id === MASTER_HUB_README_ID ? (
          <div>
            <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-mono-tabular truncate">
                public/assets/docs/Get_Sassy_Family_Hub_Master_README.pdf
              </span>
              <a
                href="/assets/docs/Get_Sassy_Family_Hub_Master_README.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:underline whitespace-nowrap"
              >
                <span>Open PDF in New Tab</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
            <iframe
              title="Get Sassy Family Hub Master Technical README 31-Page PDF Preview"
              src="/assets/docs/Get_Sassy_Family_Hub_Master_README.pdf"
              className="w-full h-[72vh] border-0 bg-slate-100"
            />
          </div>
        ) : (
          <article className="readme-print-article px-6 py-6 max-h-[72vh] overflow-y-auto">
            <MarkdownArticle markdown={activeDoc.content} />
          </article>
        )}
      </div>
    </section>
  );
}
