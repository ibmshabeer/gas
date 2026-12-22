export type LedBinaryValue = 0 | 1;

export interface ThingSpeakChannel {
  id: number;
  name?: string;
  description?: string;
  field1?: string;
  created_at?: string;
  updated_at?: string;
  last_entry_id?: number | null;
}

export interface ThingSpeakFeedRaw {
  created_at: string;
  entry_id: number;
  field1?: string | number | null;
}

export interface ThingSpeakApiResponse {
  channel: ThingSpeakChannel;
  feeds: ThingSpeakFeedRaw[];
}

export interface LedReading {
  entryId: number;
  status: LedBinaryValue;
  rawValue: string | number | null | undefined;
  isoTimestamp: string;
  timestampMs: number;
  dateLabel: string;
  timeLabel: string;
  shortTimeLabel: string;
  fullDateTimeLabel: string;
}

export type ConnectionState =
  | 'connecting'
  | 'connected'
  | 'error'
  | 'private_or_unavailable';

export interface ThingSpeakErrorInfo {
  kind: 'private_or_unavailable' | 'auth' | 'rate_limit' | 'network' | 'timeout' | 'invalid_response' | 'http';
  title: string;
  message: string;
  httpStatus?: number;
}
