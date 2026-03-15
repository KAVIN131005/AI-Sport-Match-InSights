import React, { useState, useMemo, useCallback } from 'react';
import { IoStatsChart } from 'react-icons/io5';
import useApi from '../hooks/useApi';
import {
  getTeams,
  predictMatch,
  getExpectedGoals,
  getHeadToHead,
  getTeamStats,
} from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import WinProbability from '../components/WinProbability';
import ExpectedGoals from '../components/ExpectedGoals';
import HeadToHead from '../components/HeadToHead';
import TeamComparison from '../components/TeamComparison';

const Predictions = () => {
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [predicting, setPredicting] = useState(false);
  const [predictionError, setPredictionError] = useState('');

  const [predictionResult, setPredictionResult] = useState(null);
  const [xgData, setXgData] = useState(null);
  const [h2hData, setH2hData] = useState(null);
  const [homeStats, setHomeStats] = useState(null);
  const [awayStats, setAwayStats] = useState(null);

  const {
    data: teamsData,
    loading: teamsLoading,
    error: teamsError,
  } = useApi(getTeams, null, true);

  const teams = useMemo(() => {
    if (!teamsData) return [];
    return Array.isArray(teamsData) ? teamsData : teamsData.teams || [];
  }, [teamsData]);

  // Determine predicted outcome from prediction result
  const predictedOutcome = useMemo(() => {
    if (!predictionResult) return null;

    const probs = predictionResult.probabilities || predictionResult;
    const homeWin = probs.home_win ?? 0;
    const draw = probs.draw ?? 0;
    const awayWin = probs.away_win ?? 0;

    if (homeWin >= draw && homeWin >= awayWin) {
      return { label: 'Home Win', team: homeTeam, color: 'emerald' };
    }
    if (awayWin >= draw && awayWin >= homeWin) {
      return { label: 'Away Win', team: awayTeam, color: 'rose' };
    }
    return { label: 'Draw', team: null, color: 'amber' };
  }, [predictionResult, homeTeam, awayTeam]);

  const probabilities = useMemo(() => {
    if (!predictionResult) return null;
    return predictionResult.probabilities || predictionResult;
  }, [predictionResult]);

  const handlePredict = useCallback(async () => {
    if (!homeTeam || !awayTeam) return;
    if (homeTeam === awayTeam) {
      setPredictionError('Please select two different teams.');
      return;
    }

    setPredicting(true);
    setPredictionError('');
    setPredictionResult(null);
    setXgData(null);
    setH2hData(null);
    setHomeStats(null);
    setAwayStats(null);

    try {
      const [predRes, xgRes, h2hRes, homeStatsRes, awayStatsRes] = await Promise.allSettled([
        predictMatch(homeTeam, awayTeam),
        getExpectedGoals(homeTeam, awayTeam),
        getHeadToHead(homeTeam, awayTeam),
        getTeamStats(homeTeam),
        getTeamStats(awayTeam),
      ]);

      if (predRes.status === 'fulfilled') {
        setPredictionResult(predRes.value.data);
      } else {
        setPredictionError(
          predRes.reason?.response?.data?.detail ||
          predRes.reason?.message ||
          'Prediction failed'
        );
      }

      if (xgRes.status === 'fulfilled') setXgData(xgRes.value.data);
      if (h2hRes.status === 'fulfilled') setH2hData(h2hRes.value.data);
      if (homeStatsRes.status === 'fulfilled') setHomeStats(homeStatsRes.value.data);
      if (awayStatsRes.status === 'fulfilled') setAwayStats(awayStatsRes.value.data);
    } catch (err) {
      setPredictionError(err.message || 'An unexpected error occurred');
    } finally {
      setPredicting(false);
    }
  }, [homeTeam, awayTeam]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold gradient-text flex items-center gap-3">
          <IoStatsChart className="text-primary-400 flex-shrink-0" />
          Match Predictions
        </h1>
        <p className="text-dark-400 text-sm mt-1">
          Select two teams to predict match outcome, expected goals, and head-to-head analysis
        </p>
      </div>

      {/* Team Selection */}
      <div className="card">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          {/* Home Team */}
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-dark-400 uppercase tracking-wider mb-2">
              Home Team
            </label>
            <select
              className="select-field w-full"
              value={homeTeam}
              onChange={(e) => setHomeTeam(e.target.value)}
              disabled={teamsLoading}
            >
              <option value="">Select home team...</option>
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

          {/* VS Divider */}
          <div className="hidden lg:flex items-center justify-center">
            <span className="text-dark-500 font-bold text-lg">VS</span>
          </div>

          {/* Away Team */}
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-dark-400 uppercase tracking-wider mb-2">
              Away Team
            </label>
            <select
              className="select-field w-full"
              value={awayTeam}
              onChange={(e) => setAwayTeam(e.target.value)}
              disabled={teamsLoading}
            >
              <option value="">Select away team...</option>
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

        {/* Predict Button */}
        <div className="mt-5 flex justify-center">
          <button
            className="btn-primary flex items-center gap-2 px-8 py-3 text-base"
            onClick={handlePredict}
            disabled={!homeTeam || !awayTeam || predicting}
          >
            {predicting ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Predicting...
              </>
            ) : (
              <>
                <IoStatsChart className="w-5 h-5" />
                Predict Match
              </>
            )}
          </button>
        </div>
      </div>

      {/* Loading State */}
      {teamsLoading && (
        <div className="card">
          <LoadingSpinner message="Loading teams..." />
        </div>
      )}

      {/* Error States */}
      {teamsError && (
        <div className="card border-red-500/50">
          <p className="text-red-400 text-sm">Failed to load teams: {teamsError}</p>
        </div>
      )}
      {predictionError && (
        <div className="card border-red-500/50">
          <p className="text-red-400 text-sm">{predictionError}</p>
        </div>
      )}

      {/* Prediction Results */}
      {predicting && (
        <div className="card">
          <LoadingSpinner message="Analyzing match data and generating prediction..." />
        </div>
      )}

      {predictionResult && !predicting && (
        <div className="space-y-6">
          {/* Predicted Outcome Banner */}
          {predictedOutcome && (
            <div
              className={`card border-2 ${
                predictedOutcome.color === 'emerald'
                  ? 'border-emerald-500/50 bg-emerald-500/5'
                  : predictedOutcome.color === 'rose'
                  ? 'border-rose-500/50 bg-rose-500/5'
                  : 'border-amber-500/50 bg-amber-500/5'
              }`}
            >
              <div className="text-center py-4">
                <p className="text-xs font-medium text-dark-400 uppercase tracking-wider mb-2">
                  Predicted Outcome
                </p>
                <p
                  className={`text-2xl sm:text-3xl font-bold ${
                    predictedOutcome.color === 'emerald'
                      ? 'text-emerald-400'
                      : predictedOutcome.color === 'rose'
                      ? 'text-rose-400'
                      : 'text-amber-400'
                  }`}
                >
                  {predictedOutcome.label}
                </p>
                {predictedOutcome.team && (
                  <p className="text-dark-300 text-sm mt-1">
                    {predictedOutcome.team} is predicted to win
                  </p>
                )}
                <div className="flex items-center justify-center gap-4 mt-3 text-sm text-dark-400">
                  <span>{homeTeam}</span>
                  <span className="text-dark-600">vs</span>
                  <span>{awayTeam}</span>
                </div>
              </div>
            </div>
          )}

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <WinProbability
              probabilities={probabilities}
              homeTeam={homeTeam}
              awayTeam={awayTeam}
            />
            <ExpectedGoals data={xgData} />
          </div>

          {/* Head to Head */}
          <HeadToHead data={h2hData} />

          {/* Team Comparison */}
          <TeamComparison stats1={homeStats} stats2={awayStats} />
        </div>
      )}
    </div>
  );
};

export default Predictions;
