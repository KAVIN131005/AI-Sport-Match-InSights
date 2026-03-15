import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Matches
export const fetchMatches = (leagueId = 4328, seasons = '2023-2024,2024-2025') =>
  api.get('/api/matches/fetch', { params: { league_id: leagueId, seasons } })

export const getRecentMatches = (limit = 20) =>
  api.get('/api/matches/recent', { params: { limit } })

export const getTeams = () =>
  api.get('/api/matches/teams')

export const getTeamStats = (team) =>
  api.get('/api/matches/team-stats', { params: { team } })

export const getHeadToHead = (team1, team2) =>
  api.get('/api/matches/head-to-head', { params: { team1, team2 } })

export const getStandings = (leagueId = 4328, season = '2024-2025') =>
  api.get('/api/matches/standings', { params: { league_id: leagueId, season } })

export const getPerformanceTrend = (team, lastN = 10) =>
  api.get('/api/matches/performance-trend', { params: { team, last_n: lastN } })

// Predictions
export const trainModel = () =>
  api.post('/api/predict/train')

export const predictMatch = (homeTeam, awayTeam) =>
  api.post('/api/predict/match', { home_team: homeTeam, away_team: awayTeam })

export const getExpectedGoals = (homeTeam, awayTeam) =>
  api.post('/api/predict/expected-goals', { home_team: homeTeam, away_team: awayTeam })

export const getModelStatus = () =>
  api.get('/api/predict/model-status')

// Players
export const getPlayerImpact = (team) =>
  api.get('/api/players/impact', { params: { team } })

export const searchPlayers = (name) =>
  api.get('/api/players/search', { params: { name } })

export const getTeamRoster = (team) =>
  api.get('/api/players/team-roster', { params: { team } })

// Health
export const getHealth = () =>
  api.get('/api/health')

export default api
