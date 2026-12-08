import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

export default function DemandChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            background: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            fontSize: '13px',
          }}
        />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        <Line
          type="monotone"
          dataKey="demand"
          name="Demand (tonnes)"
          stroke="#16A34A"
          strokeWidth={2}
          dot={{ fill: '#16A34A', r: 4 }}
        />
        <Line
          type="monotone"
          dataKey="buyers"
          name="Active Buyers"
          stroke="#059669"
          strokeWidth={2}
          strokeDasharray="5 5"
          dot={{ fill: '#059669', r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
