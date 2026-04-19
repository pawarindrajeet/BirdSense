import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Mic2, Bird, TrendingUp, Clock, CheckCircle,
  XCircle, ChevronRight, BarChart2, Activity
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useAuthStore } from '../context/store'
import { predictApi } from '../utils/api'

// Fallback data
const MOCK_HISTORY = [
  { id: 1, bird_name: 'Indian Peafowl',       confidence: 94.7, created_at: '2024-01-15T10:23:00', recognized: true,  audio_file: 'recording_001.wav' },
  { id: 2, bird_name: 'Common Kingfisher',    confidence: 87.2, created_at: '2024-01-14T14:05:00', recognized: true,  audio_file: 'upload_kf.mp3' },
  { id: 3, bird_name: 'Unrecognized',         confidence: 32.1, created_at: '2024-01-14T09:12:00', recognized: false, audio_file: 'recording_002.wav' },
  { id: 4, bird_name: 'Red-vented Bulbul',    confidence: 91.0, created_at: '2024-01-13T16:44:00', recognized: true,  audio_file: 'bulbul.wav' },
  { id: 5, bird_name: 'Rose-ringed Parakeet', confidence: 78.5, created_at: '2024-01-12T11:30:00', recognized: true,  audio_file: 'park_recording.mp3' },
]

// Note: In a full production app, you would calculate this CHART_DATA dynamically from the history array too!
const CHART_DATA = [
  { name: 'Mon', count: 3 },
  { name: 'Tue', count: 7 },
  { name: 'Wed', count: 2 },
  { name: 'Thu', count: 9 },
  { name: 'Fri', count: 5 },
  { name: 'Sat', count: 12 },
  { name: 'Sun', count: 4 },
]

function StatCard({ label, value, icon: Icon, color, bg }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-5 border-surface-border"
    >
      <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
        <Icon className={color} size={20} />
      </div>
      <div className="font-display text-3xl font-bold text-white">{value}</div>
      <div className="text-sm text-gray-400 mt-1">{label}</div>
    </motion.div>
  )
}

function HistoryRow({ entry }) {
  // Gracefully handle either the real backend field (created_at) or mock field (timestamp)
  const dateStr = entry.created_at || entry.timestamp || new Date().toISOString()
  const date = new Date(dateStr)
  const fileName = entry.audio_file || entry.file_name || 'audio_sample'

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center gap-4 py-4 border-b border-surface-border last:border-0"
    >
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
        entry.recognized ? 'bg-forest-500/15' : 'bg-red-500/10'
      }`}>
        {entry.recognized
          ? <Bird className="text-forest-400" size={18} />
          : <XCircle className="text-red-400" size={18} />
        }
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-white truncate">{entry.bird_name}</div>
        <div className="text-xs text-gray-500 truncate">{fileName}</div>
      </div>
      <div className="text-right flex-shrink-0">
        <div className={`text-sm font-medium ${
          entry.confidence >= 60 ? 'text-forest-400' : 'text-red-400'
        }`}>
          {entry.confidence?.toFixed(1) || 0}%
        </div>
        <div className="text-xs text-gray-500">
          {date.toLocaleDateString('en-IN', { day:'numeric', month:'short' })}
        </div>
      </div>
      {entry.recognized && entry.bird_id && (
        <Link to={`/birds/${entry.bird_id}`} className="text-gray-500 hover:text-forest-400 transition-colors">
          <ChevronRight size={16} />
        </Link>
      )}
    </motion.div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card rounded-xl px-4 py-3 border-forest-500/20 text-sm">
        <p className="text-gray-400">{label}</p>
        <p className="text-forest-400 font-medium">{payload[0].value} predictions</p>
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const { user } = useAuthStore()

  const { data: history, isLoading } = useQuery({
    queryKey: ['history'],
    queryFn: async () => {
      try {
        // Fetch real prediction history for the logged-in user
        const res = await predictApi.getHistory()
        return res.data
      } catch (err) {
        console.warn("Backend unavailable, using mock history.", err)
        await new Promise(r => setTimeout(r, 400))
        return MOCK_HISTORY
      }
    },
  })

  // Dynamically calculate stats based on history array
  const totalPreds = history?.length || 0
  const recognizedCount = history?.filter(h => h.recognized).length || 0
  const unrecognizedCount = totalPreds - recognizedCount
  const accuracy = totalPreds > 0 ? Math.round((recognizedCount / totalPreds) * 100) : 0

  const DYNAMIC_STATS = [
    { label: 'Total Predictions', value: totalPreds,        icon: Activity,    color: 'text-forest-400',   bg: 'bg-forest-500/10' },
    { label: 'Recognized',        value: recognizedCount,   icon: CheckCircle, color: 'text-midnight-400', bg: 'bg-midnight-500/10' },
    { label: 'Unrecognized',      value: unrecognizedCount, icon: XCircle,     color: 'text-red-400',      bg: 'bg-red-500/10' },
    { label: 'Accuracy Rate',     value: `${accuracy}%`,    icon: TrendingUp,  color: 'text-amber-400',    bg: 'bg-amber-500/10' },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="font-display text-4xl font-bold text-white mb-1">
              My Dashboard
            </h1>
            <p className="text-gray-400">Welcome back, {user?.name || 'Explorer'} 🐦</p>
          </div>
          <Link to="/recognize" className="btn-primary flex items-center gap-2 w-fit">
            <Mic2 size={16} />New Recognition
          </Link>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {DYNAMIC_STATS.map(s => <StatCard key={s.label} {...s} />)}
        </div>

        {/* Charts + History */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Weekly activity */}
          <div className="glass-card rounded-2xl p-6 border-surface-border">
            <div className="flex items-center gap-2 mb-6">
              <BarChart2 className="text-forest-400" size={18} />
              <h2 className="font-display text-lg font-semibold text-white">Weekly Activity</h2>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={CHART_DATA} barCategoryGap="35%">
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(34,197,94,0.05)' }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {CHART_DATA.map((_, i) => (
                    <Cell key={i} fill={i === 5 ? '#22c55e' : '#374151'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Recent history */}
          <div className="glass-card rounded-2xl p-6 border-surface-border">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="text-midnight-400" size={18} />
                <h2 className="font-display text-lg font-semibold text-white">Recent Predictions</h2>
              </div>
            </div>
            <div>
              {isLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex gap-3 py-4 border-b border-surface-border last:border-0">
                      <div className="skeleton w-9 h-9 rounded-xl flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="skeleton h-4 w-3/4" />
                        <div className="skeleton h-3 w-1/2" />
                      </div>
                    </div>
                  ))
                : history?.slice(0, 5).map(e => <HistoryRow key={e.id} entry={e} />)
              }
              {!isLoading && history?.length === 0 && (
                <div className="text-center text-gray-500 py-6 text-sm">
                  No predictions yet. Go recognize some birds!
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}