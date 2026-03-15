import React from 'react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

const COLORS = {
  team1: '#6366f1',  // primary-500
  team2: '#06b6d4',  // cyan-500
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 shadow-xl">
      <p className="text-dark-100 text-sm font-medium mb-1">{payload[0]?.payload?.stat}</p>
      {payload.map((entry, index) => (
        <p key={index} className="text-xs" style={{ color: entry.color }}>
          {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(2) : entry.value}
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

const StatRow = ({ label, val1, val2, format }) => {
  const formatted1 = format ? format(val1) : val1;
  const formatted2 = format ? format(val2) : val2;

  const better1 = val1 > val2;
  const better2 = val2 > val1;

  return (
    <tr className="border-b border-dark-800 last:border-0">
      <td className={`py-2.5 px-3 text-sm text-right font-medium ${better1 ? 'text-primary-400' : 'text-dark-300'}`}>
        {formatted1 ?? '--'}
      </td>
      <td className="py-2.5 px-3 text-xs text-center text-dark-400 font-medium uppercase tracking-wide">
        {label}
      </td>
      <td className={`py-2.5 px-3 text-sm text-left font-medium ${better2 ? 'text-cyan-400' : 'text-dark-300'}`}>
        {formatted2 ?? '--'}
      </td>
    </tr>
  );
};

const TeamComparison = ({ stats1, stats2 }) => {
  if (!stats1 || !stats2) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-dark-100 mb-4">Team Comparison</h3>
        <div className="text-center py-8">
          <p className="text-dark-400 text-sm">No comparison data available</p>
        </div>
      </div>
    );
  }

  const team1Name = stats1.team || 'Team 1';
  const team2Name = stats2.team || 'Team 2';

  // Normalize stats for radar chart (0-100 scale)
  const maxWinRate = Math.max(stats1.win_rate || 0, stats2.win_rate || 0, 1);
  const maxAvgGoals = Math.max(stats1.avg_goals_scored || 0, stats2.avg_goals_scored || 0, 1);
  const maxAvgConceded = Math.max(
    stats1.goals_against / Math.max(stats1.matches_played, 1) || 0,
    stats2.goals_against / Math.max(stats2.matches_played, 1) || 0,
    1
  );
  const maxPoints = Math.max(
    (stats1.wins || 0) * 3 + (stats1.draws || 0),
    (stats2.wins || 0) * 3 + (stats2.draws || 0),
    1
  );

  const team1Points = (stats1.wins || 0) * 3 + (stats1.draws || 0);
  const team2Points = (stats2.wins || 0) * 3 + (stats2.draws || 0);
  const team1AvgConceded = stats1.matches_played
    ? (stats1.goals_against || 0) / stats1.matches_played
    : 0;
  const team2AvgConceded = stats2.matches_played
    ? (stats2.goals_against || 0) / stats2.matches_played
    : 0;

  const radarData = [
    {
      stat: 'Win Rate',
      [team1Name]: stats1.win_rate ?? 0,
      [team2Name]: stats2.win_rate ?? 0,
      fullMark: 100,
    },
    {
      stat: 'Avg Goals',
      [team1Name]: (stats1.avg_goals_scored ?? 0) * 33.3,
      [team2Name]: (stats2.avg_goals_scored ?? 0) * 33.3,
      fullMark: 100,
    },
    {
      stat: 'Defense',
      // Invert so lower conceded = higher score
      [team1Name]: maxAvgConceded > 0
        ? Math.max(0, (1 - team1AvgConceded / (maxAvgConceded * 2)) * 100)
        : 50,
      [team2Name]: maxAvgConceded > 0
        ? Math.max(0, (1 - team2AvgConceded / (maxAvgConceded * 2)) * 100)
        : 50,
      fullMark: 100,
    },
    {
      stat: 'Points',
      [team1Name]: maxPoints > 0 ? (team1Points / maxPoints) * 100 : 0,
      [team2Name]: maxPoints > 0 ? (team2Points / maxPoints) * 100 : 0,
      fullMark: 100,
    },
  ];

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-dark-100 mb-2">Team Comparison</h3>

      {/* Team names */}
      <div className="flex items-center justify-center gap-8 mb-4">
        <span className="text-sm font-bold text-primary-400">{team1Name}</span>
        <span className="text-xs text-dark-500">vs</span>
        <span className="text-sm font-bold text-cyan-400">{team2Name}</span>
      </div>

      {/* Radar Chart */}
      <div className="bg-dark-800 rounded-xl p-2 mb-6">
        <ResponsiveContainer width="100%" height={280}>
          <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
            <PolarGrid stroke="#374151" />
            <PolarAngleAxis
              dataKey="stat"
              tick={{ fill: '#9ca3af', fontSize: 11 }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tick={false}
              axisLine={false}
            />
            <Radar
              name={team1Name}
              dataKey={team1Name}
              stroke={COLORS.team1}
              fill={COLORS.team1}
              fillOpacity={0.2}
              strokeWidth={2}
            />
            <Radar
              name={team2Name}
              dataKey={team2Name}
              stroke={COLORS.team2}
              fill={COLORS.team2}
              fillOpacity={0.2}
              strokeWidth={2}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend content={<CustomLegend />} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-dark-700">
              <th className="py-2 px-3 text-right text-xs font-semibold text-primary-400 uppercase tracking-wider">
                {team1Name}
              </th>
              <th className="py-2 px-3 text-center text-xs font-semibold text-dark-500 uppercase tracking-wider">
                Stat
              </th>
              <th className="py-2 px-3 text-left text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                {team2Name}
              </th>
            </tr>
          </thead>
          <tbody>
            <StatRow label="Played" val1={stats1.matches_played} val2={stats2.matches_played} />
            <StatRow label="Wins" val1={stats1.wins} val2={stats2.wins} />
            <StatRow label="Draws" val1={stats1.draws} val2={stats2.draws} />
            <StatRow label="Losses" val1={stats1.losses} val2={stats2.losses} />
            <StatRow label="Goals For" val1={stats1.goals_for} val2={stats2.goals_for} />
            <StatRow label="Goals Against" val1={stats1.goals_against} val2={stats2.goals_against} />
            <StatRow
              label="Win Rate"
              val1={stats1.win_rate}
              val2={stats2.win_rate}
              format={(v) => (v != null ? `${v.toFixed(1)}%` : '--')}
            />
            <StatRow
              label="Avg Goals"
              val1={stats1.avg_goals_scored}
              val2={stats2.avg_goals_scored}
              format={(v) => (v != null ? v.toFixed(2) : '--')}
            />
            <StatRow label="Points" val1={team1Points} val2={team2Points} />
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeamComparison;
