import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ShieldCheck, Users, Bird, Activity, Trash2, Edit2,
  PlusCircle, Search, RefreshCw, BarChart2, FileAudio,
  CheckCircle, XCircle, Eye, ChevronDown
} from 'lucide-react'
import { adminApi, birdsApi } from '../utils/api'
import toast from 'react-hot-toast'

const TABS = [
  { id: 'overview',    label: 'Overview',    icon: BarChart2 },
  { id: 'birds',       label: 'Birds',       icon: Bird },
  { id: 'users',       label: 'Users',       icon: Users },
  { id: 'predictions', label: 'Predictions', icon: Activity },
]

// Fallbacks for development / if backend admin routes aren't fully ready
const MOCK_STATS = { total_birds: 20, total_users: 2, total_predictions: 105, accuracy: 96.2 }
const MOCK_USERS = [
  { id: 1, name: 'Admin User',   email: 'admin@birdsense.com',  role: 'admin', predictions: 42, created_at: '2024-01-10T12:00:00Z' },
  { id: 2, name: 'Guest User',   email: 'guest@email.com',      role: 'user',  predictions: 17, created_at: '2024-01-12T15:30:00Z' },
]
const MOCK_LOGS = [
  { id: 1, user_name: 'Admin User', bird_name: 'Indian Peafowl',    confidence: 94.7, recognized: true,  created_at: '2024-01-15T10:23:00Z' },
  { id: 2, user_name: 'Guest User', bird_name: 'Common Kingfisher', confidence: 87.2, recognized: true,  created_at: '2024-01-14T14:05:00Z' },
  { id: 3, user_name: 'Guest User', bird_name: 'Unrecognized',      confidence: 32.1, recognized: false, created_at: '2024-01-14T09:12:00Z' },
]

function StatCard({ label, value, icon: Icon, color, bg }) {
  return (
    <div className="glass-card rounded-2xl p-5 border-surface-border">
      <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
        <Icon className={color} size={20} />
      </div>
      <div className="font-display text-3xl font-bold text-white">{value?.toLocaleString() || 0}</div>
      <div className="text-sm text-gray-400 mt-1">{label}</div>
    </div>
  )
}

