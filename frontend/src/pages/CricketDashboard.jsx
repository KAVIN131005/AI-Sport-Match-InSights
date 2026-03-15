import React, { useState, useMemo, useCallback } from 'react';
import { IoFootball, IoTrophy, IoStatsChart } from 'react-icons/io5';
import { MdDashboard } from 'react-icons/md';
import useApi from '../hooks/useApi';
import {
  getRecentCricketMatches,
  getCricketTeams,
  getCricketModelStatus,
  fetchCricketMatches,
  trainCricketModel,
  getCricketPerformanceTrend,
} from '../services/cricket_api';
import StatsCard from '../components/StatsCard';
import LoadingSpinner from '../components/LoadingSpinner';

const CricketDashboard = () => {
  const [fetchingData, setFetchingData] = useState(false);
  const [fetchMessage, setFetchMessage] = useState('');
  const [trainingModel, setTrainingModel] = useState(false);
  const [trainMessage, setTrainMessage] = useState('');

  const {
    data: matchesData,
    loading: matchesLoading,
    error: matchesError,
    execute: reloadMatches,
  } = useApi(getRecentCricketMatches, [20], true);

  const {
    data: teamsData,
    loading: teamsLoading,
    error: teamsError,
  } = useApi(getCricketTeams, null, true);

  const {
    data: modelData,
    loading: modelLoading,
    execute: reloadModelStatus,
  } = useApi(getCricketModelStatus, null, true);

  const matches = useMemo(() => {
    if (!matchesData) return [];
    return Array.isArray(matchesData) ? matchesData : matchesData.matches || [];
  }, [matchesData]);

  const teams = useMemo(() => {
    if (!teamsData) return [];
    return Array.isArray(teamsData) ? teamsData : teamsData.teams || [];
  }, [teamsData]);

  const avgRuns = useMemo(() => {
    if (!matches || matches.length === 0) return '0.00';
    let totalRuns = 0;
    let counted = 0;
    matches.forEach((m) => {
      const t1Runs = m.team1_runs ?? null;
      const t2Runs = m.team2_runs ?? null;
      if (t1Runs !== null && t2Runs !== null) {
        totalRuns += t1Runs + t2Runs;
        counted += 1;
      }
    });
    return counted > 0 ? (totalRuns / counted).toFixed(1) : '0.00';
  }, [matches]);

  const quickStats = useMemo(() => {
    if (!matches || matches.length === 0) {
      return { topTeam: '--', topTeamWinRate: '--', highestScoringTeam: '--', highestRuns: 0 };
    }

    const teamMap = {};
    matches.forEach((m) => {
      const team1 = m.batting_first_team;
      const team2 = m.batting_second_team;
      if (!team1 || !team2) return;

      if (!teamMap[team1]) teamMap[team1] = { wins: 0, total: 0, runs: 0 };
      if (!teamMap[team2]) teamMap[team2] = { wins: 0, total: 0, runs: 0 };

      teamMap[team1].total += 1;
      teamMap[team2].total += 1;

      const t1Runs = m.team1_runs ?? 0;
      const t2Runs = m.team2_runs ?? 0;
      teamMap[team1].runs += t1Runs;
      teamMap[team2].runs += t2Runs;

      if (m.result === 'team1_win') teamMap[team1].wins += 1;
      else if (m.result === 'team2_win') teamMap[team2].wins += 1;
    });

    let topTeam = '--';
    let topTeamWinRate = 0;
    let highestScoringTeam = '--';
    let highestRuns = 0;

    Object.entries(teamMap).forEach(([team, stats]) => {
      const winRate = stats.total > 0 ? (stats.wins / stats.total) * 100 : 0;
      if (winRate > topTeamWinRate) {
        topTeamWinRate = winRate;
        topTeam = team;
      }
      if (stats.runs > highestRuns) {
        highestRuns = stats.runs;
        highestScoringTeam = team;
      }
    });

    return {
      topTeam,
      topTeamWinRate: topTeamWinRate.toFixed(1) + '%',
      highestScoringTeam,
      highestRuns,
    };
  }, [matches]);

  const handleFetchData = useCallback(async () => {
    setFetchingData(true);
    setFetchMessage('');
    try {
      const res = await fetchCricketMatches();
      const msg = res.data?.message || 'IPL data fetched successfully!';
      setFetchMessage(msg);
      await reloadMatches(20);
    } catch (err) {
      setFetchMessage(err.response?.data?.detail || err.message || 'Failed to fetch IPL data');
    } finally {
      setFetchingData(false);
    }
  }, [reloadMatches]);

  const handleTrainModel = useCallback(async () => {
    setTrainingModel(true);
    setTrainMessage('');
    try {
      const res = await trainCricketModel();
      const msg = res.data?.message || 'Model trained successfully!';
      setTrainMessage(`Accuracy: ${(res.data?.accuracy * 100).toFixed(1)}%`);
      await reloadModelStatus();
    } catch (err) {
      setTrainMessage(err.response?.data?.detail || err.message || 'Failed to train model');
    } finally {
      setTrainingModel(false);
    }
  }, [reloadModelStatus]);

  const modelStatusText = useMemo(() => {
    if (modelLoading) return 'Checking...';
    if (!modelData) return 'Unknown';
    if (modelData.trained) return 'Ready';
    return 'Not Trained';
  }, [modelData, modelLoading]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-dark-100 flex items-center gap-3">
            <MdDashboard className="text-primary-400" />
            Cricket IPL 2026
          </h1>
          <p className="text-dark-400 text-sm mt-1">IPL match analysis and predictions</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            className="btn-primary flex items-center gap-2"
            onClick={handleFetchData}
            disabled={fetchingData}
          >
            {fetchingData ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Fetching...
              </>
            ) : (
              <>
                <IoFootball className="w-4 h-4" />
                Fetch Data
              </>
            )}
          </button>

          <button
            className="btn-secondary flex items-center gap-2"
            onClick={handleTrainModel}
            disabled={trainingModel}
          >
            {trainingModel ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Training...
              </>
            ) : (
              <>
                <IoStatsChart className="w-4 h-4" />
                Train Model
              </>
            )}
          </button>
        </div>
      </div>

      {fetchMessage && (
        <div className={`card text-sm ${fetchMessage.toLowerCase().includes('fail') || fetchMessage.toLowerCase().includes('error') ? 'border-red-500/50 text-red-400' : 'border-emerald-500/50 text-emerald-400'}`}>
          {fetchMessage}
        </div>
      )}
      {trainMessage && (
        <div className={`card text-sm ${trainMessage.toLowerCase().includes('fail') || trainMessage.toLowerCase().includes('error') ? 'border-red-500/50 text-red-400' : 'border-emerald-500/50 text-emerald-400'}`}>
          {trainMessage}
        </div>
      )}

      {(matchesError || teamsError) && (
        <div className="card border-red-500/50">
          <p className="text-red-400 text-sm">
            {matchesError || teamsError}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          icon={<IoFootball />}
          label="Total Matches"
          value={matchesLoading ? '...' : matches.length}
          color="primary"
        />
        <StatsCard
          icon={<IoTrophy />}
          label="Teams"
          value={teamsLoading ? '...' : teams.length}
          color="emerald"
        />
        <StatsCard
          icon={<IoStatsChart />}
          label="Model Status"
          value={modelStatusText}
          color={modelStatusText === 'Ready' ? 'emerald' : 'amber'}
        />
        <StatsCard
          icon={<IoFootball />}
          label="Avg Runs/Match"
          value={matchesLoading ? '...' : avgRuns}
          color="cyan"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-dark-100 mb-3">Recent Matches</h2>
          <div className="card overflow-hidden">
            {matchesLoading ? (
              <LoadingSpinner message="Loading matches..." />
            ) : matches.length === 0 ? (
              <div className="text-center py-8 text-dark-400">No matches loaded yet. Click "Fetch Data" to start.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-dark-700">
                      <th className="text-left py-3 px-4">Date</th>
                      <th>Team 1</th>
                      <th>Runs</th>
                      <th>Team 2</th>
                      <th>Runs</th>
                      <th>Venue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matches.slice(0, 5).map((match, idx) => (
                      <tr key={idx} className="border-b border-dark-800">
                        <td className="py-2 px-4 text-dark-300">{match.date || '-'}</td>
                        <td className="py-2 px-4 text-dark-100">{match.batting_first_team}</td>
                        <td className="py-2 px-4 text-center font-semibold">{match.team1_runs}/{match.team1_wickets}</td>
                        <td className="py-2 px-4 text-dark-100">{match.batting_second_team}</td>
                        <td className="py-2 px-4 text-center font-semibold">{match.team2_runs}/{match.team2_wickets}</td>
                        <td className="py-2 px-4 text-dark-300 text-xs">{match.venue || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <h2 className="text-lg font-semibold text-dark-100 mb-3">Quick Stats</h2>
          <div className="card space-y-5">
            <div>
              <p className="text-xs font-medium text-dark-400 uppercase tracking-wider mb-1">
                Top Team by Wins
              </p>
              <p className="text-lg font-bold text-primary-400">
                {quickStats.topTeam}
              </p>
              <p className="text-xs text-dark-400 mt-0.5">
                Win Rate: {quickStats.topTeamWinRate}
              </p>
            </div>

            <div className="border-t border-dark-700 pt-5">
              <p className="text-xs font-medium text-dark-400 uppercase tracking-wider mb-1">
                Highest Scoring Team
              </p>
              <p className="text-lg font-bold text-emerald-400">
                {quickStats.highestScoringTeam}
              </p>
              <p className="text-xs text-dark-400 mt-0.5">
                Total Runs: {quickStats.highestRuns}
              </p>
            </div>

            <div className="border-t border-dark-700 pt-5">
              <p className="text-xs font-medium text-dark-400 uppercase tracking-wider mb-1">
                Matches Loaded
              </p>
              <p className="text-lg font-bold text-dark-100">
                {matches.length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CricketDashboard;
