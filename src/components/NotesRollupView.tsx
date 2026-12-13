import { ArrowRight, Copy, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FlowItemRecord, FlowNoteRecord, NoteScope } from '../types/schema';

interface NotesRollupViewProps {
  items: FlowItemRecord[];
  notes: FlowNoteRecord[];
  accentHex: string;
  onJumpToFlowItem: (itemId: string, openNotes?: boolean) => void;
  onOpenSmsHelper: () => void;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function NotesRollupView({
  items,
  notes,
  accentHex,
  onJumpToFlowItem,
  onOpenSmsHelper,
}: NotesRollupViewProps) {
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [authorFilter, setAuthorFilter] = useState<string>('all');
  const [scopeFilter, setScopeFilter] = useState<'all' | NoteScope>('all');
  const [keyword, setKeyword] = useState('');

  const itemsById = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);

  const projects = useMemo(
    () =>
      items
        .filter((i) => i.depth === 0)
        .sort((a, b) => a.sort_order - b.sort_order),
    [items]
  );

  const authors = useMemo(() => {
    const names = new Set<string>(['Lamar', 'Admin']);
    notes.forEach((n) => names.add(n.author_name));
    return [...names];
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return notes.filter((note) => {
      if (projectFilter !== 'all' && note.project_id !== projectFilter) return false;
      if (authorFilter !== 'all' && note.author_name !== authorFilter) return false;
      if (scopeFilter !== 'all' && note.scope !== scopeFilter) return false;
      if (q) {
        const proj = itemsById.get(note.project_id)?.title.toLowerCase() ?? '';
        const target = itemsById.get(note.item_id)?.title.toLowerCase() ?? '';
        const body = note.body.toLowerCase();
        if (!body.includes(q) && !proj.includes(q) && !target.includes(q)) return false;
      }
      return true;
    });
  }, [notes, projectFilter, authorFilter, scopeFilter, keyword, itemsById]);

  // Group notes under clear hierarchy headers: Project Title -> Task / Sub-task Title
  const groupedHierarchy = useMemo(() => {
    const byProject = new Map<
      string,
      {
        projectId: string;
        projectTitle: string;
        sortOrder: number;
        sections: Map<
          string,
          {
            itemId: string;
            itemTitle: string;
            scope: NoteScope;
            notes: FlowNoteRecord[];
          }
        >;
      }
    >();

    for (const note of filteredNotes) {
      const proj = itemsById.get(note.project_id);
      const target = itemsById.get(note.item_id);
      const projTitle = proj?.title ?? 'Roadmap Project';
      const itemTitle =
        note.scope === 'project'
          ? 'Project-Level Notes'
          : target?.title ?? 'Task / Sub-task';

      let projGroup = byProject.get(note.project_id);
      if (!projGroup) {
        projGroup = {
          projectId: note.project_id,
          projectTitle: projTitle,
          sortOrder: proj?.sort_order ?? 999,
          sections: new Map(),
        };
        byProject.set(note.project_id, projGroup);
      }

      let sec = projGroup.sections.get(note.item_id);
      if (!sec) {
        sec = {
          itemId: note.item_id,
          itemTitle,
          scope: note.scope,
          notes: [],
        };
        projGroup.sections.set(note.item_id, sec);
      }
      sec.notes.push(note);
    }

    return [...byProject.values()]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((pg) => ({
        ...pg,
        sections: [...pg.sections.values()]
          .map((sec) => ({
            ...sec,
            notes: sec.notes.sort((a, b) => b.created_at.localeCompare(a.created_at)),
          }))
          .sort((a, b) => (a.scope === 'project' ? -1 : b.scope === 'project' ? 1 : 0)),
      }));
  }, [filteredNotes, itemsById]);

  const hasActiveFilters =
    projectFilter !== 'all' ||
    authorFilter !== 'all' ||
    scopeFilter !== 'all' ||
    keyword.trim().length > 0;

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-slate-500">
            System Perspective <span aria-hidden="true">·</span> {filteredNotes.length} of{' '}
            {notes.length} notes shown
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
            Master Requirements &amp; Notes Rollup
          </h1>
        </div>

        <button
          type="button"
          onClick={onOpenSmsHelper}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white rounded-xl hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          style={{ backgroundColor: accentHex }}
        >
          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Copy Update Summary for Text</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <section
        aria-label="Filter notes rollup"
        className="mt-6 bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <div className="relative">
          <label htmlFor="notes-keyword-search" className="sr-only">
            Search notes by keyword
          </label>
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="notes-keyword-search"
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search keyword, SKU, or project..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
          />
        </div>

        <div>
          <label htmlFor="notes-project-filter" className="sr-only">
            Filter by project
          </label>
          <select
            id="notes-project-filter"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
          >
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="notes-author-filter" className="sr-only">
            Filter by author
          </label>
          <select
            id="notes-author-filter"
            value={authorFilter}
            onChange={(e) => setAuthorFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
          >
            <option value="all">All Authors</option>
            {authors.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="notes-scope-filter" className="sr-only">
            Filter by note scope
          </label>
          <select
            id="notes-scope-filter"
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value as 'all' | NoteScope)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-slate-900"
          >
            <option value="all">All Scopes (Project + Task)</option>
            <option value="project">Project-Level Notes</option>
            <option value="task">Task / Sub-task Notes</option>
          </select>
        </div>
      </section>

      {/* Grouped Hierarchy Feed */}
      {groupedHierarchy.length === 0 ? (
        <div className="mt-6 bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <p className="text-sm font-medium text-slate-900">
            No matching notes found.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {hasActiveFilters
              ? 'Try clearing one or more filters above.'
              : 'Open any Project or Task in FlowSLA to append your first brain-dump note.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setProjectFilter('all');
                setAuthorFilter('all');
                setScopeFilter('all');
                setKeyword('');
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {groupedHierarchy.map((projGroup) => (
            <section
              key={projGroup.projectId}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
            >
              <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between gap-3">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {projGroup.projectTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => onJumpToFlowItem(projGroup.projectId, false)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Open in FlowSLA</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {projGroup.sections.map((section) => (
                  <div key={section.itemId} className="px-6 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="text-xs font-semibold text-slate-700">
                        <span>{projGroup.projectTitle}</span>
                        <span className="mx-1.5 text-slate-400" aria-hidden="true">
                          &rarr;
                        </span>
                        <span className="text-slate-950">{section.itemTitle}</span>
                        <span className="ml-2 font-normal text-slate-400">
                          ({section.scope === 'project' ? 'Project-Level' : 'Task-Level'})
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onJumpToFlowItem(section.itemId, true)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
                      >
                        <span>Jump &amp; Reply</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="space-y-3 pl-3 border-l border-slate-200">
                      {section.notes.map((note) => (
                        <article key={note.id} className="text-sm">
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-semibold text-slate-900">
                              {note.author_name}
                            </span>
                            <span aria-hidden="true">·</span>
                            <time
                              dateTime={note.created_at}
                              className="font-mono-tabular text-[11px]"
                            >
                              {formatDateTime(note.created_at)}
                            </time>
                          </div>
                          <p className="text-slate-700 mt-1 leading-relaxed whitespace-pre-wrap">
                            {note.body}
                          </p>
                        </article>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
