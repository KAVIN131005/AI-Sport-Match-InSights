import React, { useState, useMemo, useCallback } from 'react';
import { IoPeople, IoSearch } from 'react-icons/io5';
import useApi from '../hooks/useApi';
import {
  getTeams,
  getPlayerImpact,
  searchPlayers,
} from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import PlayerImpact from '../components/PlayerImpact';

const PlayerCard = ({ player }) => {
  const thumbnail = player.thumbnail || player.photo || player.thumb || player.strThumb || null;
  const name = player.name || player.strPlayer || 'Unknown';
  const team = player.team || player.strTeam || '--';
  const position = player.position || player.strPosition || '--';
  const nationality = player.nationality || player.strNationality || '--';

  return (
    <div className="card-hover flex items-start gap-4">
      {/* Player Photo */}
      <div className="flex-shrink-0">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={name}
            className="w-14 h-14 rounded-xl object-cover bg-dark-800"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling && (e.target.nextSibling.style.display = 'flex');
            }}
          />
        ) : null}
        <div
          className={`w-14 h-14 rounded-xl bg-dark-800 items-center justify-center ${thumbnail ? 'hidden' : 'flex'}`}
        >
          <IoPeople className="w-6 h-6 text-dark-500" />
        </div>
      </div>

      {/* Player Info */}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-dark-100 truncate">{name}</h4>
        <p className="text-xs text-primary-400 mt-0.5">{team}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
          <span className="text-xs text-dark-400">
            <span className="text-dark-500">Position:</span>{' '}
            <span className="text-dark-300">{position}</span>
          </span>
          <span className="text-xs text-dark-400">
            <span className="text-dark-500">Nationality:</span>{' '}
            <span className="text-dark-300">{nationality}</span>
          </span>
        </div>
      </div>
    </div>
  );
};

const Players = () => {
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
  } = useApi(getTeams, null, true);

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
      const res = await getPlayerImpact(teamName);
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
      const res = await searchPlayers(searchQuery.trim());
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
          Player Analysis
        </h1>
        <p className="text-dark-400 text-sm mt-1">
          Explore player impact ratings and search for individual players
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
        <PlayerImpact players={impactPlayers} loading={impactLoading} />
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
                <PlayerCard
                  key={player.id || player.idPlayer || player.name || idx}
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

export default Players;
