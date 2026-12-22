import { ArrowRight, CheckCircle2, Clock, Cloud, Cpu, Globe, Wifi, XCircle } from 'lucide-react';
import type { ConnectionState, LedReading } from '../types/thingspeak';
import { getDisplayEndpoint } from '../utils/thingspeak';

interface ConnectionStatusPanelProps {
  connectionState: ConnectionState;
  websiteApiConnected: boolean;
  httpStatusCode: number | null;
  lastSuccessfulFetchLabel: string | null;
  latestReading: LedReading | null;
}

export function ConnectionStatusPanel({
  connectionState,
  websiteApiConnected,
  httpStatusCode,
  lastSuccessfulFetchLabel,
  latestReading,
}: ConnectionStatusPanelProps) {
  const isConnected = connectionState === 'connected';
  const isConnecting = connectionState === 'connecting';

  const statusRows = [
    {
      label: 'ThingSpeak Cloud Connection',
      value: isConnected
        ? 'Connected'
        : isConnecting
          ? 'Checking...'
          : connectionState === 'private_or_unavailable'
            ? 'Restricted / Read Key Needed'
            : 'Not Connected',
      detail:
        httpStatusCode !== null ? `HTTP ${httpStatusCode}` : 'Awaiting response',
      ok: isConnected,
      pending: isConnecting,
    },
    {
      label: 'Website API Connection',
      value: websiteApiConnected
        ? 'Active (Live JSON Verified)'
        : isConnecting
          ? 'Requesting...'
          : 'Unavailable',
      detail: getDisplayEndpoint(),
      ok: websiteApiConnected,
      pending: isConnecting,
      monoDetail: true,
    },
    {
      label: 'Last Successful Data Retrieval',
      value: lastSuccessfulFetchLabel ?? 'No successful fetch yet',
      detail: isConnected
        ? 'Auto-refreshing every 15 seconds'
        : 'Will update on next valid response',
      ok: Boolean(lastSuccessfulFetchLabel) && isConnected,
      pending: isConnecting && !lastSuccessfulFetchLabel,
    },
    {
      label: 'Current LED Status',
      value:
        latestReading === null
          ? 'Waiting for LED Data'
          : latestReading.status === 1
            ? 'ON (Active)'
            : 'OFF (Inactive)',
      detail:
        latestReading !== null
          ? `Field 1 = ${latestReading.status} · Entry #${latestReading.entryId}`
          : 'No valid Field 1 value received',
      ok: latestReading !== null,
      pending: isConnecting && latestReading === null,
    },
  ];

  const flowNodes = [
    { title: 'ESP32 DevKit V1', sub: 'LED GPIO Output', icon: Cpu, verified: latestReading !== null },
    { title: 'Wi-Fi Link', sub: 'Internet Uplink', icon: Wifi, verified: latestReading !== null },
    { title: 'ThingSpeak Cloud', sub: 'Channel 3627130', icon: Cloud, verified: isConnected },
    { title: 'Web Dashboard', sub: '15s Live Poll', icon: Globe, verified: websiteApiConnected },
  ];

  return (
    <section
      aria-label="Wi-Fi and Cloud Status"
      className="iot-card rounded-lg p-5 sm:p-6"
    >
      <div className="mb-5">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
          Wi-Fi and Cloud Status
        </h2>
        <p className="mt-0.5 text-xs sm:text-sm text-[#4A3500]">
          Live diagnostics reflect only actual responses received from ThingSpeak.
        </p>
      </div>

      {/* Hardware-to-Web Data Flow Banner */}
      <div className="mb-6 pb-5 border-b border-[#D50000]/30">
        <div className="text-xs font-display font-bold tracking-wider text-[#4A3500] mb-3">
          SYSTEM DATA FLOW
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] gap-2.5 md:gap-2 items-center">
          {flowNodes.map((node, index) => {
            const IconComponent = node.icon;
            return (
              <div key={node.title} className="contents">
                <div className="flex items-center gap-3 px-3.5 py-3 bg-[#FFF59D] border border-[#D50000] rounded-md">
                  <div
                    className={`h-9 w-9 rounded-sm flex items-center justify-center shrink-0 ${
                      node.verified
                        ? 'bg-[#D50000] text-[#FFD600]'
                        : 'bg-[#424242] text-[#FFF9C4]'
                    }`}
                  >
                    <IconComponent className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-[#111111] truncate">
                      {node.title}
                    </div>
                    <div className="text-[11px] font-mono text-[#4A3500] truncate">
                      {node.sub}
                    </div>
                  </div>
                </div>
                {index < flowNodes.length - 1 && (
                  <div className="hidden md:flex items-center justify-center text-[#D50000]">
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Status rows */}
      <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
        {statusRows.map((row) => (
          <div
            key={row.label}
            className="flex items-start justify-between gap-3 py-2.5 border-b border-[#D50000]/20"
          >
            <div className="min-w-0">
              <dt className="text-xs font-display font-bold tracking-wide text-[#4A3500]">
                {row.label}
              </dt>
              <dd className="mt-1 font-display text-base font-bold text-[#111111] break-words">
                {row.value}
              </dd>
              <div
                className={`mt-0.5 text-[11px] text-[#4A3500] break-all ${
                  row.monoDetail ? 'font-mono' : 'font-mono tabular-nums'
                }`}
              >
                {row.detail}
              </div>
            </div>

            <div className="shrink-0 mt-1">
              {row.ok ? (
                <span className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono font-bold bg-[#D50000] text-[#FFD600] rounded-sm">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  OK
                </span>
              ) : row.pending ? (
                <span className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono font-bold bg-[#4A3500] text-[#FFF9C4] rounded-sm">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  WAIT
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono font-bold bg-[#333333] text-[#F5F5F5] rounded-sm">
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  OFFLINE
                </span>
              )}
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
