import React, { useState, useMemo, useCallback } from 'react';
import { IoTrophy } from 'react-icons/io5';
import useApi from '../hooks/useApi';
import {
  getCricketTeams,
  getCricketStandings,
  getCricketTeamStats,
  getCricketPerformanceTrend,
} from '../services/cricket_api';
import LoadingSpinner from '../components/LoadingSpinner';
import LeagueTable from '../components/LeagueTable';
import PerformanceTrends from '../components/PerformanceTrends';
import TeamComparison from '../components/TeamComparison';

const CricketTeams = () => {
  const [selectedTeam, setSelectedTeam] = useState('');
  const [compareTeam, setCompareTeam] = useState('');

  // Team stats states
  const [teamStatsData, setTeamStatsData] = useState(null);
  const [teamStatsLoading, setTeamStatsLoading] = useState(false);
  const [teamStatsError, setTeamStatsError] = useState('');

  // Performance trend states
  const [trendData, setTrendData] = useState(null);
  const [trendLoading, setTrendLoading] = useState(false);

  // Comparison stats states
  const [compareStatsData, setCompareStatsData] = useState(null);
  const [compareStatsLoading, setCompareStatsLoading] = useState(false);

  // Fetch standings and teams on mount
  const {
    data: standingsData,
    loading: standingsLoading,
    error: standingsError,
  } = useApi(getCricketStandings, null, true);

  const {
    data: teamsData,
    loading: teamsLoading,
    error: teamsError,
  } = useApi(getCricketTeams, null, true);

  const standings = useMemo(() => {
    if (!standingsData) return [];
    return Array.isArray(standingsData) ? standingsData : standingsData.standings || standingsData.table || [];
  }, [standingsData]);

  const teams = useMemo(() => {
    if (!teamsData) return [];
    return Array.isArray(teamsData) ? teamsData : teamsData.teams || [];
  }, [teamsData]);

  const trendArray = useMemo(() => {
    if (!trendData) return [];
    return Array.isArray(trendData) ? trendData : trendData.trend || trendData.data || [];
  }, [trendData]);

  // Handle team selection
  const handleTeamSelect = useCallback(async (teamName) => {
    setSelectedTeam(teamName);
    setCompareTeam('');
    setCompareStatsData(null);

    if (!teamName) {
      setTeamStatsData(null);
      setTrendData(null);
      return;
    }

    // Fetch team stats and trend in parallel
    setTeamStatsLoading(true);
    setTeamStatsError('');
    setTrendLoading(true);

    try {
      const [statsRes, trendRes] = await Promise.allSettled([
        getCricketTeamStats(teamName),
        getCricketPerformanceTrend(teamName),
      ]);

      if (statsRes.status === 'fulfilled') {
        setTeamStatsData(statsRes.value.data);
      } else {
        setTeamStatsError(
          statsRes.reason?.response?.data?.detail ||
          statsRes.reason?.message ||
          'Failed to load team stats'
        );
        setTeamStatsData(null);
      }

      if (trendRes.status === 'fulfilled') {
        setTrendData(trendRes.value.data);
      } else {
        setTrendData(null);
      }
    } finally {
      setTeamStatsLoading(false);
      setTrendLoading(false);
    }
  }, []);

  // Handle comparison team selection
  const handleCompareTeamSelect = useCallback(async (teamName) => {
    setCompareTeam(teamName);

    if (!teamName) {
      setCompareStatsData(null);
      return;
    }

    setCompareStatsLoading(true);
    try {
      const res = await getCricketTeamStats(teamName);
      setCompareStatsData(res.data);
    } catch {
      setCompareStatsData(null);
    } finally {
      setCompareStatsLoading(false);
    }
  }, []);

  // Derive display stats from team stats data
  const displayStats = useMemo(() => {
    if (!teamStatsData) return null;
    return {
      wins: teamStatsData.wins ?? 0,
      losses: teamStatsData.losses ?? 0,
      runsScored: teamStatsData.avg_runs_scored ?? 0,
      runsConceded: teamStatsData.avg_runs_conceded ?? 0,
      strikeRate: teamStatsData.strike_rate ?? 0,
      economyRate: teamStatsData.economy_rate ?? 0,
      winRate: teamStatsData.win_percentage ?? 0,
      matchesPlayed: teamStatsData.matches_played ?? 0,
    };
  }, [teamStatsData]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold gradient-text flex items-center gap-3">
          <IoTrophy className="text-primary-400 flex-shrink-0" />
          IPL Standings & Team Analysis
        </h1>
        <p className="text-dark-400 text-sm mt-1">
          View IPL points table and analyze individual team performance
        </p>
      </div>

      {/* Error States */}
      {(standingsError || teamsError) && (
        <div className="card border-red-500/50">
          <p className="text-red-400 text-sm">{standingsError || teamsError}</p>
        </div>
      )}

      {/* League Table */}
      <LeagueTable standings={standings} loading={standingsLoading} />

      {/* Team Selector */}
      <div className="card">
        <h2 className="text-lg font-semibold text-dark-100 mb-4">Team Analysis</h2>
        <div className="max-w-md">
          <label className="block text-xs font-medium text-dark-400 uppercase tracking-wider mb-2">
            Select a Team
          </label>
          <select
            className="select-field w-full"
            value={selectedTeam}
            onChange={(e) => handleTeamSelect(e.target.value)}
            disabled={teamsLoading}
          >
            <option value="">Choose a team to analyze...</option>
            {teams.map((team) => {
              const name = typeof team === 'string' ? team : team.name || team.team;
              return (
                <option key={name} value={name}>
                  {name}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Team Stats */}
      {selectedTeam && (
        <div className="space-y-6">
          {teamStatsLoading ? (
            <div className="card">
              <LoadingSpinner message={`Loading stats for ${selectedTeam}...`} />
            </div>
          ) : teamStatsError ? (
            <div className="card border-red-500/50">
              <p className="text-red-400 text-sm">{teamStatsError}</p>
            </div>
          ) : displayStats ? (
            <div className="card">
              <h3 className="text-lg font-semibold text-dark-100 mb-4">
                {selectedTeam} - Season Statistics
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
                <div className="bg-dark-800/50 rounded-xl p-4 text-center">
                  <p className="text-xs text-dark-400 uppercase tracking-wider mb-1">Played</p>
                  <p className="text-2xl font-bold text-dark-100">{displayStats.matchesPlayed}</p>
                </div>
                <div className="bg-dark-800/50 rounded-xl p-4 text-center">
                  <p className="text-xs text-dark-400 uppercase tracking-wider mb-1">Wins</p>
                  <p className="text-2xl font-bold text-emerald-400">{displayStats.wins}</p>
                </div>
                <div className="bg-dark-800/50 rounded-xl p-4 text-center">
                  <p className="text-xs text-dark-400 uppercase tracking-wider mb-1">Losses</p>
                  <p className="text-2xl font-bold text-red-400">{displayStats.losses}</p>
                </div>
                <div className="bg-dark-800/50 rounded-xl p-4 text-center">
                  <p className="text-xs text-dark-400 uppercase tracking-wider mb-1">Avg Runs</p>
                  <p className="text-2xl font-bold text-primary-400">{displayStats.runsScored.toFixed(1)}</p>
                </div>
                <div className="bg-dark-800/50 rounded-xl p-4 text-center">
                  <p className="text-xs text-dark-400 uppercase tracking-wider mb-1">Strike Rate</p>
                  <p className="text-2xl font-bold text-cyan-400">{displayStats.strikeRate.toFixed(2)}</p>
                </div>
                <div className="bg-dark-800/50 rounded-xl p-4 text-center">
                  <p className="text-xs text-dark-400 uppercase tracking-wider mb-1">Economy</p>
                  <p className="text-2xl font-bold text-dark-300">{displayStats.economyRate.toFixed(2)}</p>
                </div>
                <div className="bg-dark-800/50 rounded-xl p-4 text-center">
                  <p className="text-xs text-dark-400 uppercase tracking-wider mb-1">Win %</p>
                  <p className="text-2xl font-bold text-cyan-400">
                    {typeof displayStats.winRate === 'number'
                      ? displayStats.winRate.toFixed(1) + '%'
                      : displayStats.winRate}
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {/* Performance Trends */}
          {trendLoading ? (
            <div className="card">
              <LoadingSpinner message={`Loading performance trends for ${selectedTeam}...`} />
            </div>
          ) : (
            <PerformanceTrends data={trendArray} team={selectedTeam} />
          )}

          {/* Team Comparison Section */}
          <div className="card">
            <h3 className="text-lg font-semibold text-dark-100 mb-4">Compare with Another Team</h3>
            <div className="max-w-md">
              <label className="block text-xs font-medium text-dark-400 uppercase tracking-wider mb-2">
                Select Second Team
              </label>
              <select
                className="select-field w-full"
                value={compareTeam}
                onChange={(e) => handleCompareTeamSelect(e.target.value)}
                disabled={teamsLoading}
              >
                <option value="">Choose a team to compare...</option>
                {teams
                  .filter((team) => {
                    const name = typeof team === 'string' ? team : team.name || team.team;
                    return name !== selectedTeam;
                  })
                  .map((team) => {
                    const name = typeof team === 'string' ? team : team.name || team.team;
                    return (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    );
                  })}
              </select>
            </div>
          </div>

          {/* Team Comparison Chart */}
          {compareStatsLoading && (
            <div className="card">
              <LoadingSpinner message={`Loading stats for ${compareTeam}...`} />
            </div>
          )}
          {compareTeam && teamStatsData && compareStatsData && !compareStatsLoading && (
            <TeamComparison stats1={teamStatsData} stats2={compareStatsData} />
          )}
        </div>
      )}
    </div>
  );
};

export default CricketTeams;