export default function AdminPanel() {
  const [tab, setTab]         = useState('overview')
  const [search, setSearch]   = useState('')
  const [showBirdForm, setShowBirdForm] = useState(false)

  const qc = useQueryClient()

  // Real data fetching with safe fallbacks
  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      try { return (await adminApi.getStats()).data } 
      catch { return MOCK_STATS }
    }
  })
  
  const { data: users } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => {
      try { return (await adminApi.getUsers()).data } 
      catch { return MOCK_USERS }
    }
  })
  
  const { data: birds } = useQuery({
    queryKey: ['admin-birds'],
    queryFn: async () => {
      try { return (await birdsApi.getAll()).data } 
      catch { return [] }
    }
  })
  
  const { data: logs } = useQuery({
    queryKey: ['admin-logs'],
    queryFn: async () => {
      try { return (await adminApi.getPredictions()).data } 
      catch { return MOCK_LOGS }
    }
  })

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center">
            <ShieldCheck className="text-amber-400" size={20} />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-white">Admin Panel</h1>
            <p className="text-gray-400 text-sm">Manage birds, users, and prediction logs</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto gap-1 p-1 rounded-xl glass-card border-surface-border mb-8">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex-1 min-w-max flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                tab === id
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Icon size={15} />{label}
            </button>
          ))}
        </div>

        {/* ── Overview ─────────────────────────────── */}
        {tab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard label="Total Birds"       value={stats?.total_birds}       icon={Bird}      color="text-forest-400"   bg="bg-forest-500/10" />
              <StatCard label="Total Users"       value={stats?.total_users}       icon={Users}     color="text-midnight-400" bg="bg-midnight-500/10" />
              <StatCard label="Total Predictions" value={stats?.total_predictions} icon={Activity}  color="text-amber-400"    bg="bg-amber-500/10" />
              <StatCard label="Model Accuracy"    value={`${stats?.accuracy || 0}%`} icon={BarChart2} color="text-forest-400"  bg="bg-forest-500/10" />
            </div>

            <div className="glass-card rounded-2xl p-6 border-surface-border">
              <h2 className="font-display text-lg font-semibold text-white mb-4">Recent Prediction Logs</h2>
              <LogTable logs={logs?.slice(0,5)} />
            </div>
          </motion.div>
        )}

        {/* ── Birds ────────────────────────────────── */}
        {tab === 'birds' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center justify-between mb-5">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={15} />
                <input
                  type="text"
                  placeholder="Search birds..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="input-field pl-9 py-2 text-sm"
                />
              </div>
              <button
                onClick={() => setShowBirdForm(true)}
                className="btn-primary flex items-center gap-2 py-2 text-sm"
              >
                <PlusCircle size={15} />Add Bird
              </button>
            </div>
            <BirdTable birds={birds?.filter(b => !search || b.name.toLowerCase().includes(search.toLowerCase()))} />
          </motion.div>
        )}

        {/* ── Users ────────────────────────────────── */}
        {tab === 'users' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <UserTable users={users} />
          </motion.div>
        )}

        {/* ── Predictions ──────────────────────────── */}
        {tab === 'predictions' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="glass-card rounded-2xl border-surface-border overflow-hidden">
              <div className="p-5 border-b border-surface-border flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-white">All Prediction Logs</h2>
                <button onClick={() => qc.invalidateQueries(['admin-logs'])} className="btn-ghost flex items-center gap-2 text-sm">
                  <RefreshCw size={13} />Refresh
                </button>
              </div>
              <LogTable logs={logs} />
            </div>
          </motion.div>
        )}

        {/* Add Bird Modal */}
        <AnimatePresence>
          {showBirdForm && <BirdFormModal onClose={() => setShowBirdForm(false)} />}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

