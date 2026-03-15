import { useState, useEffect } from 'react'
import { IoRefresh, IoCloudDone, IoWarning } from 'react-icons/io5'
import { getHealth } from '../services/api'

function Navbar() {
  const [health, setHealth] = useState(null)

  const checkHealth = async () => {
    try {
      const resp = await getHealth()
      setHealth(resp.data)
    } catch {
      setHealth(null)
    }
  }

  useEffect(() => {
    checkHealth()
    const interval = setInterval(checkHealth, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <header className="h-16 bg-dark-900 border-b border-dark-700 flex items-center justify-between px-6">
      <div>
        <h2 className="text-lg font-semibold text-dark-100">AI Sports Match Insight Engine</h2>
      </div>

      <div className="flex items-center gap-4">
        {health ? (
          <div className="flex items-center gap-2 text-sm">
            <IoCloudDone className="text-emerald-400" />
            <span className="text-dark-300">
              {health.matches_loaded} matches | {health.teams_available} teams
              {health.model_trained && ' | Model ready'}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-amber-400">
            <IoWarning />
            <span>Backend not connected</span>
          </div>
        )}
        <button
          onClick={checkHealth}
          className="p-2 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-dark-100 transition-colors"
          title="Refresh status"
        >
          <IoRefresh className="text-lg" />
        </button>
      </div>
    </header>
  )
}

export default Navbar
