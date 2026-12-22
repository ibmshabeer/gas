import type {
  LedBinaryValue,
  LedReading,
  ThingSpeakErrorInfo,
  ThingSpeakFeedRaw,
} from '../types/thingspeak';

export const THINGSPEAK_CHANNEL_ID = '3627130';
export const THINGSPEAK_RESULTS_LIMIT = 20;
export const AUTO_REFRESH_SECONDS = 15;
export const READ_API_KEY_SESSION_STORAGE = 'thingspeak_led_read_key_session';

export function buildThingSpeakUrl(readApiKey?: string): string {
  const base = `https://api.thingspeak.com/channels/${THINGSPEAK_CHANNEL_ID}/feeds.json?results=${THINGSPEAK_RESULTS_LIMIT}`;
  const trimmedKey = readApiKey?.trim();
  if (!trimmedKey) {
    return base;
  }
  return `${base}&api_key=${encodeURIComponent(trimmedKey)}`;
}

export function getDisplayEndpoint(): string {
  return `https://api.thingspeak.com/channels/${THINGSPEAK_CHANNEL_ID}/feeds.json?results=${THINGSPEAK_RESULTS_LIMIT}`;
}

/**
 * Strictly parses ThingSpeak Field 1 into binary LED state (1 = ON, 0 = OFF).
 * Returns null for missing, empty, non-numeric, or out-of-range values.
 */
export function parseLedField(
  rawValue: string | number | null | undefined,
): LedBinaryValue | null {
  if (rawValue === null || rawValue === undefined) {
    return null;
  }
  const normalized = String(rawValue).trim();
  if (normalized === '') {
    return null;
  }
  if (normalized === '1' || normalized === '1.0' || normalized === '1.00') {
    return 1;
  }
  if (normalized === '0' || normalized === '0.0' || normalized === '0.00') {
    return 0;
  }
  const parsed = Number(normalized);
  if (Number.isFinite(parsed)) {
    if (parsed === 1) return 1;
    if (parsed === 0) return 0;
  }
  return null;
}

export function formatTimestampParts(isoString: string): {
  timestampMs: number;
  dateLabel: string;
  timeLabel: string;
  shortTimeLabel: string;
  fullDateTimeLabel: string;
} | null {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const dateLabel = new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(date);

  const timeLabel = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);

  const shortTimeLabel = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);

  return {
    timestampMs: date.getTime(),
    dateLabel,
    timeLabel,
    shortTimeLabel,
    fullDateTimeLabel: `${dateLabel}, ${timeLabel}`,
  };
}

export function parseFeeds(rawFeeds: ThingSpeakFeedRaw[]): {
  validReadings: LedReading[];
  invalidCount: number;
  rawCount: number;
} {
  const validReadings: LedReading[] = [];
  let invalidCount = 0;

  for (const feed of rawFeeds) {
    if (!feed || typeof feed !== 'object') {
      invalidCount += 1;
      continue;
    }

    const status = parseLedField(feed.field1);
    const formatted = formatTimestampParts(feed.created_at);
    const entryId = Number(feed.entry_id);

    if (status === null || !formatted || !Number.isFinite(entryId)) {
      invalidCount += 1;
      continue;
    }

    validReadings.push({
      entryId,
      status,
      rawValue: feed.field1,
      isoTimestamp: feed.created_at,
      timestampMs: formatted.timestampMs,
      dateLabel: formatted.dateLabel,
      timeLabel: formatted.timeLabel,
      shortTimeLabel: formatted.shortTimeLabel,
      fullDateTimeLabel: formatted.fullDateTimeLabel,
    });
  }

  // Sort strictly ascending by timestamp / entryId so downstream consumers can slice reliably
  validReadings.sort((a, b) => {
    if (a.timestampMs !== b.timestampMs) {
      return a.timestampMs - b.timestampMs;
    }
    return a.entryId - b.entryId;
  });

  return {
    validReadings,
    invalidCount,
    rawCount: rawFeeds.length,
  };
}

export function buildThingSpeakHttpError(
  httpStatus: number,
  responseBody: string,
  hasReadKey: boolean,
): ThingSpeakErrorInfo {
  const trimmed = responseBody.trim();

  if (httpStatus === 400 && trimmed === '-1') {
    if (hasReadKey) {
      return {
        kind: 'auth',
        httpStatus,
        title: 'Read API Key Rejected',
        message:
          'ThingSpeak returned -1 for Channel 3627130. Confirm the Channel ID and verify you entered the Read API key (not the Write API key).',
      };
    }
    return {
      kind: 'private_or_unavailable',
      httpStatus,
      title: 'Channel Access Restricted',
      message:
        'ThingSpeak returned -1 for Channel 3627130. This channel is either private (requires a Read API key) or not yet available.',
    };
  }

  if (httpStatus === 401 || httpStatus === 403) {
    return {
      kind: 'auth',
      httpStatus,
      title: 'Unauthorized Request',
      message:
        'ThingSpeak denied access to Channel 3627130. Enter a valid Read API key to access this private channel.',
    };
  }

  if (httpStatus === 429) {
    return {
      kind: 'rate_limit',
      httpStatus,
      title: 'ThingSpeak Rate Limit Reached',
      message:
        'Too many requests were sent to ThingSpeak. Wait a moment before refreshing again.',
    };
  }

  return {
    kind: 'http',
    httpStatus,
    title: `ThingSpeak Error (HTTP ${httpStatus})`,
    message:
      trimmed && trimmed.length < 160
        ? `Unable to retrieve LED data: ${trimmed}`
        : 'Unable to retrieve LED data from ThingSpeak right now.',
  };
}
