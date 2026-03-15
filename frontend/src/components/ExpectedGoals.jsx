import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from 'recharts';

const COLORS = {
  home: '#6366f1',  // primary-500 (indigo)
  away: '#06b6d4',  // cyan-500
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 shadow-xl">
      <p className="text-dark-100 text-sm font-medium mb-1">{label}</p>
      {payload.map((entry, index) => (
        <p key={index} className="text-xs" style={{ color: entry.color }}>
          {entry.name}: {entry.value.toFixed(2)} xG
        </p>
      ))}
    </div>
  );
};

const ExpectedGoals = ({ data }) => {
  if (!data) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-dark-100 mb-4">Expected Goals (xG)</h3>
        <div className="text-center py-8">
          <p className="text-dark-400 text-sm">No xG data available</p>
        </div>
      </div>
    );
  }

  const homeTeam = data.home_team || 'Home';
  const awayTeam = data.away_team || 'Away';
  const homeXg = data.home_xg ?? 0;
  const awayXg = data.away_xg ?? 0;

  const chartData = [
    {
      name: homeTeam,
      xG: homeXg,
      fill: COLORS.home,
    },
    {
      name: awayTeam,
      xG: awayXg,
      fill: COLORS.away,
    },
  ];

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-dark-100 mb-4">Expected Goals (xG)</h3>

      <ResponsiveContainer width="100%" height={160}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 5, right: 40, left: 10, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            horizontal={false}
            stroke="#374151"
          />
          <XAxis
            type="number"
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            axisLine={{ stroke: '#4b5563' }}
            tickLine={{ stroke: '#4b5563' }}
            domain={[0, 'auto']}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fill: '#e5e7eb', fontSize: 13, fontWeight: 500 }}
            axisLine={{ stroke: '#4b5563' }}
            tickLine={false}
            width={100}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="xG" radius={[0, 6, 6, 0]} barSize={28}>
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
            <LabelList
              dataKey="xG"
              position="right"
              formatter={(val) => val.toFixed(2)}
              style={{ fill: '#e5e7eb', fontSize: 13, fontWeight: 600 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <div className="flex items-center justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: COLORS.home }} />
          <span className="text-xs text-dark-300">{homeTeam}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: COLORS.away }} />
          <span className="text-xs text-dark-300">{awayTeam}</span>
        </div>
      </div>
    </div>
  );
};

export default ExpectedGoals;
