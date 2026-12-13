import { ArrowRight, Eye, EyeOff, Lock } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { OrganizationRecord } from '../types/schema';

interface PinGateScreenProps {
  organization: OrganizationRecord;
  onAuthenticate: (pin: string) => boolean;
}

export function PinGateScreen({ organization, onAuthenticate }: PinGateScreenProps) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);

  const initials = organization.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError('Enter your team PIN passcode to unlock the workspace.');
      return;
    }
    const ok = onAuthenticate(pin.trim());
    if (!ok) {
      setError('PIN not recognized. Check your passcode and try again.');
      setPin('');
    } else {
      setError(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
        <div className="flex flex-col items-center text-center mb-8">
          {organization.logo_url && !logoError ? (
            <img
              src={organization.logo_url}
              alt={`${organization.name} logo`}
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-14 w-auto max-w-[180px] object-contain mb-4"
            />
          ) : (
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-display font-bold text-lg tracking-tight mb-4"
              style={{ backgroundColor: organization.primary_hex }}
              aria-hidden="true"
            >
              <span>{initials || 'GS'}</span>
            </div>
          )}

          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 text-balance">
            {organization.name}
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            Internal Operations Hub &amp; FlowSLA Workspace
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="front-door-pin"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Workspace PIN Passcode
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="front-door-pin"
                name="pin"
                type={showPin ? 'text' : 'password'}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError(null);
                }}
                autoFocus
                autoComplete="current-password"
                placeholder="Enter PIN passcode"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'pin-gate-error' : undefined}
                className="w-full pl-10 pr-11 py-3 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? 'Hide PIN passcode' : 'Show PIN passcode'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800 rounded-lg focus-visible:outline-2 focus-visible:outline-slate-900"
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && (
              <p
                id="pin-gate-error"
                role="alert"
                className="text-xs font-medium text-rose-600 mt-2"
              >
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 cursor-pointer"
            style={{ backgroundColor: organization.primary_hex }}
          >
            <span>Unlock Workspace</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Single front-door session</span>
          <span aria-hidden="true">·</span>
          <span>Role-adaptive access</span>
        </div>
      </div>
    </div>
  );
}
