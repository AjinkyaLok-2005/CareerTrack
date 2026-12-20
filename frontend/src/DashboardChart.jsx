import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

export default function DashboardChart({ chartData }) {
  return <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={chartData} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="91%" paddingAngle={3} stroke="none">{chartData.map((entry) => <Cell key={entry.name} fill={entry.color}/>)}</Pie><Tooltip formatter={(value, name) => [`${value} applications`, name]} contentStyle={{ borderRadius: 12, border: '1px solid #e8eaf0', boxShadow: '0 8px 24px #17274712', fontSize: 12 }}/></PieChart></ResponsiveContainer>
}
