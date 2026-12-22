import { useMemo, useState } from 'react';
import { Loader2, Table2 } from 'lucide-react';
import type { LedReading } from '../types/thingspeak';

interface LedHistoryTableProps {
  readingsNewestFirst: LedReading[];
  invalidCount: number;
  isLoading: boolean;
}

type StatusFilter = 'all' | 'on' | 'off';

export function LedHistoryTable({
  readingsNewestFirst,
  invalidCount,
  isLoading,
}: LedHistoryTableProps) {
  const [filter, setFilter] = useState<StatusFilter>('all');

  const filteredReadings = useMemo(() => {
    if (filter === 'on') {
      return readingsNewestFirst.filter((r) => r.status === 1);
    }
    if (filter === 'off') {
      return readingsNewestFirst.filter((r) => r.status === 0);
    }
    return readingsNewestFirst;
  }, [readingsNewestFirst, filter]);

  return (
    <section
      aria-label="LED History Table"
      className="iot-card rounded-lg p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
            LED History Table
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-[#4A3500]">
            Showing newest readings first (up to latest 20 entries).
            {invalidCount > 0 && (
              <span className="ml-1 font-semibold text-[#9B0000]">
                {invalidCount} null/invalid Field 1{' '}
                {invalidCount === 1 ? 'entry' : 'entries'} excluded.
              </span>
            )}
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter readings by LED status"
          className="inline-flex items-center p-1 bg-[#FFF59D] border border-[#D50000] rounded-md self-start sm:self-auto"
        >
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'on', label: 'ON Only' },
              { id: 'off', label: 'OFF Only' },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setFilter(option.id)}
              className={`iot-focus px-3 py-1.5 text-xs font-display font-bold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === option.id
                  ? 'bg-[#D50000] text-[#FFD600]'
                  : 'text-[#111111] hover:bg-[#FFD600]/60'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto border border-[#D50000] rounded-md bg-[#FFFDE7]">
        <table className="w-full min-w-[600px] text-left border-collapse">
          <thead>
            <tr className="bg-[#D50000] text-[#FFD600] font-display text-xs sm:text-sm font-bold tracking-wide">
              <th scope="col" className="py-3 px-4 w-24">
                S.No.
              </th>
              <th scope="col" className="py-3 px-4">
                Date
              </th>
              <th scope="col" className="py-3 px-4">
                Time
              </th>
              <th scope="col" className="py-3 px-4">
                LED Status
              </th>
              <th scope="col" className="py-3 px-4 text-right">
                ThingSpeak Entry ID
              </th>
            </tr>
          </thead>
          <tbody className="font-mono text-xs sm:text-sm tabular-nums text-[#111111]">
            {isLoading && readingsNewestFirst.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 px-4 text-center text-[#4A3500]">
                  <div className="inline-flex flex-col items-center gap-2">
                    <Loader2
                      className="h-6 w-6 animate-spin text-[#D50000]"
                      aria-hidden="true"
                    />
                    <span className="font-sans font-semibold">
                      Fetching readings from ThingSpeak...
                    </span>
                  </div>
                </td>
              </tr>
            ) : filteredReadings.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 px-4 text-center text-[#4A3500]">
                  <div className="inline-flex flex-col items-center gap-1.5">
                    <Table2
                      className="h-7 w-7 text-[#D50000]/70"
                      aria-hidden="true"
                    />
                    <span className="font-display text-base font-bold text-[#111111]">
                      {readingsNewestFirst.length === 0
                        ? 'Waiting for LED Data'
                        : `No ${filter.toUpperCase()} readings in the latest 20 entries`}
                    </span>
                    <span className="font-sans text-xs">
                      {readingsNewestFirst.length === 0
                        ? 'Entries from ThingSpeak Channel 3627130 will appear here newest first.'
                        : 'Select All to view every retrieved reading.'}
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              filteredReadings.map((reading, index) => {
                const isOn = reading.status === 1;
                return (
                  <tr
                    key={`${reading.entryId}-${reading.isoTimestamp}`}
                    className={`border-t border-[#D50000]/25 transition-colors hover:bg-[#FFF59D] ${
                      index % 2 === 1 ? 'bg-[#FFF9C4]/70' : 'bg-[#FFFDE7]'
                    }`}
                  >
                    <td className="py-2.5 px-4 font-semibold text-[#4A3500]">
                      {index + 1}
                    </td>
                    <td className="py-2.5 px-4">{reading.dateLabel}</td>
                    <td className="py-2.5 px-4">{reading.timeLabel}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`inline-block min-w-[68px] text-center px-2.5 py-1 text-xs font-bold rounded-sm ${
                          isOn
                            ? 'bg-[#D50000] text-[#FFD600]'
                            : 'bg-[#333333] text-[#F5F5F5]'
                        }`}
                      >
                        {isOn ? 'ON' : 'OFF'}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold">
                      #{reading.entryId}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
