import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = {
  home: '#34d399',   // emerald-400
  draw: '#fbbf24',   // amber-400
  away: '#fb7185',   // rose-400
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;

  const { name, value } = payload[0];
  return (
    <div className="bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 shadow-xl">
      <p className="text-dark-100 text-sm font-medium">{name}</p>
      <p className="text-dark-300 text-xs">{value.toFixed(1)}%</p>
    </div>
  );
};

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;

  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="#f5f5f5"
      textAnchor="middle"
      dominantBaseline="central"
      className="text-xs font-bold"
    >
      {(percent * 100).toFixed(1)}%
    </text>
  );
};

const WinProbability = ({ probabilities, homeTeam = 'Home', awayTeam = 'Away' }) => {
  if (!probabilities) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-dark-100 mb-4">Win Probability</h3>
        <div className="text-center py-8">
          <p className="text-dark-400 text-sm">No probability data available</p>
        </div>
      </div>
    );
  }

  const homeWin = probabilities.home_win ?? 0;
  const draw = probabilities.draw ?? 0;
  const awayWin = probabilities.away_win ?? 0;

  const chartData = [
    { name: `${homeTeam} Win`, value: homeWin, color: COLORS.home },
    { name: 'Draw', value: draw, color: COLORS.draw },
    { name: `${awayTeam} Win`, value: awayWin, color: COLORS.away },
  ].filter((d) => d.value > 0);

  if (chartData.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-dark-100 mb-4">Win Probability</h3>
        <div className="text-center py-8">
          <p className="text-dark-400 text-sm">No probability data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-dark-100 mb-4">Win Probability</h3>

      <div className="flex justify-center">
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={95}
              paddingAngle={3}
              dataKey="value"
              label={renderCustomLabel}
              labelLine={false}
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 mt-4">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-emerald-400" />
          <span className="text-xs text-dark-300">
            {homeTeam} ({homeWin.toFixed(1)}%)
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-amber-400" />
          <span className="text-xs text-dark-300">
            Draw ({draw.toFixed(1)}%)
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-rose-400" />
          <span className="text-xs text-dark-300">
            {awayTeam} ({awayWin.toFixed(1)}%)
          </span>
        </div>
      </div>
    </div>
  );
};

export default WinProbability;
