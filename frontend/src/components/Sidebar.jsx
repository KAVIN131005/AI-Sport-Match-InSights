import { NavLink } from 'react-router-dom'
import { IoFootball, IoStatsChart, IoTrophy, IoPeople } from 'react-icons/io5'
import { MdDashboard } from 'react-icons/md'
import { GiCricketBat } from 'react-icons/gi'

const footballNavItems = [
  { to: '/', icon: MdDashboard, label: 'Dashboard' },
  { to: '/predictions', icon: IoStatsChart, label: 'Predictions' },
  { to: '/teams', icon: IoTrophy, label: 'Teams' },
  { to: '/players', icon: IoPeople, label: 'Players' },
]

const cricketNavItems = [
  { to: '/cricket', icon: MdDashboard, label: 'Dashboard' },
  { to: '/cricket/predictions', icon: IoStatsChart, label: 'Predictions' },
  { to: '/cricket/teams', icon: IoTrophy, label: 'Teams' },
  { to: '/cricket/players', icon: IoPeople, label: 'Players' },
]

function Sidebar() {
  return (
    <aside className="w-64 bg-dark-900 border-r border-dark-700 flex flex-col">
      <div className="p-6 border-b border-dark-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
            <IoFootball className="text-white text-xl" />
          </div>
          <div>
            <h1 className="text-lg font-bold gradient-text">Sports AI</h1>
            <p className="text-xs text-dark-400">Insight Engine</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 overflow-y-auto">
        {/* Football Section */}
        <div className="mb-6">
          <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider px-2 mb-3">Football</p>
          <div className="space-y-1">
            {footballNavItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-primary-600/20 text-primary-400 border border-primary-500/30'
                      : 'text-dark-300 hover:bg-dark-800 hover:text-dark-100'
                  }`
                }
              >
                <Icon className="text-xl" />
                <span className="font-medium">{label}</span>
              </NavLink>
            ))}
          </div>
        </div>

        {/* Cricket Section */}
        <div className="mb-6 border-t border-dark-700 pt-4">
          <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider px-2 mb-3">Cricket IPL</p>
          <div className="space-y-1">
            {cricketNavItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-orange-600/20 text-orange-400 border border-orange-500/30'
                      : 'text-dark-300 hover:bg-dark-800 hover:text-dark-100'
                  }`
                }
              >
                <Icon className="text-xl" />
                <span className="font-medium">{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      <div className="p-4 border-t border-dark-700">
        <div className="card-hover p-3 text-center">
          <p className="text-xs text-dark-400">Powered by</p>
          <p className="text-sm font-semibold gradient-text">Machine Learning</p>
          <p className="text-xs text-dark-500 mt-1">RandomForest AI</p>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
