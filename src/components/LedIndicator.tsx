import type { LedReading } from '../types/thingspeak';

interface LedIndicatorProps {
  latestReading: LedReading | null;
  isLoading: boolean;
  hasError: boolean;
  channelName?: string;
}

export function LedIndicator({
  latestReading,
  isLoading,
  hasError,
  channelName,
}: LedIndicatorProps) {
  const isOn = latestReading?.status === 1;
  const isOff = latestReading?.status === 0;
  const hasReading = isOn || isOff;

  const domeClass = isOn
    ? 'led-dome-on'
    : isOff
      ? 'led-dome-off'
      : 'led-dome-waiting';

  const primaryLabel = isOn
    ? 'LED ON'
    : isOff
      ? 'LED OFF'
      : isLoading
        ? 'Checking ThingSpeak...'
        : 'Waiting for LED Data';

  const secondaryStatus = isOn
    ? 'ACTIVE'
    : isOff
      ? 'INACTIVE'
      : hasError
        ? 'NO LIVE FEED'
        : 'STANDBY';

  return (
    <section
      aria-label="Live LED Status Indicator"
      className="iot-card rounded-lg p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
        <div className="text-xs sm:text-sm font-mono font-semibold text-[#4A3500] tracking-wide">
          {channelName ? `${channelName} · Field 1` : 'ESP32 DevKit V1 · Field 1 Output'}
        </div>

        {/* Central physical hardware LED bezel & optical dome */}
        <div className="my-7 sm:my-8 flex items-center justify-center relative">
          {/* Outer optical ambient halo strictly rendered only when real Field 1 === 1 */}
          <div
            aria-hidden="true"
            className="w-44 h-44 sm:w-52 sm:h-52 rounded-full led-bezel flex items-center justify-center p-4"
          >
            <div className="w-full h-full rounded-full bg-[#111111] p-2.5 flex items-center justify-center">
              <div
                role="img"
                aria-label={
                  isOn
                    ? 'LED is ON and glowing bright red'
                    : isOff
                      ? 'LED is OFF and dark grey'
                      : 'LED indicator waiting for live ThingSpeak data'
                }
                className={`relative w-full h-full rounded-full led-lens-transition ${domeClass}`}
              >
                {/* Realistic glass specular reflection */}
                <div
                  aria-hidden="true"
                  className="absolute top-[16%] left-[18%] w-[32%] h-[22%] rounded-full bg-white/35 blur-[2px] -rotate-25"
                />
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-full border ${
                    isOn ? 'border-[#FFCDD2]/60' : 'border-white/10'
                  }`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Explicit high-contrast text label (never hue-only) */}
        <div className="flex flex-col items-center gap-2">
          <h2
            className={`font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight ${
              isOn
                ? 'text-[#D50000]'
                : isOff
                  ? 'text-[#212121]'
                  : 'text-[#4A3500]'
            }`}
          >
            {primaryLabel}
          </h2>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm sm:text-base font-mono font-semibold">
            <span
              className={`px-3 py-1 rounded-sm ${
                isOn
                  ? 'bg-[#D50000] text-[#FFD600]'
                  : isOff
                    ? 'bg-[#2B2B2B] text-[#F5F5F5]'
                    : 'bg-[#616161] text-[#FFF9C4]'
              }`}
            >
              Status: {secondaryStatus}
            </span>
            {hasReading && (
              <>
                <span aria-hidden="true" className="text-[#4A3500]/50">
                  ·
                </span>
                <span className="text-[#111111] tabular-nums">
                  Field 1 = {latestReading.status}
                </span>
                <span aria-hidden="true" className="text-[#4A3500]/50">
                  ·
                </span>
                <span className="text-[#111111] tabular-nums">
                  Entry #{latestReading.entryId}
                </span>
              </>
            )}
          </div>
        </div>

        <p className="mt-4 text-xs sm:text-sm text-[#4A3500] max-w-lg leading-relaxed">
          {hasReading
            ? `Displaying actual hardware reading recorded at ${latestReading.fullDateTimeLabel}.`
            : 'The indicator reflects only verified ThingSpeak Field 1 readings (1 = ON, 0 = OFF) and does not simulate blinking.'}
        </p>
      </div>
    </section>
  );
}
