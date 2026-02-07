import { useTranslation } from 'react-i18next';
import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts';

const equipment = [
  {
    equipament: 22112,
    model: 'VOLVO VM 360 6X4',
    year: 2023,
    total_count: 42,
    total_duration: 4840820,
    months: {
      '2024-10': 300600.0,
      '2024-11': 642420.0,
      '2024-12': 892581.12,
      '2025-01': 1086657.58,
      '2025-02': 1043014.38,
      '2025-03': 875546.93,
    },
  },
  {
    equipament: 22073,
    model: 'VOLVO VM 260',
    year: 2010,
    total_count: 42,
    total_duration: 4840820,
    months: {
      '2024-10': 300600.0,
      '2024-11': 642420.0,
      '2024-12': 892581.12,
      '2025-01': 1086657.58,
      '2025-02': 1043014.38,
      '2025-03': 875546.93,
    },
  },
  {
    equipament: 20147,
    model: 'PULV. AUTOP. JD M4030',
    year: 2023,
    total_count: 42,
    total_duration: 4840820,
    months: {
      '2024-10': 300600.0,
      '2024-11': 642420.0,
      '2024-12': 892581.12,
      '2025-01': 1086657.58,
      '2025-02': 1043014.38,
      '2025-03': 875546.93,
    },
  },
  {
    equipament: 10165,
    model: 'PULVERIZADOR UNIPORT 3030',
    year: 2017,
    total_count: 42,
    total_duration: 4840820,
    months: {
      '2024-10': 300600.0,
      '2024-11': 642420.0,
      '2024-12': 892581.12,
      '2025-01': 1086657.58,
      '2025-02': 1043014.38,
      '2025-03': 875546.93,
    },
  },
  {
    equipament: 22039,
    model: 'VOLVO VM 270 6X4',
    year: 2023,
    total_count: 42,
    total_duration: 4840820,
    months: {
      '2024-10': 300600.0,
      '2024-11': 642420.0,
      '2024-12': 892581.12,
      '2025-01': 1086657.58,
      '2025-02': 1043014.38,
      '2025-03': 875546.93,
    },
  },
  {
    equipament: 22040,
    model: 'VOLVO VM 270 6X4',
    year: 2012,
    total_count: 42,
    total_duration: 4840820,
    months: {
      '2024-10': 300600.0,
      '2024-11': 642420.0,
      '2024-12': 892581.12,
      '2025-01': 1086657.58,
      '2025-02': 1043014.38,
      '2025-03': 875546.93,
    },
  },
  {
    equipament: 30041,
    model: 'PULVERIZADOR UNIPORT 3030',
    year: 2012,
    total_count: 41,
    total_duration: 4836732,
    months: {
      '2024-10': 296511.75,
      '2024-11': 642420.0,
      '2024-12': 892581.12,
      '2025-01': 1086657.58,
      '2025-02': 1043014.38,
      '2025-03': 875546.93,
    },
  },
  {
    equipament: 22074,
    model: 'VOLVO FM 500 6X4T',
    year: 2012,
    total_count: 41,
    total_duration: 4706811,
    months: {
      '2024-10': 300600.0,
      '2024-11': 642420.0,
      '2024-12': 758571.65,
      '2025-01': 1086657.58,
      '2025-02': 1043014.38,
      '2025-03': 875546.93,
    },
  },
  {
    equipament: 12086,
    model: 'VOLVO FM 500 6X4T',
    year: 2012,
    total_count: 37,
    total_duration: 4745385,
    months: {
      '2024-10': 205164.62,
      '2024-11': 642420.0,
      '2024-12': 892581.12,
      '2025-01': 1086657.58,
      '2025-02': 1043014.38,
      '2025-03': 875546.93,
    },
  },
  {
    equipament: 32031,
    model: 'M. BENZ ATEGO 3131 6X4',
    year: 2023,
    total_count: 37,
    total_duration: 4649728,
    months: {
      '2024-10': 296511.75,
      '2024-11': 610237.18,
      '2024-12': 844089.75,
      '2025-01': 1040808.85,
      '2025-02': 982533.03,
      '2025-03': 875546.93,
    },
  },
];

const CustomTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { value: number; payload: { label: string } }[];
  label?: string;
}) => {
  if (active && payload && payload.length) {
    const currentPayload = payload[0];
    const monthLabel = currentPayload.payload.label;
    const value = currentPayload.value;

    return (
      <div className="rounded border border-neutral-600 bg-neutral-800 p-3.5 text-neutral-0 text-xs">
        <div className="flex flex-col gap-1 font-semibold">
          <span>mês: {monthLabel}</span>
          <span>{Math.round(value)} min</span>
        </div>
      </div>
    );
  }

  return null;
};

function AreaCard({
  name,
  equipment,
  count,
  duration,
  months,
}: {
  name: string;
  equipment: number;
  count: number;
  duration: number;
  months: { [key: string]: number };
}) {
  const { t } = useTranslation();

  const data = Object.entries(months).map(([mes, valor]) => ({
    label: mes,
    value: valor,
  }));

  return (
    <div className="border-neutral-100 border-b p-3 last:border-b-0">
      <div className="flex items-center justify-between">
        <div className="font-medium text-base">{name}</div>
        <div className="text-neutral-100 text-xs">
          {t('operations.charts.areaCardChart.equipament')}: {equipment}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between text-sm">
        <div>
          {t('operations.charts.areaCardChart.count')}: {count}
        </div>
        <div>
          {t('operations.charts.areaCardChart.totalDuration')}: {duration} min
        </div>
      </div>

      <div className="mt-2 h-20">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#319B7D"
              fill="#319B7D"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function AreaCardChart() {
  const { t } = useTranslation();

  return (
    <div className="h-full w-full">
      <h3 className="pb-4 font-semibold text-base text-neutral-0">
        {t('operations.charts.areaCardChart.title')}
      </h3>

      {equipment.map((item) => {
        return (
          <AreaCard
            key={item.equipament}
            name={item.model}
            equipment={item.equipament}
            count={item.total_count}
            duration={item.total_duration}
            months={item.months}
          />
        );
      })}
    </div>
  );
}
