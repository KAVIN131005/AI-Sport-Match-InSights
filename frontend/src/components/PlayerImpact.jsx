import React, { useMemo } from 'react';
import LoadingSpinner from './LoadingSpinner';

const getImpactColor = (score) => {
  if (score >= 8) return { bar: 'bg-emerald-400', text: 'text-emerald-400' };
  if (score >= 6) return { bar: 'bg-amber-400', text: 'text-amber-400' };
  return { bar: 'bg-red-400', text: 'text-red-400' };
};

const getImpactLabel = (score) => {
  if (score >= 9) return 'Elite';
  if (score >= 8) return 'Excellent';
  if (score >= 7) return 'Good';
  if (score >= 6) return 'Average';
  if (score >= 5) return 'Below Avg';
  return 'Poor';
};

const PlayerCard = ({ player }) => {
  const score = player.impact_score ?? 0;
  const colors = getImpactColor(score);
  const percentage = Math.min((score / 10) * 100, 100);

  return (
    <div className="bg-dark-800/50 rounded-xl p-4 hover:bg-dark-800 transition-colors duration-150">
      <div className="flex items-start justify-between mb-3">
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-semibold text-dark-100 truncate">
            {player.name || 'Unknown Player'}
          </h4>
          <p className="text-xs text-dark-400 mt-0.5">
            {player.position || 'N/A'}
          </p>
        </div>
        <div className={`text-lg font-bold ${colors.text} ml-3`}>
          {score.toFixed(1)}
        </div>
      </div>

      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-dark-400">Impact Score</span>
          <span className={`text-xs font-medium ${colors.text}`}>
            {getImpactLabel(score)}
          </span>
        </div>
        <div className="w-full h-2 bg-dark-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${colors.bar} transition-all duration-500`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 text-dark-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="12" cy="12" r="10" />
          </svg>
          <span className="text-dark-300">
            <span className="font-medium text-dark-200">{player.goals ?? 0}</span> goals
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 text-dark-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
          </svg>
          <span className="text-dark-300">
            <span className="font-medium text-dark-200">{player.assists ?? 0}</span> assists
          </span>
        </div>
      </div>
    </div>
  );
};

const PlayerImpact = ({ players = [], loading = false }) => {
  const sortedPlayers = useMemo(() => {
    if (!players || players.length === 0) return [];
    return [...players].sort((a, b) => (b.impact_score ?? 0) - (a.impact_score ?? 0));
  }, [players]);

  if (loading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-dark-100 mb-4">Player Impact</h3>
        <LoadingSpinner message="Loading player data..." />
      </div>
    );
  }

  if (!players || players.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-dark-100 mb-4">Player Impact</h3>
        <div className="text-center py-8">
          <svg className="mx-auto h-12 w-12 text-dark-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
          <p className="mt-2 text-dark-400 text-sm">No player data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-dark-100">Player Impact</h3>
        <span className="text-xs text-dark-400">
          {sortedPlayers.length} player{sortedPlayers.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {sortedPlayers.map((player, idx) => (
          <PlayerCard key={player.id || player.name || idx} player={player} />
        ))}
      </div>
    </div>
  );
};

export default PlayerImpact;
