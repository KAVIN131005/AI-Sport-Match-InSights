import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const COLORS = {
  points: '#6366f1',   // primary-500
  goals: '#34d399',    // emerald-400
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 shadow-xl">
      <p className="text-dark-100 text-sm font-medium mb-1">Match {label}</p>
      {payload.map((entry, index) => (
        <p key={index} className="text-xs" style={{ color: entry.color }}>
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
};

const CustomLegend = ({ payload }) => {
  if (!payload) return null;

  return (
    <div className="flex items-center justify-center gap-6 mt-2">
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-xs text-dark-300">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

const PerformanceTrends = ({ data = [], team = '' }) => {
  if (!data || data.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-dark-100 mb-4">
          Performance Trends{team ? ` - ${team}` : ''}
        </h3>
        <div className="text-center py-8">
          <p className="text-dark-400 text-sm">No performance data available</p>
        </div>
      </div>
    );
  }

  const chartData = data.map((d) => ({
    match_number: d.match_number,
    'Cumulative Points': d.cumulative_points ?? d.points ?? 0,
    'Cumulative Goals': d.cumulative_goals ?? d.goals ?? 0,
  }));

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-dark-100 mb-4">
        Performance Trends{team ? ` - ${team}` : ''}
      </h3>

      <div className="bg-dark-800 rounded-xl p-3">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#374151"
              vertical={false}
            />
            <XAxis
              dataKey="match_number"
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              axisLine={{ stroke: '#4b5563' }}
              tickLine={{ stroke: '#4b5563' }}
              label={{
                value: 'Match',
                position: 'insideBottomRight',
                offset: -5,
                fill: '#6b7280',
                fontSize: 11,
              }}
            />
            <YAxis
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              axisLine={{ stroke: '#4b5563' }}
              tickLine={{ stroke: '#4b5563' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend content={<CustomLegend />} />
            <Line
              type="monotone"
              dataKey="Cumulative Points"
              stroke={COLORS.points}
              strokeWidth={2.5}
              dot={{ r: 3, fill: COLORS.points, stroke: COLORS.points }}
              activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="Cumulative Goals"
              stroke={COLORS.goals}
              strokeWidth={2.5}
              dot={{ r: 3, fill: COLORS.goals, stroke: COLORS.goals }}
              activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PerformanceTrends;
