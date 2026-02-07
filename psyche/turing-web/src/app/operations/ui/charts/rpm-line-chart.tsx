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

const rpmData = [
  { label: 'Dia 1', VOLVO_540: 1500, JD_7200: 1200, JD_CH_570: 1300 },
  { label: 'Dia 2', VOLVO_540: 1600, JD_7200: 1100, JD_CH_570: 1250 },
  { label: 'Dia 3', VOLVO_540: 1550, JD_7200: 1150, JD_CH_570: 1280 },
  { label: 'Dia 4', VOLVO_540: 1620, JD_7200: 1170, JD_CH_570: 1320 },
  { label: 'Dia 5', VOLVO_540: 1580, JD_7200: 1190, JD_CH_570: 1350 },
  { label: 'Dia 6', VOLVO_540: 1650, JD_7200: 1210, JD_CH_570: 1370 },
  { label: 'Dia 7', VOLVO_540: 1700, JD_7200: 1250, JD_CH_570: 1400 },
];

export function RpmLineChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart
        data={rpmData}
        margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
      >
        <CartesianGrid stroke="#eee" strokeDasharray="5 5" />
        <XAxis dataKey="label" />
        <YAxis unit=" RPM" />
        <Tooltip />
        <Legend />
        <Line
          type="monotone"
          dataKey="VOLVO_540"
          stroke="#8884d8"
          strokeWidth={2}
        />
        <Line
          type="monotone"
          dataKey="JD_7200"
          stroke="#82ca9d"
          strokeWidth={2}
        />
        <Line
          type="monotone"
          dataKey="JD_CH_570"
          stroke="#ffc658"
          strokeWidth={2}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
