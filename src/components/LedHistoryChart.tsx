import { useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Loader2 } from 'lucide-react';
import type { LedReading } from '../types/thingspeak';

interface LedHistoryChartProps {
  readings: LedReading[];
  isLoading: boolean;
}

interface ChartDatum extends LedReading {
  axisLabel: string;
}

interface TooltipPayloadItem {
  payload?: ChartDatum;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}

function CustomChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) {
    return null;
  }

  const point = payload[0].payload;
  const isOn = point.status === 1;

  return (
    <div className="bg-[#FFF9C4] border-2 border-[#D50000] rounded-md px-3.5 py-2.5 shadow-md text-xs font-mono text-[#111111]">
      <div className="flex items-center justify-between gap-4 mb-1">
        <span className="font-bold text-[#4A3500]">Entry #{point.entryId}</span>
        <span
          className={`px-1.5 py-0.5 font-bold rounded-sm ${
            isOn ? 'bg-[#D50000] text-[#FFD600]' : 'bg-[#2B2B2B] text-[#F5F5F5]'
          }`}
        >
          {isOn ? 'ON (1)' : 'OFF (0)'}
        </span>
      </div>
      <div className="tabular-nums">{point.dateLabel}</div>
      <div className="tabular-nums text-[#4A3500]">{point.timeLabel}</div>
    </div>
  );
}

export function LedHistoryChart({ readings, isLoading }: LedHistoryChartProps) {
  const [curveMode, setCurveMode] = useState<'stepAfter' | 'linear'>('stepAfter');

  const chartData: ChartDatum[] = readings.map((reading) => ({
    ...reading,
    axisLabel: reading.shortTimeLabel,
  }));

  return (
    <section
      aria-label="LED Blinking History Graph"
      className="iot-card rounded-lg p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
            LED Blinking History Graph
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-[#4A3500]">
            Latest {readings.length > 0 ? readings.length : 'up to 20'} verified
            ThingSpeak readings &middot; 1 = LED ON &middot; 0 = LED OFF
          </p>
        </div>

        <div
          role="group"
          aria-label="Chart line style"
          className="inline-flex items-center p-1 bg-[#FFF59D] border border-[#D50000] rounded-md self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => setCurveMode('stepAfter')}
            className={`iot-focus px-3 py-1.5 text-xs font-display font-bold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              curveMode === 'stepAfter'
                ? 'bg-[#D50000] text-[#FFD600]'
                : 'text-[#111111] hover:bg-[#FFD600]/60'
            }`}
          >
            Digital Step
          </button>
          <button
            type="button"
            onClick={() => setCurveMode('linear')}
            className={`iot-focus px-3 py-1.5 text-xs font-display font-bold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              curveMode === 'linear'
                ? 'bg-[#D50000] text-[#FFD600]'
                : 'text-[#111111] hover:bg-[#FFD600]/60'
            }`}
          >
            Linear
          </button>
        </div>
      </div>

      {/* Yellow chart plotting frame */}
      <div className="w-full h-[300px] sm:h-[340px] bg-[#FFF59D] border border-[#D50000]/60 rounded-md p-2 sm:p-4">
        {isLoading && chartData.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#4A3500]">
            <Loader2
              className="h-7 w-7 animate-spin text-[#D50000]"
              aria-hidden="true"
            />
            <span className="font-display text-base font-semibold">
              Loading ThingSpeak History...
            </span>
          </div>
        ) : chartData.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-center px-4 text-[#4A3500]">
            <Activity className="h-8 w-8 text-[#D50000]/70" aria-hidden="true" />
            <span className="font-display text-lg font-bold text-[#111111]">
              Waiting for LED Data
            </span>
            <span className="text-xs sm:text-sm max-w-md">
              The live line chart will populate automatically once ThingSpeak
              Channel 3627130 returns valid Field 1 readings.
            </span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 18, right: 20, left: 4, bottom: 20 }}
            >
              <CartesianGrid
                stroke="#D50000"
                strokeOpacity={0.2}
                strokeDasharray="4 4"
                vertical={true}
              />
              <XAxis
                dataKey="axisLabel"
                stroke="#111111"
                tick={{
                  fill: '#111111',
                  fontSize: 11,
                  fontFamily: 'JetBrains Mono, monospace',
                }}
                tickLine={{ stroke: '#D50000' }}
                axisLine={{ stroke: '#D50000', strokeWidth: 1.5 }}
                minTickGap={24}
                label={{
                  value: 'Date & Time',
                  position: 'insideBottom',
                  offset: -12,
                  fill: '#4A3500',
                  fontSize: 11,
                  fontFamily: 'Chakra Petch, sans-serif',
                  fontWeight: 700,
                }}
              />
              <YAxis
                domain={[-0.15, 1.15]}
                ticks={[0, 1]}
                width={56}
                stroke="#111111"
                tickFormatter={(value: number) =>
                  value === 1 ? '1 ON' : value === 0 ? '0 OFF' : ''
                }
                tick={{
                  fill: '#111111',
                  fontSize: 11,
                  fontFamily: 'JetBrains Mono, monospace',
                  fontWeight: 600,
                }}
                tickLine={{ stroke: '#D50000' }}
                axisLine={{ stroke: '#D50000', strokeWidth: 1.5 }}
              />
              <Tooltip content={<CustomChartTooltip />} />
              <Line
                type={curveMode}
                dataKey="status"
                name="LED Status"
                stroke="#D50000"
                strokeWidth={3}
                isAnimationActive={false}
                dot={{
                  r: 4.5,
                  fill: '#D50000',
                  stroke: '#FFF9C4',
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 7,
                  fill: '#FF1744',
                  stroke: '#111111',
                  strokeWidth: 2,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
