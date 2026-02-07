import { useTranslation } from 'react-i18next';
import { Cell, LabelList, Pie, PieChart, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Logística', value: 32 },
  { name: 'Administrativo', value: 11 },
  { name: 'Não controlado', value: 99 },
  { name: 'Indeterminado', value: 85 },
  { name: 'Produtivo', value: 43 },
  { name: 'Manutenção', value: 24 },
  { name: 'Auxiliar', value: 6 },
];

const COLORS = [
  'var(--color-neutral-0)',
  'var(--color-neutral-100)',
  'var(--color-neutral-200)',
  'var(--color-neutral-300)',
  'var(--color-neutral-350)',
  'var(--color-neutral-400)',
  'var(--color-neutral-450)',
  'var(--color-neutral-500)',
  'var(--color-neutral-600)',
];

export function PieChartContainer() {
  const { t } = useTranslation();

  return (
    <div className="h-full w-full">
      <h3 className="mb-6 font-semibold text-base">
        {t('operations.charts.pieChart.title')}
      </h3>

      <div className="row g-0 flex w-full items-center justify-center gap-2">
        <div className="col h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                innerRadius="80%"
                outerRadius="100%"
                dataKey="value"
                stroke="none"
              >
                {data.map((item, index) => (
                  <Cell
                    key={`${item.name}-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}

                <LabelList
                  dataKey="value"
                  position="inside"
                  formatter={(value: number) => `${value}%`}
                  style={{
                    fill: 'black',
                    fontSize: '10px',
                  }}
                />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <ul className="col flex w-full flex-col items-center gap-5">
          {data.map((entry, index) => (
            <li
              key={`${entry.name}-${index}`}
              className="flex w-full max-w-[200px] items-center justify-between text-neutral-200"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-xs">{entry.name}</span>
              </div>
              <span className="font-bold text-neutral-0 text-xs">
                {entry.value}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
