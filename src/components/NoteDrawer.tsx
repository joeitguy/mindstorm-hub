import { Check, Copy, MessageSquarePlus, Send, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { buildSmsUpdateSummary } from '../lib/digestFormatter';
import type {
  AuthSession,
  FlowItemRecord,
  FlowNoteRecord,
} from '../types/schema';

interface NoteDrawerProps {
  orgName: string;
  session: AuthSession;
  item: FlowItemRecord | null;
  allItems: FlowItemRecord[];
  notes: FlowNoteRecord[];
  adminPhone?: string | null;
  accentHex: string;
  onClose: () => void;
  onAddNote: (itemId: string, body: string) => void;
}

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function NoteDrawer({
  orgName,
  session,
  item,
  allItems,
  notes,
  adminPhone,
  accentHex,
  onClose,
  onAddNote,
}: NoteDrawerProps) {
  const [draft, setDraft] = useState('');
  const [copiedSms, setCopiedSms] = useState(false);

  if (!item) return null;

  const itemNotes = notes
    .filter((n) => n.item_id === item.id)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));

  const itemsById = new Map(allItems.map((i) => [i.id, i]));
  const parentItem = item.parent_id ? itemsById.get(item.parent_id) : null;

  const sms = buildSmsUpdateSummary({
    orgName,
    actorName: session.display_name,
    items: allItems,
    notes,
    focusItemId: item.id,
    recipientPhone: adminPhone,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onAddNote(item.id, draft.trim());
    setDraft('');
  };

  const handleCopySms = async () => {
    try {
      await navigator.clipboard.writeText(sms.text);
      setCopiedSms(true);
      window.setTimeout(() => setCopiedSms(false), 2500);
    } catch {
      setCopiedSms(true);
      window.setTimeout(() => setCopiedSms(false), 2500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-drawer-title"
    >
      <div className="w-full max-w-md bg-white h-full border-l border-slate-200 flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">
              {item.depth === 0 ? 'Project-Level Notes' : 'Task-Level Notes'}
              {parentItem && (
                <>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span className="truncate">{parentItem.title}</span>
                </>
              )}
            </p>
            <h2
              id="note-drawer-title"
              className="font-display text-base font-bold text-slate-900 mt-0.5 leading-snug"
            >
              {item.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notes drawer"
            className="p-1.5 text-slate-400 hover:text-slate-900 rounded-lg cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* One-Tap SMS Quick Action Strip */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopySms}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            {copiedSms ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copied Update Summary</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy Update Summary for Text</span>
              </>
            )}
          </button>

          <a
            href={sms.smsHref}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-950"
          >
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Open SMS</span>
          </a>
        </div>

        {/* Chronological Append-Only Notes Thread */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {itemNotes.length === 0 ? (
            <div className="py-10 text-center">
              <MessageSquarePlus
                className="w-7 h-7 text-slate-300 mx-auto mb-2.5"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-slate-800">No notes yet on this item.</p>
              <p className="text-xs text-slate-500 mt-1">
                Append requirements, ideas, or follow-ups below. Entries never overwrite previous notes.
              </p>
            </div>
          ) : (
            itemNotes.map((note) => (
              <article
                key={note.id}
                className="pb-4 border-b border-slate-100 last:border-b-0 last:pb-0"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900">
                    {note.author_name}
                    <span className="ml-1.5 font-normal text-slate-400">
                      {note.author_role === 'admin' ? 'Admin' : 'Collaborator'}
                    </span>
                  </span>
                  <time
                    dateTime={note.created_at}
                    className="font-mono-tabular text-[11px] text-slate-400"
                  >
                    {formatTimestamp(note.created_at)}
                  </time>
                </div>
                <p className="text-sm text-slate-700 mt-1.5 leading-relaxed whitespace-pre-wrap">
                  {note.body}
                </p>
              </article>
            ))
          )}
        </div>

        {/* Append-Only Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-2.5"
        >
          <label htmlFor="in-context-note-input" className="block text-xs font-semibold text-slate-700">
            Append Note as {session.display_name}
          </label>
          <textarea
            id="in-context-note-input"
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write an idea, requirement, or operational note..."
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-slate-900 resize-none"
          />
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              Appends chronologically with timestamp
            </span>
            <button
              type="submit"
              disabled={!draft.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white rounded-xl disabled:opacity-40 transition-opacity cursor-pointer"
              style={{ backgroundColor: accentHex }}
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Append Note</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
