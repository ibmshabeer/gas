import { RefreshCw } from 'lucide-react';
import type { ConnectionState } from '../types/thingspeak';
import { THINGSPEAK_CHANNEL_ID } from '../utils/thingspeak';

interface HeaderProps {
  connectionState: ConnectionState;
  lastUpdatedLabel: string | null;
  secondsUntilRefresh: number;
  isBusy: boolean;
  onRefresh: () => void;
}

export function Header({
  connectionState,
  lastUpdatedLabel,
  secondsUntilRefresh,
  isBusy,
  onRefresh,
}: HeaderProps) {
  const cloudStatusText =
    connectionState === 'connected'
      ? 'Cloud Connected'
      : connectionState === 'connecting'
        ? 'Connecting to Cloud'
        : connectionState === 'private_or_unavailable'
          ? 'Read Key Required'
          : 'Connection Failed';

  return (
    <header className="w-full bg-[#D50000] text-[#FFD600] border-b-4 border-[#111111]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <h1
              className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-bold tracking-tight leading-tight text-[#FFD600]"
              style={{ textWrap: 'balance' }}
            >
              SMART IoT LED BLINKING MONITORING SYSTEM
            </h1>
            <p className="mt-1.5 text-sm sm:text-base font-medium text-[#FFF59D]">
              Real-Time LED Monitoring Using ESP32 and ThingSpeak.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-[13px] font-mono tabular-nums text-[#FFF9C4]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#FFD600]">
                <span
                  aria-hidden="true"
                  className={`inline-block h-2 w-2 rounded-full ${
                    connectionState === 'connected'
                      ? 'bg-[#FFD600]'
                      : connectionState === 'connecting'
                        ? 'bg-[#FFF59D]/70'
                        : 'bg-[#111111]'
                  }`}
                />
                {cloudStatusText}
              </span>
              <span aria-hidden="true" className="text-[#FFD600]/60">
                /
              </span>
              <span>Channel {THINGSPEAK_CHANNEL_ID}</span>
              <span aria-hidden="true" className="text-[#FFD600]/60">
                /
              </span>
              <span>
                Last Updated:{' '}
                <strong className="text-[#FFD600]">
                  {lastUpdatedLabel ?? 'Waiting for LED Data'}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline font-mono tabular-nums text-xs text-[#FFF9C4] whitespace-nowrap">
              Next sync in {secondsUntilRefresh}s
            </span>
            <button
              type="button"
              onClick={onRefresh}
              disabled={isBusy}
              className="iot-focus-light inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#FFD600] text-[#111111] font-display font-bold text-sm tracking-wide border-2 border-[#111111] rounded-md transition-colors hover:bg-[#FFF59D] active:bg-[#FFC400] disabled:opacity-70 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw
                className={`h-4 w-4 ${isBusy ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {isBusy ? 'Refreshing...' : 'Refresh Now'}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
