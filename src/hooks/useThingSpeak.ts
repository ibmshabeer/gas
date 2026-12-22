import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ConnectionState,
  LedReading,
  ThingSpeakApiResponse,
  ThingSpeakChannel,
  ThingSpeakErrorInfo,
} from '../types/thingspeak';
import {
  AUTO_REFRESH_SECONDS,
  READ_API_KEY_SESSION_STORAGE,
  buildThingSpeakHttpError,
  buildThingSpeakUrl,
  formatTimestampParts,
  parseFeeds,
} from '../utils/thingspeak';

function readInitialSessionKey(): { key: string; remember: boolean } {
  try {
    const saved = window.sessionStorage.getItem(READ_API_KEY_SESSION_STORAGE);
    if (saved) {
      return { key: saved, remember: true };
    }
  } catch {
    // sessionStorage may be blocked in restricted contexts
  }
  return { key: '', remember: false };
}

export interface UseThingSpeakResult {
  connectionState: ConnectionState;
  websiteApiConnected: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  error: ThingSpeakErrorInfo | null;
  httpStatusCode: number | null;
  channel: ThingSpeakChannel | null;
  readingsChronological: LedReading[];
  readingsNewestFirst: LedReading[];
  latestReading: LedReading | null;
  totalOn: number;
  totalOff: number;
  invalidCount: number;
  rawFeedCount: number;
  lastSuccessfulFetchLabel: string | null;
  lastSuccessfulFetchIso: string | null;
  secondsUntilRefresh: number;
  readApiKey: string;
  rememberInSession: boolean;
  applyReadApiKey: (key: string, remember: boolean) => void;
  clearReadApiKey: () => void;
  refreshNow: () => void;
}

