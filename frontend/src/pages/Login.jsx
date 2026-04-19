// Login.jsx — also includes Register in same file for brevity
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bird, Mail, Lock, Eye, EyeOff, Loader2, User } from 'lucide-react'
import { useAuthStore } from '../context/store'
import { authApi } from '../utils/api'
import toast from 'react-hot-toast'

function AuthLayout({ children, title, subtitle, linkText, linkTo, linkLabel }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-surface-dark relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-forest-600/8 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-midnight-600/8 rounded-full blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 group mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest-500 to-forest-700 flex items-center justify-center shadow-glow-green">
              <Bird className="text-white" size={20} />
            </div>
            <span className="font-display font-semibold text-2xl text-white">
              Bird<span className="gradient-text-green">Sense</span>
            </span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-white mb-2">{title}</h1>
          <p className="text-gray-400 text-sm">{subtitle}</p>
        </div>

        <div className="glass-card rounded-2xl p-8 border-surface-border">
          {children}
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          {linkText}{' '}
          <Link to={linkTo} className="text-forest-400 hover:text-forest-300 font-medium transition-colors">
            {linkLabel}
          </Link>
        </p>
      </motion.div>
    </div>
  )
}

function PasswordInput({ value, onChange, placeholder }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="input-field pl-11 pr-11"
        required
      />
      <button
        type="button"
        onClick={() => setShow(v => !v)}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  )
}

export default function Login() {
  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login }   = useAuthStore()
  const navigate    = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await authApi.login({ email, password })
      login(data.user, data.access_token)
      toast.success(`Welcome back, ${data.user.name}!`)
      navigate('/')
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
        toast.error(detail[0].msg);
      } else if (typeof detail === 'string') {
        toast.error(detail);
      } else {
        toast.error('Invalid credentials');
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in to your BirdSense account"
      linkText="Don't have an account?"
      linkTo="/register"
      linkLabel="Create one →"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email address"
            className="input-field pl-11"
            required
          />
        </div>
        <PasswordInput value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" />

        <div className="flex items-center justify-end">
          <button type="button" className="text-xs text-forest-400 hover:text-forest-300 transition-colors">
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? <><Loader2 className="animate-spin" size={16}/>Signing in...</> : 'Sign In'}
        </button>

        {/* Demo hint */}
        <div className="text-center text-xs text-gray-600 pt-2">
          Demo: <span className="text-gray-500">admin@birdsense.com / admin123</span>
        </div>
      </form>
    </AuthLayout>
  )
}

export function Register() {
  const [form, setForm]   = useState({ name:'', email:'', password:'', confirm:'' })
  const [loading, setLoading] = useState(false)
  const { login }  = useAuthStore()
  const navigate   = useNavigate()

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return }
    setLoading(true)
    try {
      const { data } = await authApi.register({ name: form.name, email: form.email, password: form.password })
      login(data.user, data.access_token)
      toast.success('Account created!')
      navigate('/')
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
        toast.error(detail[0].msg);
      } else if (typeof detail === 'string') {
        toast.error(detail);
      } else {
        toast.error('Registration failed');
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join BirdSense and start exploring"
      linkText="Already have an account?"
      linkTo="/login"
      linkLabel="Sign in →"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
          <input type="text" value={form.name} onChange={set('name')} placeholder="Full name" className="input-field pl-11" required />
        </div>
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
          <input type="email" value={form.email} onChange={set('email')} placeholder="Email address" className="input-field pl-11" required />
        </div>
        <PasswordInput value={form.password} onChange={set('password')} placeholder="Password (min. 8 chars)" />
        <PasswordInput value={form.confirm} onChange={set('confirm')} placeholder="Confirm password" />

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? <><Loader2 className="animate-spin" size={16}/>Creating account...</> : 'Create Account'}
        </button>
      </form>
    </AuthLayout>
  )
}

export { Login }