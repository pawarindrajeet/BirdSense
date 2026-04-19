import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useAuthStore } from './context/store'
import Layout from './components/Layout'
import Home from './pages/Home'
import Recognition from './pages/Recognition'
import Explore from './pages/Explore'
import BirdDetail from './pages/BirdDetail'
import Dashboard from './pages/Dashboard'
import AdminPanel from './pages/AdminPanel'
import Login from './pages/Login'
import Register from './pages/Register'
import NotFound from './pages/NotFound'

function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (adminOnly && user?.role !== 'admin') return <Navigate to="/" replace />
  return children
}

export default function App() {
  // Permanently lock the application into the dark theme
  useEffect(() => {
    document.documentElement.classList.add('dark')
  }, [])

  return (
    <AnimatePresence mode="wait">
      <Routes>
        {/* Public */}
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Main layout */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="recognize" element={<Recognition />} />
          <Route path="explore"   element={<Explore />} />
          <Route path="birds/:id" element={<BirdDetail />} />

          {/* Auth required */}
          <Route path="dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          }/>
          <Route path="admin/*" element={
            <ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>
          }/>
        </Route>

        {/* 404 Fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  )
}