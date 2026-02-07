import {
  Bar,
  BarChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const idleEngineData = [
  { day: 'Seg', VOLVO_540: 2, JD_7200: 1, JD_CH_570: 3 },
  { day: 'Ter', VOLVO_540: 1.5, JD_7200: 2, JD_CH_570: 2.2 },
  { day: 'Qua', VOLVO_540: 3, JD_7200: 1, JD_CH_570: 1.8 },
  { day: 'Qui', VOLVO_540: 2.3, JD_7200: 3.2, JD_CH_570: 2.5 },
  { day: 'Sex', VOLVO_540: 1.8, JD_7200: 1.6, JD_CH_570: 3.1 },
  { day: 'Sáb', VOLVO_540: 2.5, JD_7200: 2.1, JD_CH_570: 2.7 },
  { day: 'Dom', VOLVO_540: 1, JD_7200: 2.8, JD_CH_570: 1.2 },
];

export function IdleEngine() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={idleEngineData}>
        <XAxis dataKey="day" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="VOLVO_540" fill="#8884d8" name="VOLVO 540" />
        <Bar dataKey="JD_7200" fill="#82ca9d" name="JD 7200" />
        <Bar dataKey="JD_CH_570" fill="#ffc658" name="JD CH 570" />
      </BarChart>
    </ResponsiveContainer>
  );
}
