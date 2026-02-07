import { useTranslation } from 'react-i18next';
import type { LegendProps } from 'recharts';
import type { TooltipProps } from 'recharts';
import {
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  NameType,
  ValueType,
} from 'recharts/types/component/DefaultTooltipContent';

const COLORS = {
  Administrativo: '#8884d8',
  Auxiliar: '#82ca9d',
  Indeterminado: '#ffc658',
  Logística: '#ff7300',
  Manutenção: '#d0ed57',
  'Não controlado': '#a4de6c',
  Produtivo: '#0088FE',
};

const data = [
  { activity: 'Produtivo', notes: 574404, duration: 268131.18 },
  { activity: 'Auxiliar', notes: 405425, duration: 1105887.68 },
  { activity: 'Manutenção', notes: 89055, duration: 1168727.97 },
  { activity: 'Logística', notes: 78579, duration: 949885.75 },
  { activity: 'Não controlado', notes: 51102, duration: 793657.47 },
  { activity: 'Indeterminado', notes: 50153, duration: 463884.92 },
  { activity: 'Administrativo', notes: 14430, duration: 90645.05 },
];

function CustomLegend(props: LegendProps) {
  const { payload } = props;

  return (
    <ul className="flex flex-wrap items-center justify-center gap-4">
      {payload?.map((entry) => (
        <li
          key={`item-${entry.value}`}
          style={{ display: 'flex', alignItems: 'center' }}
        >
          <div
            className="mr-2 size-2.5 rounded-full"
            style={{
              backgroundColor: entry.color,
            }}
          />
          <span className="text-neutral-200 text-xs">{entry.value}</span>
        </li>
      ))}
    </ul>
  );
}

function CustomTooltip({ active, payload }: TooltipProps<ValueType, NameType>) {
  const { t } = useTranslation();

  if (active && payload && payload.length) {
    const { payload: data } = payload[0];
    return (
      <div className="space-y-2 rounded border border-neutral-600 bg-neutral-900 p-3.5 text-neutral-0 text-xs">
        <p>
          {t('operations.charts.scatterPlotChart.activities')}:{' '}
          <span className="font-semibold">{data.notes}</span>
        </p>
        <p>
          {t('operations.charts.scatterPlotChart.duration')}:{' '}
          <span className="font-semibold">{data.duration.toFixed(2)} min</span>
        </p>
      </div>
    );
  }

  return null;
}

export function ScatterPlotChart() {
  const { t } = useTranslation();

  return (
    <div className="h-full w-full">
      <h3 className="pb-4 font-semibold text-base">
        {t('operations.charts.scatterPlotChart.title')}
      </h3>

      <ResponsiveContainer width="100%" height={350}>
        <ScatterChart margin={{ top: 20, right: 40, bottom: 15, left: 50 }}>
          <CartesianGrid />
          <XAxis
            type="number"
            dataKey="notes"
            name="Contagem de atividades"
            label={{
              value: 'Contagem de atividades',
              position: 'insideBottom',
              dy: 25,
            }}
            tick={{ fill: '#fff' }}
            domain={['dataMin', 'dataMax']}
            style={{ fontSize: '11px' }}
          />
          <YAxis
            type="number"
            dataKey="duration"
            name="Duração total (min)"
            label={{
              value: 'Duração total (min)',
              angle: -90,
              position: 'insideLeft',
              dx: -40,
              dy: 100,
            }}
            tick={{ fill: '#fff' }}
            domain={['dataMin', 'dataMax']}
            style={{ fontSize: '11px' }}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ strokeDasharray: '3 3' }}
          />
          <Legend wrapperStyle={{ bottom: -30 }} content={<CustomLegend />} />

          {data.map((item) => (
            <Scatter
              key={item.activity}
              name={item.activity}
              data={[item]}
              fill={COLORS[item.activity as keyof typeof COLORS]}
            />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
