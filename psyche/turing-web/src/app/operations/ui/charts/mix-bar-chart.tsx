import { useTranslation } from 'react-i18next';
import type { LegendProps } from 'recharts';
import {
  Bar,
  BarChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const data = [
  {
    name: '2024-10',
    Administrativo: 9431.12,
    Auxiliar: 20500.05,
    Indeterminado: 195733.5,
    Logística: 31276.23,
    Manutenção: 18990.47,
    'Não Controlado': 20580.38,
    Produtivo: 4088.25,
  },
  {
    name: '2024-11',
    Administrativo: 22781.9,
    Auxiliar: 189465.48,
    Indeterminado: 16923.12,
    Logística: 102297.37,
    Manutenção: 153606.07,
    'Não Controlado': 125163.25,
    Produtivo: 32182.82,
  },
  {
    name: '2024-12',
    Administrativo: 24416.8,
    Auxiliar: 217120.37,
    Indeterminado: 52462.3,
    Logística: 180234.22,
    Manutenção: 235846.6,
    'Não Controlado': 134009.47,
    Produtivo: 48491.37,
  },
  {
    name: '2025-01',
    Administrativo: 16968.73,
    Auxiliar: 268921.45,
    Indeterminado: 84977.83,
    Logística: 258348.88,
    Manutenção: 267258.23,
    'Não Controlado': 144333.72,
    Produtivo: 45848.73,
  },
  {
    name: '2025-02',
    Administrativo: 9914.87,
    Auxiliar: 211438.98,
    Indeterminado: 64835.42,
    Logística: 216812.17,
    Manutenção: 237374.25,
    'Não Controlado': 242157.35,
    Produtivo: 60481.35,
  },
  {
    name: '2025-03',
    Administrativo: 7131.63,
    Auxiliar: 198441.35,
    Indeterminado: 48952.75,
    Logística: 160916.88,
    Manutenção: 255652.35,
    'Não Controlado': 127413.3,
    Produtivo: 77038.67,
  },
];

const COLORS = {
  Administrativo: 'var(--color-neutral-100)',
  Auxiliar: 'var(--color-neutral-200)',
  Indeterminado: 'var(--color-neutral-300)',
  Logística: 'var(--color-neutral-400)',
  Manutenção: 'var(--color-neutral-500)',
  'Não Controlado': 'var(--color-neutral-600)',
  Produtivo: 'var(--color-neutral-700)',
};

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

export function MixBarChart() {
  const { t } = useTranslation();

  return (
    <div className="h-full w-full">
      <h3 className="pb-4 font-semibold text-base">
        {t('operations.charts.mixBarChart.title')}
      </h3>

      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="name" stroke="#fff" style={{ fontSize: '11px' }} />
          <YAxis stroke="#fff" style={{ fontSize: '11px' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0d0d0d',
              borderRadius: '4px',
              border: 'none',
            }}
            cursor={{ fill: 'transparent' }}
          />
          <Legend wrapperStyle={{ bottom: -25 }} content={<CustomLegend />} />
          {Object.keys(COLORS).map((key) => (
            <Bar
              key={key}
              dataKey={key}
              stackId="a"
              fill={COLORS[key as keyof typeof COLORS]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
