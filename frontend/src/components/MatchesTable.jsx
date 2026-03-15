import React, { useState, useMemo } from 'react';
import LoadingSpinner from './LoadingSpinner';

const ROWS_PER_PAGE = 10;

const ResultBadge = ({ result }) => {
  if (!result) return <span className="text-dark-400">--</span>;

  const normalized = result.toString().toUpperCase().trim();

  if (normalized === 'W' || normalized === 'WIN') {
    return <span className="badge-win">W</span>;
  }
  if (normalized === 'D' || normalized === 'DRAW') {
    return <span className="badge-draw">D</span>;
  }
  if (normalized === 'L' || normalized === 'LOSS') {
    return <span className="badge-loss">L</span>;
  }

  return <span className="text-dark-400">{result}</span>;
};

const TeamBadge = ({ src, alt }) => {
  if (!src) return null;
  return (
    <img
      src={src}
      alt={alt || 'Team badge'}
      className="w-5 h-5 object-contain inline-block mr-1.5"
      onError={(e) => {
        e.target.style.display = 'none';
      }}
    />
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

const MatchesTable = ({ matches = [], loading = false }) => {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = useMemo(() => {
    if (!matches || matches.length === 0) return 1;
    return Math.ceil(matches.length / ROWS_PER_PAGE);
  }, [matches]);

  const paginatedMatches = useMemo(() => {
    if (!matches || matches.length === 0) return [];
    const start = (currentPage - 1) * ROWS_PER_PAGE;
    return matches.slice(start, start + ROWS_PER_PAGE);
  }, [matches, currentPage]);

  const handlePrev = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNext = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  if (loading) {
    return (
      <div className="card">
        <LoadingSpinner message="Loading matches..." />
      </div>
    );
  }

  if (!matches || matches.length === 0) {
    return (
      <div className="card">
        <div className="text-center py-8">
          <svg className="mx-auto h-12 w-12 text-dark-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
          </svg>
          <p className="mt-2 text-dark-400 text-sm">No matches found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-dark-700">
              <th className="text-left py-3 px-4 text-xs font-semibold text-dark-400 uppercase tracking-wider">
                Date
              </th>
              <th className="text-right py-3 px-4 text-xs font-semibold text-dark-400 uppercase tracking-wider">
                Home
              </th>
              <th className="text-center py-3 px-4 text-xs font-semibold text-dark-400 uppercase tracking-wider">
                Score
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-dark-400 uppercase tracking-wider">
                Away
              </th>
              <th className="text-center py-3 px-4 text-xs font-semibold text-dark-400 uppercase tracking-wider">
                Result
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-800">
            {paginatedMatches.map((match, idx) => {
              const score =
                match.home_score !== undefined && match.away_score !== undefined
                  ? `${match.home_score} - ${match.away_score}`
                  : match.score || '--';

              return (
                <tr
                  key={match.id || idx}
                  className="hover:bg-dark-800/50 transition-colors duration-150"
                >
                  <td className="py-3 px-4 text-dark-300 whitespace-nowrap">
                    {formatDate(match.date)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      <span className="text-dark-100 font-medium">
                        {match.home_team || '--'}
                      </span>
                      <TeamBadge src={match.home_badge} alt={match.home_team} />
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="font-mono font-bold text-dark-100 bg-dark-800 px-2.5 py-1 rounded">
                      {score}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <TeamBadge src={match.away_badge} alt={match.away_team} />
                      <span className="text-dark-100 font-medium">
                        {match.away_team || '--'}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <ResultBadge result={match.result} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-dark-700">
          <p className="text-xs text-dark-400">
            Showing {(currentPage - 1) * ROWS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ROWS_PER_PAGE, matches.length)} of{' '}
            {matches.length} matches
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-dark-800 text-dark-300 hover:bg-dark-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Prev
            </button>
            <span className="text-xs text-dark-400">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={handleNext}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-dark-800 text-dark-300 hover:bg-dark-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MatchesTable;
