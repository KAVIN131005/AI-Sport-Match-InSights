import React, { useState, useMemo, useCallback } from 'react';
import { IoPeople, IoSearch } from 'react-icons/io5';
import useApi from '../hooks/useApi';
import {
  getCricketTeams,
  getCricketPlayerImpact,
  searchCricketPlayers,
} from '../services/cricket_api';
import LoadingSpinner from '../components/LoadingSpinner';
import PlayerImpact from '../components/PlayerImpact';

const CricketPlayerCard = ({ player }) => {
  const name = player.name || player.player_name || 'Unknown';
  const role = player.role || 'Unknown Role';
  const team = player.team || '--';
  const impact = player.impact_score || 0;
  const runs = player.runs || 0;
  const wickets = player.wickets || 0;

  return (
    <div className="card-hover flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-dark-100 truncate">{name}</h4>
          <p className="text-xs text-primary-400 mt-0.5">{team}</p>
          <p className="text-xs text-dark-400 mt-1">Role: {role}</p>
        </div>
        <div className="flex-shrink-0 text-right">
          <p className="text-lg font-bold text-emerald-400">{impact.toFixed(1)}</p>
          <p className="text-xs text-dark-400">Impact</p>
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-3 text-xs">
        <div className="bg-dark-800/50 rounded px-2 py-1 flex-1 text-center">
          <p className="text-dark-400">Runs</p>
          <p className="text-dark-100 font-semibold">{runs}</p>
        </div>
        <div className="bg-dark-800/50 rounded px-2 py-1 flex-1 text-center">
          <p className="text-dark-400">Wickets</p>
          <p className="text-dark-100 font-semibold">{wickets}</p>
        </div>
      </div>
    </div>
  );
};

const CricketPlayers = () => {
  const [selectedTeam, setSelectedTeam] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Player impact states
  const [impactPlayers, setImpactPlayers] = useState([]);
  const [impactLoading, setImpactLoading] = useState(false);

  // Fetch teams on mount
  const {
    data: teamsData,
    loading: teamsLoading,
    error: teamsError,
  } = useApi(getCricketTeams, null, true);

  const teams = useMemo(() => {
    if (!teamsData) return [];
    return Array.isArray(teamsData) ? teamsData : teamsData.teams || [];
  }, [teamsData]);

  // Handle team selection for player impact
  const handleTeamSelect = useCallback(async (teamName) => {
    setSelectedTeam(teamName);

    if (!teamName) {
      setImpactPlayers([]);
      return;
    }

    setImpactLoading(true);
    try {
      const res = await getCricketPlayerImpact(teamName);
      const data = res.data;
      const players = Array.isArray(data) ? data : data.players || [];
      setImpactPlayers(players);
    } catch {
      setImpactPlayers([]);
    } finally {
      setImpactLoading(false);
    }
  }, []);

  // Handle player search
  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) return;

    setSearching(true);
    setSearchError('');
    setSearchResults(null);

    try {
      const res = await searchCricketPlayers(searchQuery.trim());
      const data = res.data;
      const players = Array.isArray(data) ? data : data.players || data.player || [];
      setSearchResults(Array.isArray(players) ? players : [players]);
    } catch (err) {
      setSearchError(
        err.response?.data?.detail || err.message || 'Search failed'
      );
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }, [searchQuery]);

  const handleSearchKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') {
        handleSearch();
      }
    },
    [handleSearch]
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold gradient-text flex items-center gap-3">
          <IoPeople className="text-primary-400 flex-shrink-0" />
          IPL Player Analysis
        </h1>
        <p className="text-dark-400 text-sm mt-1">
          Explore player impact ratings and search for individual cricket players
        </p>
      </div>

      {/* Error State */}
      {teamsError && (
        <div className="card border-red-500/50">
          <p className="text-red-400 text-sm">Failed to load teams: {teamsError}</p>
        </div>
      )}

      {/* Team Selector for Player Impact */}
      <div className="card">
        <h2 className="text-lg font-semibold text-dark-100 mb-4">Team Player Impact</h2>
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
            <option value="">Choose a team...</option>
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

      {/* Player Impact Component */}
      {selectedTeam && (
        <>
          {impactLoading ? (
            <div className="card">
              <LoadingSpinner message={`Loading players for ${selectedTeam}...`} />
            </div>
          ) : impactPlayers.length > 0 ? (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-dark-300 uppercase tracking-wider">
                {selectedTeam} - Player Impact Scores
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {impactPlayers.map((player, idx) => (
                  <CricketPlayerCard
                    key={player.id || player.player_id || player.name || idx}
                    player={player}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="text-center py-8 text-dark-400">
                No player data available for {selectedTeam}
              </div>
            </div>
          )}
        </>
      )}

      {/* Player Search Section */}
      <div className="card">
        <h2 className="text-lg font-semibold text-dark-100 mb-4">Search Players</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <input
              type="text"
              className="input-field w-full"
              placeholder="Search by player name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
          </div>
          <button
            className="btn-primary flex items-center justify-center gap-2 sm:w-auto"
            onClick={handleSearch}
            disabled={searching || !searchQuery.trim()}
          >
            {searching ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Searching...
              </>
            ) : (
              <>
                <IoSearch className="w-4 h-4" />
                Search
              </>
            )}
          </button>
        </div>
      </div>

      {/* Search Error */}
      {searchError && (
        <div className="card border-red-500/50">
          <p className="text-red-400 text-sm">{searchError}</p>
        </div>
      )}

      {/* Search Loading */}
      {searching && (
        <div className="card">
          <LoadingSpinner message="Searching players..." />
        </div>
      )}

      {/* Search Results */}
      {searchResults !== null && !searching && (
        <div>
          <h3 className="text-sm font-semibold text-dark-300 mb-3 uppercase tracking-wider">
            Search Results ({searchResults.length} found)
          </h3>

          {searchResults.length === 0 ? (
            <div className="card">
              <div className="text-center py-8">
                <svg
                  className="mx-auto h-12 w-12 text-dark-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                  />
                </svg>
                <p className="mt-2 text-dark-400 text-sm">
                  No players found matching "{searchQuery}"
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {searchResults.map((player, idx) => (
                <CricketPlayerCard
                  key={player.id || player.player_id || player.name || idx}
                  player={player}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CricketPlayers;
