import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const autoPilotHoursData = [
  { name: '[CM] VOLVO 540', hours: 30 },
  { name: '[TR] JD 7200/25 Séries', hours: 20 },
  { name: '[CD] JD CH 570', hours: 25 },
];

export function AutoPilot() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={autoPilotHoursData}>
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="hours" fill="#82ca9d" />
      </BarChart>
    </ResponsiveContainer>
  );
}
