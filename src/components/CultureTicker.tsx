import { Pause, Play } from 'lucide-react';
import { useState } from 'react';
import type { CultureTickerRecord, TickerCategory } from '../types/schema';

interface CultureTickerProps {
  messages: CultureTickerRecord[];
  primaryHex: string;
  accentHex: string;
}

const CATEGORY_LABEL: Record<TickerCategory, string> = {
  sla_reminder: 'SLA Cutoff',
  support_tip: 'Support Tip',
  culture: 'Team Culture',
};

export function CultureTicker({ messages, primaryHex, accentHex }: CultureTickerProps) {
  const [paused, setPaused] = useState(false);
  const activeMessages = messages
    .filter((m) => m.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);

  if (activeMessages.length === 0) return null;

  // Duplicate messages seamlessly for continuous horizontal scroll
  const trackItems = [...activeMessages, ...activeMessages];

  return (
    <div
      className="culture-ticker-wrapper border-b border-slate-200/80 text-white relative overflow-hidden"
      style={{ backgroundColor: primaryHex }}
      role="region"
      aria-label="Culture and customer support ticker"
    >
      <div className="max-w-[1440px] mx-auto flex items-center h-9 px-4 sm:px-6 gap-3">
        <div
          className="flex-1 overflow-hidden relative"
          style={{
            maskImage:
              'linear-gradient(to right, transparent 0%, black 24px, black calc(100% - 24px), transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 24px, black calc(100% - 24px), transparent 100%)',
          }}
        >
          <div
            className="animate-culture-marquee items-center gap-8"
            style={{ animationPlayState: paused ? 'paused' : undefined }}
          >
            {trackItems.map((item, index) => (
              <div
                key={`${item.id}-${index}`}
                className="flex items-center gap-2.5 text-xs whitespace-nowrap shrink-0"
              >
                <span
                  className="font-semibold tracking-wide"
                  style={{ color: accentHex }}
                >
                  {CATEGORY_LABEL[item.category]}
                </span>
                <span className="text-slate-500" aria-hidden="true">
                  /
                </span>
                <span className="text-slate-100 font-normal">{item.message}</span>
                <span className="text-slate-600 pl-4" aria-hidden="true">
                  ·
                </span>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Resume culture ticker' : 'Pause culture ticker'}
          className="shrink-0 p-1 text-slate-300 hover:text-white rounded transition-colors cursor-pointer"
        >
          {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}
