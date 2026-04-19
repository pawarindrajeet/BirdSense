import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Bird, Search, LayoutDashboard, ShieldCheck,
  LogOut, LogIn, Menu, X, Mic2
} from 'lucide-react'
import { useState } from 'react'
import { useAuthStore } from '../context/store'
import toast from 'react-hot-toast'

const NAV_LINKS = [
  { to: '/',          label: 'Home',       icon: Bird },
  { to: '/recognize', label: 'Recognize',  icon: Mic2 },
  { to: '/explore',   label: 'Explore',    icon: Search },
]

export default function Layout() {
  const { isAuthenticated, user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  function handleLogout() {
    logout()
    toast.success('Logged out successfully')
    navigate('/')
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-dark transition-colors duration-300">
      {/* ── Navbar ─────────────────────────────────── */}
      <header className="sticky top-0 z-50 glass-card border-b border-surface-border transition-colors duration-300">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-forest-500 to-forest-700 flex items-center justify-center shadow-glow-green">
              <Bird className="w-4.5 h-4.5 text-white" size={18} />
            </div>
            <span className="font-display font-semibold text-xl text-white group-hover:gradient-text-green transition-all">
              Bird<span className="gradient-text-green">Sense</span>
            </span>
          </NavLink>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                   ${isActive ? 'text-forest-400 bg-forest-500/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`
                }
              >
                <Icon size={15} />
                {label}
              </NavLink>
            ))}
            {isAuthenticated && (
              <>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                     ${isActive ? 'text-forest-400 bg-forest-500/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`
                  }
                >
                  <LayoutDashboard size={15} />
                  Dashboard
                </NavLink>
                {user?.role === 'admin' && (
                  <NavLink
                    to="/admin"
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                       ${isActive ? 'text-amber-400 bg-amber-500/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`
                    }
                  >
                    <ShieldCheck size={15} />
                    Admin
                  </NavLink>
                )}
              </>
            )}
          </div>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-2">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-forest-500 to-midnight-600 flex items-center justify-center text-xs font-bold text-white uppercase">
                  {user?.name?.[0] || 'U'}
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-red-400 hover:bg-red-500/5 transition-all"
                  title="Logout"
                >
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <NavLink to="/login"    className="btn-ghost text-sm flex items-center gap-2"><LogIn size={15}/>Login</NavLink>
                <NavLink to="/register" className="btn-primary text-sm py-2">Get Started</NavLink>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5"
            onClick={() => setMobileOpen(v => !v)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>

        {/* Mobile menu */}
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden border-t border-surface-border px-4 py-3 space-y-1 bg-surface-dark"
          >
            {NAV_LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium
                   ${isActive ? 'text-forest-400 bg-forest-500/10' : 'text-gray-400 hover:text-white'}`
                }
              >
                <Icon size={16} />{label}
              </NavLink>
            ))}

            {isAuthenticated && (
              <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10 rounded-lg w-full text-left">
                <LogOut size={16} />Logout
              </button>
            )}
          </motion.div>
        )}
      </header>

      {/* ── Page content ───────────────────────────── */}
      <main className="flex-1 transition-colors duration-300">
        <Outlet />
      </main>

      {/* ── Footer ─────────────────────────────────── */}
      <footer className="border-t border-surface-border py-8 mt-16 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <Bird size={16} className="text-forest-500" />
              <span className="font-display text-white">BirdSense</span>
              <span>— AI-Powered Bird Sound Recognition</span>
            </div>
            <div className="flex items-center gap-6">
              <span>Built with Python, FastAPI & React</span>
              <span>© {new Date().getFullYear()} BirdSense</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}