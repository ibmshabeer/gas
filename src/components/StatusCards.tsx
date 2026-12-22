import type { LedReading } from '../types/thingspeak';

interface StatusCardsProps {
  latestReading: LedReading | null;
  totalOn: number;
  totalOff: number;
  rawFeedCount: number;
  hasConnected: boolean;
}

export function StatusCards({
  latestReading,
  totalOn,
  totalOff,
  rawFeedCount,
  hasConnected,
}: StatusCardsProps) {
  const currentStatusText =
    latestReading === null ? '--' : latestReading.status === 1 ? 'ON' : 'OFF';

  const currentStatusSubtext =
    latestReading === null
      ? 'Waiting for LED Data'
      : latestReading.status === 1
        ? 'Field 1 = 1 · Active'
        : 'Field 1 = 0 · Inactive';

  return (
    <section
      aria-label="Dashboard Status Summary Cards"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
    >
      {/* 1. CURRENT LED STATUS */}
      <article className="iot-card iot-card-interactive rounded-lg p-5 flex flex-col justify-between min-h-[136px]">
        <h3 className="font-display text-xs font-bold tracking-wider text-[#4A3500]">
          CURRENT LED STATUS
        </h3>
        <div
          className={`mt-3 font-display text-4xl font-bold tabular-nums leading-none ${
            latestReading?.status === 1
              ? 'text-[#D50000]'
              : latestReading?.status === 0
                ? 'text-[#212121]'
                : 'text-[#4A3500]'
          }`}
        >
          {currentStatusText}
        </div>
        <p className="mt-2 text-xs font-mono text-[#4A3500]">
          {currentStatusSubtext}
        </p>
      </article>

      {/* 2. TOTAL ON READINGS */}
      <article className="iot-card iot-card-interactive rounded-lg p-5 flex flex-col justify-between min-h-[136px]">
        <h3 className="font-display text-xs font-bold tracking-wider text-[#4A3500]">
          TOTAL ON READINGS
        </h3>
        <div className="mt-3 font-mono text-4xl font-bold tabular-nums leading-none text-[#D50000]">
          {hasConnected ? totalOn : '--'}
        </div>
        <p className="mt-2 text-xs font-mono text-[#4A3500]">
          {hasConnected
            ? `Out of ${totalOn + totalOff} valid readings`
            : 'From latest 20 readings'}
        </p>
      </article>

      {/* 3. TOTAL OFF READINGS */}
      <article className="iot-card iot-card-interactive rounded-lg p-5 flex flex-col justify-between min-h-[136px]">
        <h3 className="font-display text-xs font-bold tracking-wider text-[#4A3500]">
          TOTAL OFF READINGS
        </h3>
        <div className="mt-3 font-mono text-4xl font-bold tabular-nums leading-none text-[#212121]">
          {hasConnected ? totalOff : '--'}
        </div>
        <p className="mt-2 text-xs font-mono text-[#4A3500]">
          {hasConnected
            ? `${rawFeedCount} raw feeds fetched`
            : 'From latest 20 readings'}
        </p>
      </article>

      {/* 4. LAST UPDATED */}
      <article className="iot-card iot-card-interactive rounded-lg p-5 flex flex-col justify-between min-h-[136px]">
        <h3 className="font-display text-xs font-bold tracking-wider text-[#4A3500]">
          LAST UPDATED
        </h3>
        <div className="mt-3">
          {latestReading ? (
            <>
              <div className="font-mono text-2xl font-bold tabular-nums leading-tight text-[#111111]">
                {latestReading.timeLabel}
              </div>
              <div className="mt-1 text-xs font-mono text-[#4A3500] tabular-nums">
                {latestReading.dateLabel} · Entry #{latestReading.entryId}
              </div>
            </>
          ) : (
            <>
              <div className="font-display text-xl font-bold text-[#4A3500]">
                Waiting for LED Data
              </div>
              <div className="mt-1 text-xs font-mono text-[#4A3500]">
                No ThingSpeak timestamp yet
              </div>
            </>
          )}
        </div>
      </article>
    </section>
  );
}
