import React, { useState, useMemo, useCallback } from 'react';
import { IoStatsChart } from 'react-icons/io5';
import useApi from '../hooks/useApi';
import {
  getCricketTeams,
  predictCricketMatch,
  getExpectedRuns,
  getCricketHeadToHead,
  getCricketTeamStats,
} from '../services/cricket_api';
import LoadingSpinner from '../components/LoadingSpinner';
import WinProbability from '../components/WinProbability';
import HeadToHead from '../components/HeadToHead';
import TeamComparison from '../components/TeamComparison';

const CricketPredictions = () => {
  const [team1, setTeam1] = useState('');
  const [team2, setTeam2] = useState('');
  const [predicting, setPredicting] = useState(false);
  const [predictionError, setPredictionError] = useState('');

  const [predictionResult, setPredictionResult] = useState(null);
  const [runsData, setRunsData] = useState(null);
  const [h2hData, setH2hData] = useState(null);
  const [team1Stats, setTeam1Stats] = useState(null);
  const [team2Stats, setTeam2Stats] = useState(null);

  const {
    data: teamsData,
    loading: teamsLoading,
    error: teamsError,
  } = useApi(getCricketTeams, null, true);

  const teams = useMemo(() => {
    if (!teamsData) return [];
    return Array.isArray(teamsData) ? teamsData : teamsData.teams || [];
  }, [teamsData]);

  const predictedOutcome = useMemo(() => {
    if (!predictionResult) return null;

    const probs = predictionResult.probabilities || {};
    const team1Win = probs.team1_win ?? 0;
    const team2Win = probs.team2_win ?? 0;

    if (team1Win > team2Win) {
      return { label: 'Team 1 Win', team: team1, color: 'emerald' };
    }
    if (team2Win > team1Win) {
      return { label: 'Team 2 Win', team: team2, color: 'rose' };
    }
    return { label: 'Close Match', team: null, color: 'amber' };
  }, [predictionResult, team1, team2]);

  const probabilities = useMemo(() => {
    if (!predictionResult) return null;
    const probs = predictionResult.probabilities || {};
    return {
      team1_win: probs.team1_win ?? 0,
      team2_win: probs.team2_win ?? 0,
    };
  }, [predictionResult]);

  const handlePredict = useCallback(async () => {
    if (!team1 || !team2) return;
    if (team1 === team2) {
      setPredictionError('Please select two different teams.');
      return;
    }

    setPredicting(true);
    setPredictionError('');
    setPredictionResult(null);
    setRunsData(null);
    setH2hData(null);
    setTeam1Stats(null);
    setTeam2Stats(null);

    try {
      const [predRes, runsRes, h2hRes, t1StatsRes, t2StatsRes] = await Promise.allSettled([
        predictCricketMatch(team1, team2),
        getExpectedRuns(team1, team2),
        getCricketHeadToHead(team1, team2),
        getCricketTeamStats(team1),
        getCricketTeamStats(team2),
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

      if (runsRes.status === 'fulfilled') setRunsData(runsRes.value.data);
      if (h2hRes.status === 'fulfilled') setH2hData(h2hRes.value.data);
      if (t1StatsRes.status === 'fulfilled') setTeam1Stats(t1StatsRes.value.data);
      if (t2StatsRes.status === 'fulfilled') setTeam2Stats(t2StatsRes.value.data);
    } catch (err) {
      setPredictionError(err.message || 'An unexpected error occurred');
    } finally {
      setPredicting(false);
    }
  }, [team1, team2]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold gradient-text flex items-center gap-3">
          <IoStatsChart className="text-primary-400 flex-shrink-0" />
          IPL Match Predictions
        </h1>
        <p className="text-dark-400 text-sm mt-1">
          Select two teams to predict match outcome, expected runs, and head-to-head analysis
        </p>
      </div>

      {/* Team Selection */}
      <div className="card">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          {/* Team 1 */}
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-dark-400 uppercase tracking-wider mb-2">
              Team 1
            </label>
            <select
              className="select-field w-full"
              value={team1}
              onChange={(e) => setTeam1(e.target.value)}
              disabled={teamsLoading}
            >
              <option value="">Select team 1...</option>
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

          {/* Team 2 */}
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-dark-400 uppercase tracking-wider mb-2">
              Team 2
            </label>
            <select
              className="select-field w-full"
              value={team2}
              onChange={(e) => setTeam2(e.target.value)}
              disabled={teamsLoading}
            >
              <option value="">Select team 2...</option>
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
            disabled={!team1 || !team2 || predicting}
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
                  <span>{team1}</span>
                  <span className="text-dark-600">vs</span>
                  <span>{team2}</span>
                </div>
              </div>
            </div>
          )}

          {/* Win Probability and Expected Runs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <WinProbability
              probabilities={probabilities}
              homeTeam={team1}
              awayTeam={team2}
            />
            {/* Expected Runs Card */}
            {runsData && (
              <div className="card">
                <h3 className="text-lg font-semibold text-dark-100 mb-4">Expected Runs</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-dark-400 uppercase tracking-wider mb-2">
                      {team1}
                    </p>
                    <p className="text-2xl font-bold text-emerald-400">
                      {runsData.team1_expected_runs || '--'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-dark-400 uppercase tracking-wider mb-2">
                      {team2}
                    </p>
                    <p className="text-2xl font-bold text-cyan-400">
                      {runsData.team2_expected_runs || '--'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Head to Head */}
          <HeadToHead data={h2hData} />

          {/* Team Comparison */}
          <TeamComparison stats1={team1Stats} stats2={team2Stats} />
        </div>
      )}
    </div>
  );
};

export default CricketPredictions;
