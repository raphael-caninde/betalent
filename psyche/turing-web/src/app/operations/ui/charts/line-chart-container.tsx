import { useTranslation } from 'react-i18next';
import type { LegendProps } from 'recharts';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const CustomLegend = ({ payload }: LegendProps) => {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-4 text-xs">
      {payload?.map((entry) => (
        <li key={`item-${entry.value}`} className="flex items-center">
          <div
            className="mr-2 h-3 w-3 rounded-sm"
            style={{ backgroundColor: entry.color }}
          />
          {entry.value}
        </li>
      ))}
    </ul>
  );
};

export function LineChartContainer() {
  const { t } = useTranslation();

  const data = [
    {
      name: '2024-10',
      Administrativo: 9431.12,
      Auxiliar: 20500.05,
      Indeterminado: 195733.5,
      Logística: 31276.23,
      Manutenção: 18990.47,
      'Não controlado': 20580.38,
      Produtivo: 4088.25,
    },
    {
      name: '2024-11',
      Administrativo: 22781.9,
      Auxiliar: 189465.48,
      Indeterminado: 16923.12,
      Logística: 102297.37,
      Manutenção: 153606.07,
      'Não controlado': 125163.25,
      Produtivo: 32182.82,
    },
    {
      name: '2024-12',
      Administrativo: 24416.8,
      Auxiliar: 217120.37,
      Indeterminado: 52462.3,
      Logística: 180234.22,
      Manutenção: 235846.6,
      'Não controlado': 134009.47,
      Produtivo: 48491.37,
    },
    {
      name: '2025-01',
      Administrativo: 16968.73,
      Auxiliar: 268921.45,
      Indeterminado: 84977.83,
      Logística: 258348.83,
      Manutenção: 267258.23,
      'Não controlado': 144333.72,
      Produtivo: 45488.73,
    },
    {
      name: '2025-02',
      Administrativo: 9914.87,
      Auxiliar: 211438.98,
      Indeterminado: 64835.42,
      Logística: 216812.17,
      Manutenção: 237374.25,
      'Não controlado': 242157.35,
      Produtivo: 60481.35,
    },
    {
      name: '2025-03',
      Administrativo: 7131.63,
      Auxiliar: 198441.35,
      Indeterminado: 48952.75,
      Logística: 160916.88,
      Manutenção: 255652.35,
      'Não controlado': 127413.3,
      Produtivo: 77038.67,
    },
  ];

  return (
    <div className="h-full w-full">
      <h3 className="pb-4 font-semibold text-base">
        {t('operations.charts.lineChartContainer.title')}
      </h3>

      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={data} margin={{ left: 15, right: 25 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#444" />
          <XAxis dataKey="name" stroke="#fff" style={{ fontSize: '10px' }} />
          <YAxis
            stroke="#fff"
            tickFormatter={(v) => `${v.toLocaleString('pt-BR')} min`}
            style={{ fontSize: '10px' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0d0d0d',
              borderColor: '#333',
              borderRadius: '4px',
            }}
            labelStyle={{ color: '#fff' }}
            formatter={(value: number) => value.toLocaleString('pt-BR')}
          />

          <Legend wrapperStyle={{ bottom: -25 }} content={<CustomLegend />} />

          <Line
            type="monotone"
            dataKey="Administrativo"
            stroke="#c2b9b2"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="Auxiliar"
            stroke="#b92c1f"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="Indeterminado"
            stroke="#ba5146"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="Logística"
            stroke="#406193"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="Manutenção"
            stroke="#d78235"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="Não controlado"
            stroke="#d3d3d3"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="Produtivo"
            stroke="#5cc35c"
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
