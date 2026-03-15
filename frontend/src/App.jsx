import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Predictions from './pages/Predictions'
import Teams from './pages/Teams'
import Players from './pages/Players'
import CricketDashboard from './pages/CricketDashboard'
import CricketPredictions from './pages/CricketPredictions'
import CricketTeams from './pages/CricketTeams'
import CricketPlayers from './pages/CricketPlayers'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          {/* Football Routes */}
          <Route path="/" element={<Dashboard />} />
          <Route path="/predictions" element={<Predictions />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/players" element={<Players />} />

          {/* Cricket Routes */}
          <Route path="/cricket" element={<CricketDashboard />} />
          <Route path="/cricket/predictions" element={<CricketPredictions />} />
          <Route path="/cricket/teams" element={<CricketTeams />} />
          <Route path="/cricket/players" element={<CricketPlayers />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
