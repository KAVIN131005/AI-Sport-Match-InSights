import Sidebar from './Sidebar'
import Navbar from './Navbar'

function Layout({ children }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-6 bg-dark-950">
          {children}
        </main>
      </div>
    </div>
  )
}

export default Layout
