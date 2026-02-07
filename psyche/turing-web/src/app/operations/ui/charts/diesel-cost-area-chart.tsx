import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { DotProps } from 'recharts';

const data = [
  { name: 'Jan', value: 16000 },
  { name: 'Fev', value: 17000 },
  { name: 'Mar', value: 30000 },
  { name: 'Abr', value: 22000 },
  { name: 'Mai', value: 15000 },
  { name: 'Jun', value: 28000 },
  { name: 'Jul', value: 45000 },
];

export function DieselCostAreaChart() {
  const CustomDot = (props: DotProps & { index?: number }) => {
    const { cx, cy, index } = props;

    const isLast = index === data.length - 1;

    if (!isLast) return <circle cx={cx} cy={cy} r={0} fill="transparent" />;

    return (
      <circle
        cx={cx}
        cy={cy}
        r={3}
        fill="#ffffff"
        stroke="#ffffff"
        strokeWidth={2}
      />
    );
  };

  return (
    <div>
      <h3 className="mb-4 font-semibold text-base">
        Média de gasto total com Diesel (2025)
      </h3>
      <ResponsiveContainer width="100%" height={350}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorDiesel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ffffff" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#444" />
          <XAxis dataKey="name" stroke="#ccc" />
          <YAxis
            stroke="#ccc"
            tickFormatter={(tick) => `${(tick / 1000).toFixed(0)} mil`}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#1f1f1f', borderColor: '#333' }}
            labelStyle={{ color: '#fff' }}
            formatter={(value) => [
              `R$ ${(value as number).toLocaleString()}`,
              'Gasto',
            ]}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#fff"
            fillOpacity={1}
            fill="url(#colorDiesel)"
            dot={<CustomDot />}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
