import React from 'react';

const StatBar = ({ label, value1, value2, team1, team2 }) => {
  const total = (value1 || 0) + (value2 || 0);
  const pct1 = total > 0 ? ((value1 || 0) / total) * 100 : 50;
  const pct2 = total > 0 ? ((value2 || 0) / total) * 100 : 50;

  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm font-semibold text-primary-400">{value1 ?? 0}</span>
        <span className="text-xs text-dark-400 font-medium uppercase tracking-wide">{label}</span>
        <span className="text-sm font-semibold text-cyan-400">{value2 ?? 0}</span>
      </div>
      <div className="flex h-2.5 rounded-full overflow-hidden bg-dark-700 gap-0.5">
        <div
          className="bg-primary-500 rounded-l-full transition-all duration-500"
          style={{ width: `${pct1}%` }}
        />
        <div
          className="bg-cyan-500 rounded-r-full transition-all duration-500"
          style={{ width: `${pct2}%` }}
        />
      </div>
    </div>
  );
};

const formatDate = (dateStr) => {
  if (!dateStr) return '--';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

const HeadToHead = ({ data }) => {
  if (!data) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-dark-100 mb-4">Head to Head</h3>
        <div className="text-center py-8">
          <p className="text-dark-400 text-sm">No head-to-head data available</p>
        </div>
      </div>
    );
  }

  const {
    team1 = 'Team 1',
    team2 = 'Team 2',
    total_matches = 0,
    team1_wins = 0,
    team2_wins = 0,
    draws = 0,
    team1_goals = 0,
    team2_goals = 0,
    matches = [],
  } = data;

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-dark-100 mb-6">Head to Head</h3>

      {/* Team names header */}
      <div className="flex items-center justify-between mb-6">
        <div className="text-center flex-1">
          <h4 className="text-base font-bold text-primary-400 truncate">{team1}</h4>
        </div>
        <div className="px-4">
          <span className="text-xs font-medium text-dark-500 uppercase tracking-wider">vs</span>
        </div>
        <div className="text-center flex-1">
          <h4 className="text-base font-bold text-cyan-400 truncate">{team2}</h4>
        </div>
      </div>

      {/* Summary stat */}
      <div className="bg-dark-800/50 rounded-xl p-4 mb-6">
        <div className="text-center mb-4">
          <span className="text-xs text-dark-400 uppercase tracking-wider">Total Matches</span>
          <p className="text-2xl font-bold text-dark-100 mt-1">{total_matches}</p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-dark-800 rounded-lg p-3">
            <p className="text-xl font-bold text-primary-400">{team1_wins}</p>
            <p className="text-xs text-dark-400 mt-0.5">{team1} Wins</p>
          </div>
          <div className="bg-dark-800 rounded-lg p-3">
            <p className="text-xl font-bold text-amber-400">{draws}</p>
            <p className="text-xs text-dark-400 mt-0.5">Draws</p>
          </div>
          <div className="bg-dark-800 rounded-lg p-3">
            <p className="text-xl font-bold text-cyan-400">{team2_wins}</p>
            <p className="text-xs text-dark-400 mt-0.5">{team2} Wins</p>
          </div>
        </div>
      </div>

      {/* Comparison bars */}
      <div className="mb-6">
        <StatBar label="Wins" value1={team1_wins} value2={team2_wins} team1={team1} team2={team2} />
        <StatBar label="Goals" value1={team1_goals} value2={team2_goals} team1={team1} team2={team2} />
      </div>

      {/* Recent matches */}
      {matches && matches.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-dark-300 mb-3 uppercase tracking-wider">
            Recent Meetings
          </h4>
          <div className="space-y-2">
            {matches.slice(0, 5).map((match, idx) => {
              const score =
                match.home_score !== undefined && match.away_score !== undefined
                  ? `${match.home_score} - ${match.away_score}`
                  : match.score || '--';

              return (
                <div
                  key={match.id || idx}
                  className="flex items-center justify-between bg-dark-800/50 rounded-lg px-3 py-2.5 hover:bg-dark-800 transition-colors"
                >
                  <span className="text-xs text-dark-400 w-20 flex-shrink-0">
                    {formatDate(match.date)}
                  </span>
                  <div className="flex items-center gap-2 flex-1 justify-center min-w-0">
                    <span className="text-xs text-dark-200 font-medium truncate text-right flex-1">
                      {match.home_team || team1}
                    </span>
                    <span className="font-mono text-sm font-bold text-dark-100 bg-dark-700 px-2 py-0.5 rounded flex-shrink-0">
                      {score}
                    </span>
                    <span className="text-xs text-dark-200 font-medium truncate text-left flex-1">
                      {match.away_team || team2}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default HeadToHead;