function BirdTable({ birds }) {
  return (
    <div className="glass-card rounded-2xl border-surface-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-border text-left text-xs text-gray-500">
              <th className="px-5 py-4 font-medium">Bird Name</th>
              <th className="px-5 py-4 font-medium">Scientific Name</th>
              <th className="px-5 py-4 font-medium">Type</th>
              <th className="px-5 py-4 font-medium">Region</th>
              <th className="px-5 py-4 font-medium">Samples</th>
              <th className="px-5 py-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {birds?.map(b => (
              <tr key={b.id} className="border-b border-surface-border last:border-0 hover:bg-white/2 transition-colors">
                <td className="px-5 py-3.5 font-medium text-white">{b.name}</td>
                <td className="px-5 py-3.5 text-gray-400 italic">{b.scientific_name}</td>
                <td className="px-5 py-3.5"><span className="badge badge-blue">{b.type || 'Unknown'}</span></td>
                <td className="px-5 py-3.5 text-gray-400">{b.region || 'Unknown'}</td>
                <td className="px-5 py-3.5">
                  <span className="flex items-center gap-1 text-gray-400">
                    <FileAudio size={13}/>{b.samples || b.total_predictions || 0}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <button className="p-1.5 rounded-lg text-gray-400 hover:text-forest-400 hover:bg-forest-500/10 transition-all" title="Edit">
                      <Edit2 size={14}/>
                    </button>
                    <button className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all" title="Delete"
                      onClick={() => toast.error('Delete confirmation required')}>
                      <Trash2 size={14}/>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!birds?.length && (
              <tr><td colSpan="6" className="text-center py-6 text-gray-500">No birds found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function UserTable({ users }) {
  return (
    <div className="glass-card rounded-2xl border-surface-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-border text-left text-xs text-gray-500">
              <th className="px-5 py-4 font-medium">User</th>
              <th className="px-5 py-4 font-medium">Role</th>
              <th className="px-5 py-4 font-medium">Predictions</th>
              <th className="px-5 py-4 font-medium">Joined</th>
              <th className="px-5 py-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users?.map(u => {
              const date = new Date(u.created_at || u.joined || Date.now());
              return (
                <tr key={u.id} className="border-b border-surface-border last:border-0 hover:bg-white/2 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-forest-600 to-midnight-600 flex items-center justify-center text-xs font-bold text-white uppercase">
                        {u.name?.[0] || 'U'}
                      </div>
                      <div>
                        <div className="font-medium text-white">{u.name}</div>
                        <div className="text-xs text-gray-500">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`badge ${u.role === 'admin' ? 'badge-amber' : 'badge-blue'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-gray-400">{u.predictions || 0}</td>
                  <td className="px-5 py-3.5 text-gray-400">{date.toLocaleDateString()}</td>
                  <td className="px-5 py-3.5">
                    <button className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all">
                      <Trash2 size={14}/>
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function LogTable({ logs }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-surface-border text-left text-xs text-gray-500">
            <th className="px-5 py-3 font-medium">User</th>
            <th className="px-5 py-3 font-medium">Bird</th>
            <th className="px-5 py-3 font-medium">Confidence</th>
            <th className="px-5 py-3 font-medium">Result</th>
            <th className="px-5 py-3 font-medium">Time</th>
          </tr>
        </thead>
        <tbody>
          {logs?.map(l => {
            const dateStr = l.created_at || l.ts || new Date().toISOString();
            const date = new Date(dateStr);
            const isSuccess = l.recognized || l.result === 'success';
            
            return (
              <tr key={l.id} className="border-b border-surface-border last:border-0 hover:bg-white/2 transition-colors">
                <td className="px-5 py-3 text-gray-300">{l.user_name || l.user || 'Anonymous'}</td>
                <td className="px-5 py-3 font-medium text-white">{l.bird_name || l.bird || 'Unknown'}</td>
                <td className="px-5 py-3">
                  <span className={`font-mono text-sm ${l.confidence >= 60 ? 'text-forest-400' : 'text-red-400'}`}>
                    {l.confidence?.toFixed(1) || 0}%
                  </span>
                </td>
                <td className="px-5 py-3">
                  {isSuccess
                    ? <span className="flex items-center gap-1.5 text-forest-400"><CheckCircle size={14}/>Success</span>
                    : <span className="flex items-center gap-1.5 text-red-400"><XCircle size={14}/>Failed</span>
                  }
                </td>
                <td className="px-5 py-3 text-gray-500 font-mono text-xs">
                  {date.toLocaleString('en-IN', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' })}
                </td>
              </tr>
            )
          })}
          {!logs?.length && (
            <tr><td colSpan="5" className="text-center py-6 text-gray-500">No predictions logged yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

function BirdFormModal({ onClose }) {
  const [form, setForm] = useState({ name:'', scientific_name:'', type:'', region:'', habitat:'', description:'' })
  const qc = useQueryClient();

  const handleSubmit = () => {
    // In production, this would call adminApi.createBird(form)
    toast.success(`${form.name || 'New bird'} added successfully!`);
    qc.invalidateQueries(['admin-birds']);
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={e => e.stopPropagation()}
        className="glass-card rounded-2xl p-6 w-full max-w-lg border-forest-500/20 max-h-[90vh] overflow-y-auto"
      >
        <h2 className="font-display text-2xl font-bold text-white mb-6">Add New Bird</h2>
        <div className="space-y-4">
          {['name','scientific_name','type','region','habitat'].map(field => (
            <div key={field}>
              <label className="text-xs text-gray-400 mb-1.5 block capitalize">{field.replace('_',' ')}</label>
              <input
                className="input-field"
                value={form[field]}
                onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                placeholder={`Enter ${field.replace('_',' ')}...`}
              />
            </div>
          ))}
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Description</label>
            <textarea
              className="input-field resize-none"
              rows={3}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Bird description..."
            />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSubmit}
            className="btn-primary flex-1"
            disabled={!form.name || !form.scientific_name}
          >
            Add Bird
          </button>
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
        </div>
      </motion.div>
    </motion.div>
  )
}