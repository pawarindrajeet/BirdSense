import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bird, Home, Search } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-surface-dark relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-forest-600/6 rounded-full blur-[120px]" />
      </div>
      
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="text-center relative"
      >
        {/* Floating Bird Animation */}
        <motion.div
          animate={{ y: [0, -16, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          className="mb-8"
        >
          <Bird className="text-forest-600 mx-auto" size={72} />
        </motion.div>

        <div className="font-display text-8xl font-bold gradient-text mb-4">404</div>
        <h1 className="font-display text-2xl font-semibold text-white mb-3">
          Bird Not Found
        </h1>
        <p className="text-gray-400 mb-10 max-w-sm mx-auto">
          This bird flew away — the page you're looking for doesn't exist or has been moved.
        </p>
        
        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-4">
          <Link to="/" className="btn-primary flex items-center gap-2">
            <Home size={16} />Go Home
          </Link>
          <Link to="/explore" className="btn-secondary flex items-center gap-2">
            <Search size={16} />Explore Birds
          </Link>
        </div>
      </motion.div>
    </div>
  )
}