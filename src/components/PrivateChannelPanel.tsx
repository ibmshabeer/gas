import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, Lock, ShieldAlert, X } from 'lucide-react';
import type { ThingSpeakErrorInfo } from '../types/thingspeak';
import { THINGSPEAK_CHANNEL_ID } from '../utils/thingspeak';

interface PrivateChannelPanelProps {
  error: ThingSpeakErrorInfo | null;
  activeReadKey: string;
  rememberInSession: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onApplyKey: (key: string, remember: boolean) => void;
  onClearKey: () => void;
}

export function PrivateChannelPanel({
  error,
  activeReadKey,
  rememberInSession,
  isExpanded,
  onToggleExpand,
  onApplyKey,
  onClearKey,
}: PrivateChannelPanelProps) {
  const [draftKey, setDraftKey] = useState(activeReadKey);
  const [showKey, setShowKey] = useState(false);
  const [remember, setRemember] = useState(rememberInSession);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onApplyKey(draftKey, remember);
  };

  const handleClear = () => {
    setDraftKey('');
    setRemember(false);
    onClearKey();
  };

  if (!error && !isExpanded) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-medium text-[#4A3500]">
        <span>
          Connected to ThingSpeak Channel {THINGSPEAK_CHANNEL_ID}
          {activeReadKey ? ' using a session Read API key.' : ' (public read access).'}
        </span>
        <button
          type="button"
          onClick={onToggleExpand}
          className="iot-focus inline-flex items-center gap-1.5 font-semibold text-[#D50000] underline underline-offset-2 hover:text-[#9B0000] cursor-pointer"
        >
          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
          {activeReadKey ? 'Manage Read API Key' : 'Private Channel Key'}
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="ThingSpeak Connection Alert and Private Channel Read API Key"
      className="iot-card rounded-lg p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4">
        {error && (
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldAlert
                className="h-5 w-5 text-[#D50000] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h3 className="font-display text-lg font-bold text-[#D50000]">
                  {error.title}
                </h3>
                <p className="mt-1 text-sm text-[#111111] leading-relaxed">
                  {error.message}
                </p>
                {error.kind === 'private_or_unavailable' && (
                  <p className="mt-1.5 text-xs text-[#4A3500]">
                    Option 1: In ThingSpeak, open Channel {THINGSPEAK_CHANNEL_ID}{' '}
                    &rarr; Sharing &rarr; set to Share channel view with everyone.
                    Option 2: Enter your Read API key below.
                  </p>
                )}
              </div>
            </div>
            {!isExpanded && (
              <button
                type="button"
                onClick={onToggleExpand}
                className="iot-focus shrink-0 min-h-[40px] px-4 py-2 bg-[#D50000] text-[#FFD600] font-display font-semibold text-sm rounded-md hover:bg-[#9B0000] transition-colors cursor-pointer"
              >
                Enter Read API Key
              </button>
            )}
          </div>
        )}

        {isExpanded && (
          <form
            onSubmit={handleSubmit}
            className={`${error ? 'pt-4 border-t border-[#D50000]/30' : ''}`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 text-[#111111]">
                <Lock className="h-4 w-4 text-[#D50000]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold">
                  Private Channel Read API Key
                </h3>
              </div>
              {!error && (
                <button
                  type="button"
                  onClick={onToggleExpand}
                  aria-label="Close Read API key panel"
                  className="iot-focus p-1 text-[#4A3500] hover:text-[#D50000] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <label htmlFor="thingspeak-read-key" className="sr-only">
                  ThingSpeak Read API Key
                </label>
                <input
                  id="thingspeak-read-key"
                  type={showKey ? 'text' : 'password'}
                  value={draftKey}
                  onChange={(e) => setDraftKey(e.target.value)}
                  placeholder="Paste ThingSpeak READ API key"
                  autoComplete="off"
                  spellCheck={false}
                  className="iot-focus w-full min-h-[44px] pl-3.5 pr-11 py-2 bg-[#FFFDE7] text-[#111111] placeholder:text-[#4A3500]/60 font-mono text-sm border-2 border-[#D50000] rounded-md"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  aria-label={showKey ? 'Hide Read API key' : 'Show Read API key'}
                  className="iot-focus absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#4A3500] hover:text-[#D50000] cursor-pointer"
                >
                  {showKey ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              <button
                type="submit"
                className="iot-focus min-h-[44px] px-5 py-2.5 bg-[#D50000] text-[#FFD600] font-display font-bold text-sm rounded-md hover:bg-[#9B0000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Apply Key &amp; Connect
              </button>

              {(activeReadKey || draftKey) && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="iot-focus min-h-[44px] px-4 py-2.5 bg-[#FFF59D] text-[#111111] font-display font-semibold text-sm border-2 border-[#D50000] rounded-md hover:bg-[#FFD600] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#4A3500]">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 accent-[#D50000]"
                />
                <span>Keep key for this browser tab only (sessionStorage)</span>
              </label>
              <span className="font-semibold text-[#9B0000]">
                Security note: Never enter your WRITE API key.
              </span>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
