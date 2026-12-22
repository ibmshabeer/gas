import { useEffect, useState } from 'react';
import { ConnectionStatusPanel } from './components/ConnectionStatusPanel';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LedHistoryChart } from './components/LedHistoryChart';
import { LedHistoryTable } from './components/LedHistoryTable';
import { LedIndicator } from './components/LedIndicator';
import { PrivateChannelPanel } from './components/PrivateChannelPanel';
import { StatusCards } from './components/StatusCards';
import { useThingSpeak } from './hooks/useThingSpeak';

export default function App() {
  const {
    connectionState,
    websiteApiConnected,
    isLoading,
    isRefreshing,
    error,
    httpStatusCode,
    channel,
    readingsChronological,
    readingsNewestFirst,
    latestReading,
    totalOn,
    totalOff,
    invalidCount,
    rawFeedCount,
    lastSuccessfulFetchLabel,
    secondsUntilRefresh,
    readApiKey,
    rememberInSession,
    applyReadApiKey,
    clearReadApiKey,
    refreshNow,
  } = useThingSpeak();

  const [keyPanelExpanded, setKeyPanelExpanded] = useState(false);

  // Automatically open the Read API key form if ThingSpeak indicates private/restricted access
  useEffect(() => {
    if (error?.kind === 'private_or_unavailable' || error?.kind === 'auth') {
      setKeyPanelExpanded(true);
    }
  }, [error]);

  const headerLastUpdated =
    latestReading?.fullDateTimeLabel ?? lastSuccessfulFetchLabel;

  return (
    <div className="min-h-screen flex flex-col iot-canvas-bg text-[#111111]">
      <Header
        connectionState={connectionState}
        lastUpdatedLabel={headerLastUpdated}
        secondsUntilRefresh={secondsUntilRefresh}
        isBusy={isLoading || isRefreshing}
        onRefresh={refreshNow}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <PrivateChannelPanel
          error={error}
          activeReadKey={readApiKey}
          rememberInSession={rememberInSession}
          isExpanded={keyPanelExpanded}
          onToggleExpand={() => setKeyPanelExpanded((prev) => !prev)}
          onApplyKey={(key, remember) => {
            if (key.trim() === readApiKey && remember === rememberInSession) {
              refreshNow();
            } else {
              applyReadApiKey(key, remember);
            }
          }}
          onClearKey={clearReadApiKey}
        />

        <LedIndicator
          latestReading={latestReading}
          isLoading={isLoading}
          hasError={Boolean(error)}
          channelName={channel?.name}
        />

        <StatusCards
          latestReading={latestReading}
          totalOn={totalOn}
          totalOff={totalOff}
          rawFeedCount={rawFeedCount}
          hasConnected={connectionState === 'connected'}
        />

        <LedHistoryChart
          readings={readingsChronological}
          isLoading={isLoading}
        />

        <LedHistoryTable
          readingsNewestFirst={readingsNewestFirst}
          invalidCount={invalidCount}
          isLoading={isLoading}
        />

        <ConnectionStatusPanel
          connectionState={connectionState}
          websiteApiConnected={websiteApiConnected}
          httpStatusCode={httpStatusCode}
          lastSuccessfulFetchLabel={lastSuccessfulFetchLabel}
          latestReading={latestReading}
        />
      </main>

      <Footer />
    </div>
  );
}
