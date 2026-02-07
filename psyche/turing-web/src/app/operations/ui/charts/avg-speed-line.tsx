import {
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const avgSpeedData = [
  {
    period: 'Dia',
    '[CM] VOLVO 540': 60,
    '[TR] JD 7200/25 Séries': 55,
    '[CD] JD CH 570': 50,
  },
  {
    period: 'Semana',
    '[CM] VOLVO 540': 62,
    '[TR] JD 7200/25 Séries': 58,
    '[CD] JD CH 570': 52,
  },
  {
    period: 'Mês',
    '[CM] VOLVO 540': 61,
    '[TR] JD 7200/25 Séries': 56,
    '[CD] JD CH 570': 53,
  },
];

export function AvgSpeedLine() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={avgSpeedData}>
        <XAxis dataKey="period" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="[CM] VOLVO 540" stroke="#8884d8" />
        <Line
          type="monotone"
          dataKey="[TR] JD 7200/25 Séries"
          stroke="#82ca9d"
        />
        <Line type="monotone" dataKey="[CD] JD CH 570" stroke="#ffc658" />
      </LineChart>
    </ResponsiveContainer>
  );
}
