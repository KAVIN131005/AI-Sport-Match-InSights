import React from 'react';
import LoadingSpinner from './LoadingSpinner';

const LeagueTable = ({ standings = [], loading = false }) => {
  if (loading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-dark-100 mb-4">League Standings</h3>
        <LoadingSpinner message="Loading standings..." />
      </div>
    );
  }

  if (!standings || standings.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-dark-100 mb-4">League Standings</h3>
        <div className="text-center py-8">
          <svg className="mx-auto h-12 w-12 text-dark-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" />
          </svg>
          <p className="mt-2 text-dark-400 text-sm">No standings data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <h3 className="text-lg font-semibold text-dark-100 mb-4 px-1">League Standings</h3>

      <div className="overflow-x-auto -mx-1">
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr className="border-b border-dark-700">
              <th className="text-center py-3 px-2 text-xs font-semibold text-dark-400 uppercase tracking-wider w-10">
                #
              </th>
              <th className="text-left py-3 px-2 text-xs font-semibold text-dark-400 uppercase tracking-wider">
                Team
              </th>
              <th className="text-center py-3 px-2 text-xs font-semibold text-dark-400 uppercase tracking-wider w-10">
                P
              </th>
              <th className="text-center py-3 px-2 text-xs font-semibold text-dark-400 uppercase tracking-wider w-10">
                W
              </th>
              <th className="text-center py-3 px-2 text-xs font-semibold text-dark-400 uppercase tracking-wider w-10">
                D
              </th>
              <th className="text-center py-3 px-2 text-xs font-semibold text-dark-400 uppercase tracking-wider w-10">
                L
              </th>
              <th className="text-center py-3 px-2 text-xs font-semibold text-dark-400 uppercase tracking-wider w-10">
                GF
              </th>
              <th className="text-center py-3 px-2 text-xs font-semibold text-dark-400 uppercase tracking-wider w-10">
                GA
              </th>
              <th className="text-center py-3 px-2 text-xs font-semibold text-dark-400 uppercase tracking-wider w-10">
                GD
              </th>
              <th className="text-center py-3 px-2 text-xs font-semibold text-dark-400 uppercase tracking-wider w-12">
                Pts
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-800/50">
            {standings.map((team, idx) => {
              const rank = team.rank ?? idx + 1;
              const isTopFour = rank <= 4;
              const gd = team.goal_difference ?? (team.goals_for ?? 0) - (team.goals_against ?? 0);
              const gdDisplay = gd > 0 ? `+${gd}` : gd;

              return (
                <tr
                  key={team.team_id || team.name || idx}
                  className={`
                    transition-colors duration-150 hover:bg-dark-800/50
                    ${idx % 2 === 0 ? 'bg-dark-900/30' : 'bg-transparent'}
                    ${isTopFour ? 'border-l-2 border-l-primary-600' : 'border-l-2 border-l-transparent'}
                  `}
                >
                  <td className="py-2.5 px-2 text-center">
                    <span
                      className={`text-xs font-bold ${
                        rank === 1
                          ? 'text-amber-400'
                          : isTopFour
                          ? 'text-primary-400'
                          : 'text-dark-400'
                      }`}
                    >
                      {rank}
                    </span>
                  </td>
                  <td className="py-2.5 px-2">
                    <div className="flex items-center gap-2">
                      {team.badge && (
                        <img
                          src={team.badge}
                          alt={team.name || ''}
                          className="w-5 h-5 object-contain flex-shrink-0"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      )}
                      <span className="text-dark-100 font-medium text-sm truncate">
                        {team.name || '--'}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 px-2 text-center text-dark-300 text-xs">
                    {team.played ?? team.matches_played ?? '--'}
                  </td>
                  <td className="py-2.5 px-2 text-center text-dark-300 text-xs">
                    {team.win ?? '--'}
                  </td>
                  <td className="py-2.5 px-2 text-center text-dark-300 text-xs">
                    {team.draw ?? '--'}
                  </td>
                  <td className="py-2.5 px-2 text-center text-dark-300 text-xs">
                    {team.loss ?? '--'}
                  </td>
                  <td className="py-2.5 px-2 text-center text-dark-300 text-xs">
                    {team.goals_for ?? '--'}
                  </td>
                  <td className="py-2.5 px-2 text-center text-dark-300 text-xs">
                    {team.goals_against ?? '--'}
                  </td>
                  <td className="py-2.5 px-2 text-center text-xs">
                    <span
                      className={`font-medium ${
                        gd > 0
                          ? 'text-emerald-400'
                          : gd < 0
                          ? 'text-red-400'
                          : 'text-dark-400'
                      }`}
                    >
                      {gdDisplay}
                    </span>
                  </td>
                  <td className="py-2.5 px-2 text-center">
                    <span className="text-sm font-bold text-dark-100">
                      {team.points ?? '--'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeagueTable;
