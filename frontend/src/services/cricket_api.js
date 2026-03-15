import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Cricket Matches
export const fetchCricketMatches = (year = '2026') =>
  api.get('/api/cricket/matches/fetch', { params: { year } })

export const getRecentCricketMatches = (limit = 20) =>
  api.get('/api/cricket/matches/recent', { params: { limit } })

export const getCricketTeams = () =>
  api.get('/api/cricket/teams')

export const getCricketTeamStats = (team) =>
  api.get('/api/cricket/team-stats', { params: { team } })

export const getCricketHeadToHead = (team1, team2) =>
  api.get('/api/cricket/head-to-head', { params: { team1, team2 } })

export const getCricketStandings = (year = '2026') =>
  api.get('/api/cricket/standings', { params: { year } })

export const getCricketPerformanceTrend = (team) =>
  api.get('/api/cricket/performance-trend', { params: { team } })

export const getCricketVenues = () =>
  api.get('/api/cricket/venues')

// Cricket Predictions
export const trainCricketModel = () =>
  api.post('/api/cricket/predict/train')

export const predictCricketMatch = (team1, team2) =>
  api.post('/api/cricket/predict/match', { team1, team2 })

export const getExpectedRuns = (team1, team2) =>
  api.post('/api/cricket/predict/expected-runs', { team1, team2 })

export const getCricketModelStatus = () =>
  api.get('/api/cricket/predict/model-status')

// Cricket Players
export const getCricketPlayerImpact = (team) =>
  api.get('/api/cricket/players/impact', { params: { team } })

export const searchCricketPlayers = (name) =>
  api.get('/api/cricket/players/search', { params: { name } })

export const getCricketTeamSquad = (team) =>
  api.get('/api/cricket/players/squad', { params: { team } })

export default api
