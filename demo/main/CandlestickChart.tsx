import { useState } from 'react';
import { CandlestickChart, LiquidGauge, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 400 };

export default function CandlestickChartSection() {
  const [candle, setCandle] = useState<number | null>(null);
  const candleData = [
    { label: 'Mon', open: 100, high: 112, low: 96, close: 108 },
    { label: 'Tue', open: 108, high: 118, low: 104, close: 105 },
    { label: 'Wed', open: 105, high: 109, low: 92, close: 95 },
    { label: 'Thu', open: 95, high: 106, low: 94, close: 104 },
    { label: 'Fri', open: 104, high: 120, low: 103, close: 117 },
    { label: 'Sat', open: 117, high: 121, low: 110, close: 117 },
  ];
  return (
    <section className="demo-section">
      <h2>Candlestick chart</h2>
      <Window title="Price movement">
        <div className="demo-stack">
          <CandlestickChart
            aria-label="Price movement"
            data={candleData}
            value={candle}
            onValueChange={setCandle}
          />
          <span>Chosen foot: {candle === null ? 'None' : candleData[candle]?.label}</span>
          <CandlestickChart aria-label="Price movement (uncontrolled)" data={candleData} defaultValue={2} ticks={2} />
          <CandlestickChart aria-label="Disabled chart" data={candleData} disabled />
          <div style={{ display: 'flex', gap: 'var(--rgu-space-3)', flexWrap: 'wrap' }}>
            <LiquidGauge label="Water" value={82} />
            <LiquidGauge label="Almost gone" value={35} tone="warning" />
            <LiquidGauge label="Near death" value={12} tone="danger" />
            <LiquidGauge label="No value" value={60} showValue={false} />
          </div>
        </div>
      </Window>
    </section>
  );
}
