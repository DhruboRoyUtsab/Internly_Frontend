'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatMoney } from '@/lib/billing/billing';

// Import these from './index', which loads Recharts only on pages that show a chart.

export interface ChartPoint {
  /** Short text on the axis, e.g. "Nov". */
  label: string;
  /** Full text for the tooltip and the table, e.g. "November 2026". */
  name?: string;
  value: number;
}

export interface ChartProps {
  /** What the values are, e.g. "sign-ups". Used by the tooltip and the table. */
  noun: string;
  data: ChartPoint[];
  /** Shows values as money, e.g. "USD". */
  currency?: string;
}

const show = (value: number, currency?: string) =>
  currency ? formatMoney(value, currency) : value.toLocaleString('en-US');

const axisText = { fill: 'var(--color-caption)', fontSize: 13 };
const valueText = { fill: 'var(--color-ink)', fontSize: 12, fontWeight: 600 };

function Tip({ active, payload, noun, currency }: TipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="rounded-sm bg-ink px-3 py-2 shadow-overlay">
      <p className="text-body-s font-semibold text-surface">
        {show(point.value, currency)}
        {!currency && ` ${noun}`}
      </p>
      <p className="text-note text-line-strong">{point.name ?? point.label}</p>
    </div>
  );
}
interface TipProps extends Pick<ChartProps, 'noun' | 'currency'> {
  active?: boolean;
  payload?: readonly { payload?: ChartPoint }[];
}

/** The same numbers for screen readers. */
function DataTable({ data, noun, currency }: ChartProps) {
  return (
    <table className="sr-only">
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">{noun}</th>
        </tr>
      </thead>
      <tbody>
        {data.map((point) => (
          <tr key={point.name ?? point.label}>
            <th scope="row">{point.name ?? point.label}</th>
            <td>{show(point.value, currency)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** One bar per period, with its value on top. Best for up to about eight bars. */
export function ColumnChart({ data, noun, currency }: ChartProps) {
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={208}>
        <BarChart data={data} margin={{ top: 24, right: 0, bottom: 0, left: 0 }}>
          <XAxis
            dataKey="label"
            tick={axisText}
            tickLine={false}
            axisLine={{ stroke: 'var(--color-line)' }}
            interval={0}
          />
          <Tooltip
            content={<Tip noun={noun} currency={currency} />}
            cursor={{ fill: 'var(--color-page)' }}
          />
          <Bar
            dataKey="value"
            fill="var(--color-chart-1)"
            barSize={24}
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
          >
            <LabelList
              dataKey="value"
              position="top"
              formatter={(value) => show(Number(value), currency)}
              {...valueText}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <DataTable data={data} noun={noun} currency={currency} />
    </div>
  );
}

/** One horizontal bar per group, for names that do not fit under a column. */
export function RowChart({ data, noun, currency }: ChartProps) {
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={208}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 32, bottom: 0, left: 0 }}>
          {/* Keeps a scale when every value is zero. */}
          <XAxis type="number" hide domain={[0, (max: number) => Math.max(max, 1)]} />
          <YAxis
            type="category"
            dataKey="label"
            width={104}
            tick={{ ...axisText, textAnchor: 'start', dx: -96 }}
            tickLine={false}
            axisLine={false}
            interval={0}
          />
          <Tooltip
            content={<Tip noun={noun} currency={currency} />}
            cursor={{ fill: 'var(--color-page)' }}
          />
          <Bar
            dataKey="value"
            fill="var(--color-chart-1)"
            barSize={20}
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
          >
            <LabelList
              dataKey="value"
              position="right"
              formatter={(value) => show(Number(value), currency)}
              {...valueText}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <DataTable data={data} noun={noun} currency={currency} />
    </div>
  );
}

/** A line over time, with the newest value written at its end. */
export function TrendChart({ data, noun, currency }: ChartProps) {
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={244}>
        <AreaChart data={data} margin={{ top: 8, right: 32, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--color-line)" />
          <XAxis
            dataKey="label"
            tick={axisText}
            tickLine={false}
            axisLine={{ stroke: 'var(--color-line-strong)' }}
            padding={{ left: 12 }}
            interval={0}
          />
          <YAxis
            width={32}
            tick={axisText}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            tickCount={4}
            // Even steps, and a scale when every value is zero.
            domain={[0, data.some((point) => point.value > 3) ? 'auto' : 3]}
          />
          <Tooltip
            content={<Tip noun={noun} currency={currency} />}
            cursor={{ stroke: 'var(--color-line-strong)' }}
          />
          <Area
            dataKey="value"
            type="linear"
            stroke="var(--color-chart-1)"
            strokeWidth={2}
            fill="var(--color-chart-1)"
            fillOpacity={0.1}
            dot={{ r: 5, fill: 'var(--color-chart-1)', fillOpacity: 1, stroke: 'white' }}
            activeDot={{ r: 6 }}
            isAnimationActive={false}
          >
            <LabelList
              dataKey="value"
              content={({ x, y, index, value }) =>
                index === data.length - 1 ? (
                  <text x={Number(x) + 12} y={Number(y)} dy={4} {...valueText}>
                    {show(Number(value), currency)}
                  </text>
                ) : null
              }
            />
          </Area>
        </AreaChart>
      </ResponsiveContainer>
      <DataTable data={data} noun={noun} currency={currency} />
    </div>
  );
}

const sliceColors = ['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)'];

/**
 * Parts of a whole, with the total in the middle. Three parts at most: the colours were
 * checked for colour blindness as a set of three. Keep the order of `data` fixed, so a
 * part keeps its colour.
 */
export function DonutChart({ data, noun }: Omit<ChartProps, 'currency'>) {
  const total = data.reduce((sum, point) => sum + point.value, 0);
  const slices = data.map((point, index) => ({ ...point, fill: sliceColors[index] }));
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative size-[148px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<Tip noun={noun} />} wrapperStyle={{ zIndex: 1 }} />
            <Pie
              data={slices.filter((slice) => slice.value > 0)}
              dataKey="value"
              nameKey="label"
              innerRadius={52}
              outerRadius={74}
              startAngle={90}
              endAngle={-270}
              stroke="var(--color-surface)"
              strokeWidth={2}
              isAnimationActive={false}
            />
          </PieChart>
        </ResponsiveContainer>
        <p className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-h2">{total.toLocaleString('en-US')}</span>
          <span className="text-note text-caption">{noun}</span>
        </p>
      </div>
      <ul className="flex w-full flex-col gap-2 text-body-s">
        {slices.map(({ label, value, fill }) => (
          <li key={label} className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: fill }}
            />
            <span className="flex-1 text-ink-2">{label}</span>
            <span className="font-semibold">{value.toLocaleString('en-US')}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