export function useThingSpeak(): UseThingSpeakResult {
  const initialKeyState = useMemo(() => readInitialSessionKey(), []);
  const [readApiKey, setReadApiKey] = useState<string>(initialKeyState.key);
  const [rememberInSession, setRememberInSession] = useState<boolean>(
    initialKeyState.remember,
  );

  const [connectionState, setConnectionState] =
    useState<ConnectionState>('connecting');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<ThingSpeakErrorInfo | null>(null);
  const [httpStatusCode, setHttpStatusCode] = useState<number | null>(null);
  const [channel, setChannel] = useState<ThingSpeakChannel | null>(null);
  const [readingsChronological, setReadingsChronological] = useState<
    LedReading[]
  >([]);
  const [invalidCount, setInvalidCount] = useState<number>(0);
  const [rawFeedCount, setRawFeedCount] = useState<number>(0);
  const [lastSuccessfulFetchIso, setLastSuccessfulFetchIso] = useState<
    string | null
  >(null);
  const [lastSuccessfulFetchLabel, setLastSuccessfulFetchLabel] = useState<
    string | null
  >(null);
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState<number>(
    AUTO_REFRESH_SECONDS,
  );

  const activeRequestId = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const hasLoadedOnceRef = useRef(false);

  const fetchData = useCallback(
    async (manualTrigger: boolean) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const requestId = activeRequestId.current + 1;
      activeRequestId.current = requestId;

      if (manualTrigger || !hasLoadedOnceRef.current) {
        if (hasLoadedOnceRef.current) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
          setConnectionState('connecting');
        }
      } else {
        setIsRefreshing(true);
      }

      setSecondsUntilRefresh(AUTO_REFRESH_SECONDS);

      const timeoutHandle = window.setTimeout(() => {
        controller.abort();
      }, 10000);

      try {
        const url = buildThingSpeakUrl(readApiKey);
        const response = await fetch(url, {
          method: 'GET',
          cache: 'no-store',
          signal: controller.signal,
          headers: {
            Accept: 'application/json',
          },
        });

        if (requestId !== activeRequestId.current) {
          return;
        }

        setHttpStatusCode(response.status);

        if (!response.ok) {
          const errorBody = await response.text().catch(() => '');
          const mappedError = buildThingSpeakHttpError(
            response.status,
            errorBody,
            Boolean(readApiKey.trim()),
          );
          setError(mappedError);
          setConnectionState(
            mappedError.kind === 'private_or_unavailable' ||
              mappedError.kind === 'auth'
              ? 'private_or_unavailable'
              : 'error',
          );
          hasLoadedOnceRef.current = true;
          return;
        }

        let payload: unknown;
        try {
          payload = await response.json();
        } catch {
          setError({
            kind: 'invalid_response',
            httpStatus: response.status,
            title: 'Invalid ThingSpeak Response',
            message:
              'ThingSpeak returned a response that could not be parsed as JSON.',
          });
          setConnectionState('error');
          hasLoadedOnceRef.current = true;
          return;
        }

        if (
          !payload ||
          typeof payload !== 'object' ||
          !('feeds' in payload) ||
          !Array.isArray((payload as ThingSpeakApiResponse).feeds)
        ) {
          setError({
            kind: 'invalid_response',
            httpStatus: response.status,
            title: 'Unexpected Data Format',
            message:
              'The ThingSpeak JSON response did not include a valid feeds array.',
          });
          setConnectionState('error');
          hasLoadedOnceRef.current = true;
          return;
        }

        const typedPayload = payload as ThingSpeakApiResponse;
        const parsed = parseFeeds(typedPayload.feeds);

        const nowIso = new Date().toISOString();
        const nowFormatted = formatTimestampParts(nowIso);

        setChannel(typedPayload.channel ?? null);
        setReadingsChronological(parsed.validReadings);
        setInvalidCount(parsed.invalidCount);
        setRawFeedCount(parsed.rawCount);
        setError(null);
        setConnectionState('connected');
        setLastSuccessfulFetchIso(nowIso);
        setLastSuccessfulFetchLabel(nowFormatted?.fullDateTimeLabel ?? null);
        hasLoadedOnceRef.current = true;
      } catch (err) {
        if (requestId !== activeRequestId.current) {
          return;
        }
        const isAbort =
          err instanceof DOMException && err.name === 'AbortError';
        setHttpStatusCode(null);
        setConnectionState('error');
        setError(
          isAbort
            ? {
                kind: 'timeout',
                title: 'Connection Timed Out',
                message:
                  'ThingSpeak did not respond within 10 seconds. Check your internet connection and retry.',
              }
            : {
                kind: 'network',
                title: 'Network Connection Problem',
                message: navigator.onLine
                  ? 'Could not reach api.thingspeak.com. Verify your network allows access to ThingSpeak.'
                  : 'Your device appears to be offline. Reconnect to the internet to resume live LED updates.',
              },
        );
        hasLoadedOnceRef.current = true;
      } finally {
        window.clearTimeout(timeoutHandle);
        if (requestId === activeRequestId.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [readApiKey],
  );

  // Initial fetch & re-fetch whenever Read API key changes
  useEffect(() => {
    void fetchData(false);
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchData]);

  // 1-second tick for countdown & automatic 15-second ThingSpeak polling
  useEffect(() => {
    const interval = window.setInterval(() => {
      setSecondsUntilRefresh((prev) => {
        if (prev <= 1) {
          void fetchData(false);
          return AUTO_REFRESH_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [fetchData]);

  // Re-fetch immediately when browser comes back online
  useEffect(() => {
    const handleOnline = () => {
      void fetchData(true);
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [fetchData]);

  const applyReadApiKey = useCallback((key: string, remember: boolean) => {
    const cleaned = key.trim();
    setReadApiKey(cleaned);
    setRememberInSession(remember);
    // Clear previous readings if key changes so stale readings never masquerade as new channel data
    setReadingsChronological([]);
    setChannel(null);
    setInvalidCount(0);
    setRawFeedCount(0);
    setLastSuccessfulFetchIso(null);
    setLastSuccessfulFetchLabel(null);
    hasLoadedOnceRef.current = false;

    try {
      if (remember && cleaned) {
        window.sessionStorage.setItem(READ_API_KEY_SESSION_STORAGE, cleaned);
      } else {
        window.sessionStorage.removeItem(READ_API_KEY_SESSION_STORAGE);
      }
    } catch {
      // Ignore storage errors safely
    }
  }, []);

  const clearReadApiKey = useCallback(() => {
    applyReadApiKey('', false);
  }, [applyReadApiKey]);

  const refreshNow = useCallback(() => {
    void fetchData(true);
  }, [fetchData]);

  const readingsNewestFirst = useMemo(
    () => [...readingsChronological].reverse(),
    [readingsChronological],
  );

  const latestReading = useMemo(
    () =>
      readingsChronological.length > 0
        ? readingsChronological[readingsChronological.length - 1]
        : null,
    [readingsChronological],
  );

  const { totalOn, totalOff } = useMemo(() => {
    let onCount = 0;
    let offCount = 0;
    for (const item of readingsChronological) {
      if (item.status === 1) onCount += 1;
      if (item.status === 0) offCount += 1;
    }
    return { totalOn: onCount, totalOff: offCount };
  }, [readingsChronological]);

  return {
    connectionState,
    websiteApiConnected: connectionState === 'connected',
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
    lastSuccessfulFetchIso,
    secondsUntilRefresh,
    readApiKey,
    rememberInSession,
    applyReadApiKey,
    clearReadApiKey,
    refreshNow,
  };
}
