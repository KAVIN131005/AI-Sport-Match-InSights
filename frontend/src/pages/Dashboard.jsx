import React, { useState, useMemo, useCallback } from 'react';
import { IoFootball, IoTrophy, IoStatsChart } from 'react-icons/io5';
import { MdDashboard } from 'react-icons/md';
import useApi from '../hooks/useApi';
import {
  getRecentMatches,
  getTeams,
  getModelStatus,
  fetchMatches,
  trainModel,
  getPerformanceTrend,
} from '../services/api';
import StatsCard from '../components/StatsCard';
import LoadingSpinner from '../components/LoadingSpinner';
import MatchesTable from '../components/MatchesTable';
import PerformanceTrends from '../components/PerformanceTrends';

const Dashboard = () => {
  const [fetchingData, setFetchingData] = useState(false);
  const [fetchMessage, setFetchMessage] = useState('');
  const [trainingModel, setTrainingModel] = useState(false);
  const [trainMessage, setTrainMessage] = useState('');

  const {
    data: matchesData,
    loading: matchesLoading,
    error: matchesError,
    execute: reloadMatches,
  } = useApi(getRecentMatches, [20], true);

  const {
    data: teamsData,
    loading: teamsLoading,
    error: teamsError,
  } = useApi(getTeams, null, true);

  const {
    data: modelData,
    loading: modelLoading,
    execute: reloadModelStatus,
  } = useApi(getModelStatus, null, true);

  // Derive the matches array from the response
  const matches = useMemo(() => {
    if (!matchesData) return [];
    return Array.isArray(matchesData) ? matchesData : matchesData.matches || [];
  }, [matchesData]);

  // Derive teams list
  const teams = useMemo(() => {
    if (!teamsData) return [];
    return Array.isArray(teamsData) ? teamsData : teamsData.teams || [];
  }, [teamsData]);

  // Compute average goals per match
  const avgGoals = useMemo(() => {
    if (!matches || matches.length === 0) return '0.00';
    let totalGoals = 0;
    let counted = 0;
    matches.forEach((m) => {
      const homeScore = m.home_score ?? null;
      const awayScore = m.away_score ?? null;
      if (homeScore !== null && awayScore !== null) {
        totalGoals += homeScore + awayScore;
        counted += 1;
      }
    });
    return counted > 0 ? (totalGoals / counted).toFixed(2) : '0.00';
  }, [matches]);

  // Find top team by win rate and highest scoring team
  const quickStats = useMemo(() => {
    if (!matches || matches.length === 0) {
      return { topTeam: '--', topTeamWinRate: '--', highestScoringTeam: '--', highestGoals: 0 };
    }

    const teamMap = {};
    matches.forEach((m) => {
      const home = m.home_team;
      const away = m.away_team;
      if (!home || !away) return;

      if (!teamMap[home]) teamMap[home] = { wins: 0, total: 0, goals: 0 };
      if (!teamMap[away]) teamMap[away] = { wins: 0, total: 0, goals: 0 };

      teamMap[home].total += 1;
      teamMap[away].total += 1;

      const hScore = m.home_score ?? 0;
      const aScore = m.away_score ?? 0;
      teamMap[home].goals += hScore;
      teamMap[away].goals += aScore;

      if (hScore > aScore) teamMap[home].wins += 1;
      else if (aScore > hScore) teamMap[away].wins += 1;
    });

    let topTeam = '--';
    let topTeamWinRate = 0;
    let highestScoringTeam = '--';
    let highestGoals = 0;

    Object.entries(teamMap).forEach(([team, stats]) => {
      const winRate = stats.total > 0 ? (stats.wins / stats.total) * 100 : 0;
      if (winRate > topTeamWinRate) {
        topTeamWinRate = winRate;
        topTeam = team;
      }
      if (stats.goals > highestGoals) {
        highestGoals = stats.goals;
        highestScoringTeam = team;
      }
    });

    return {
      topTeam,
      topTeamWinRate: topTeamWinRate.toFixed(1) + '%',
      highestScoringTeam,
      highestGoals,
    };
  }, [matches]);

  // Performance trend for the top team
  const {
    data: trendData,
    loading: trendLoading,
    execute: fetchTrend,
  } = useApi(getPerformanceTrend, null, false);

  // Fetch trend when quickStats.topTeam changes and is valid
  React.useEffect(() => {
    if (quickStats.topTeam && quickStats.topTeam !== '--') {
      fetchTrend(quickStats.topTeam, 10);
    }
  }, [quickStats.topTeam]); // eslint-disable-line react-hooks/exhaustive-deps

  const trendArray = useMemo(() => {
    if (!trendData) return [];
    return Array.isArray(trendData) ? trendData : trendData.trend || trendData.data || [];
  }, [trendData]);

  // Model status display
  const modelStatusText = useMemo(() => {
    if (modelLoading) return 'Checking...';
    if (!modelData) return 'Unknown';
    if (modelData.trained || modelData.status === 'ready' || modelData.is_trained) return 'Ready';
    return 'Not Trained';
  }, [modelData, modelLoading]);

  const modelStatusColor = useMemo(() => {
    if (modelStatusText === 'Ready') return 'emerald';
    if (modelStatusText === 'Not Trained') return 'red';
    return 'amber';
  }, [modelStatusText]);

  // Handlers
  const handleFetchData = useCallback(async () => {
    setFetchingData(true);
    setFetchMessage('');
    try {
      const res = await fetchMatches();
      const msg = res.data?.message || res.data?.detail || 'Data fetched successfully!';
      setFetchMessage(msg);
      await reloadMatches(20);
    } catch (err) {
      setFetchMessage(err.response?.data?.detail || err.message || 'Failed to fetch data');
    } finally {
      setFetchingData(false);
    }
  }, [reloadMatches]);

  const handleTrainModel = useCallback(async () => {
    setTrainingModel(true);
    setTrainMessage('');
    try {
      const res = await trainModel();
      const msg = res.data?.message || res.data?.detail || 'Model trained successfully!';
      setTrainMessage(msg);
      await reloadModelStatus();
    } catch (err) {
      setTrainMessage(err.response?.data?.detail || err.message || 'Failed to train model');
    } finally {
      setTrainingModel(false);
    }
  }, [reloadModelStatus]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-dark-100 flex items-center gap-3">
            <MdDashboard className="text-primary-400" />
            Dashboard
          </h1>
          <p className="text-dark-400 text-sm mt-1">Overview of match data and model status</p>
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

      {/* Status Messages */}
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

      {/* Error State */}
      {(matchesError || teamsError) && (
        <div className="card border-red-500/50">
          <p className="text-red-400 text-sm">
            {matchesError || teamsError}
          </p>
        </div>
      )}

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          icon={<IoFootball />}
          label="Total Matches"
          value={matchesLoading ? '...' : matches.length}
          color="primary"
        />
        <StatsCard
          icon={<IoTrophy />}
          label="Teams Available"
          value={teamsLoading ? '...' : teams.length}
          color="emerald"
        />
        <StatsCard
          icon={<IoStatsChart />}
          label="Model Status"
          value={modelStatusText}
          color={modelStatusColor}
        />
        <StatsCard
          icon={<IoFootball />}
          label="Avg Goals/Match"
          value={matchesLoading ? '...' : avgGoals}
          color="cyan"
        />
      </div>

      {/* Main Content: Matches Table + Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - 2/3 */}
        <div className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-dark-100 mb-3">Recent Matches</h2>
          <MatchesTable matches={matches} loading={matchesLoading} />
        </div>

        {/* Right Column - 1/3 */}
        <div className="lg:col-span-1">
          <h2 className="text-lg font-semibold text-dark-100 mb-3">Quick Stats</h2>
          <div className="card space-y-5">
            <div>
              <p className="text-xs font-medium text-dark-400 uppercase tracking-wider mb-1">
                Top Team by Win Rate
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
                Total Goals: {quickStats.highestGoals}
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

      {/* Performance Trends for Top Team */}
      {quickStats.topTeam && quickStats.topTeam !== '--' && (
        <div>
          <h2 className="text-lg font-semibold text-dark-100 mb-3">
            Performance Trends - {quickStats.topTeam}
          </h2>
          {trendLoading ? (
            <div className="card">
              <LoadingSpinner message={`Loading trends for ${quickStats.topTeam}...`} />
            </div>
          ) : (
            <PerformanceTrends data={trendArray} team={quickStats.topTeam} />
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
