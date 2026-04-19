import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Mic2, Upload, Bird, Zap, Database, Globe2,
  ChevronRight, Sparkles, Waves, TreePine, Star
} from 'lucide-react'

const fadeUp = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0 } }
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } }

const FEATURES = [
  { icon: Mic2,     title: 'Real-Time Recording',  desc: 'Record bird sounds live with your microphone and get instant AI predictions', color: 'forest' },
  { icon: Upload,   title: 'Upload Audio',         desc: 'Upload MP3 or WAV files for analysis — fast, accurate, reliable', color: 'midnight' },
  { icon: Zap,      title: 'Instant Recognition',   desc: 'Deep learning model identifies species within seconds with confidence scores', color: 'amber' },
  { icon: Database, title: 'Rich Bird Database',    desc: 'Detailed profiles with images, habitat, range maps, and audio samples', color: 'forest' },
  { icon: Globe2,   title: 'India-Focused Data',    desc: 'Specialized dataset covering 200+ bird species found across the Indian subcontinent', color: 'midnight' },
  { icon: Bird,     title: 'Smart Exploration',     desc: 'Search and filter by region, type, habitat with beautiful visual cards', color: 'amber' },
]

const STATS = [
  { value: '200+', label: 'Bird Species' },
  { value: '95%',  label: 'Accuracy' },
  { value: '<2s',  label: 'Prediction Time' },
  { value: '50K+', label: 'Audio Samples' },
]

function StatCard({ value, label }) {
  return (
    <motion.div variants={fadeUp} className="text-center">
      <div className="font-display text-4xl font-bold gradient-text-green">{value}</div>
      <div className="text-sm text-gray-400 mt-1 font-body">{label}</div>
    </motion.div>
  )
}

function FeatureCard({ icon: Icon, title, desc, color }) {
  const colors = {
    forest:   { bg: 'bg-forest-500/10',   icon: 'text-forest-400',   border: 'hover:border-forest-500/30' },
    midnight: { bg: 'bg-midnight-500/10', icon: 'text-midnight-400', border: 'hover:border-midnight-500/30' },
    amber:    { bg: 'bg-amber-500/10',    icon: 'text-amber-400',    border: 'hover:border-amber-500/30' },
  }[color]
  return (
    <motion.div variants={fadeUp} className={`card cursor-default ${colors.border}`}>
      <div className={`w-11 h-11 rounded-xl ${colors.bg} flex items-center justify-center mb-4`}>
        <Icon className={colors.icon} size={22} />
      </div>
      <h3 className="font-display font-semibold text-white text-lg mb-2">{title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
    </motion.div>
  )
}

export default function Home() {
  return (
    <div className="overflow-hidden">
      {/* ── Hero ─────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex items-center justify-center px-4">
        {/* Background glows */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-forest-600/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-midnight-600/10 rounded-full blur-[120px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-forest-900/20 rounded-full blur-[150px]" />
          {/* Grid pattern */}
          <div className="absolute inset-0 bg-hero-pattern opacity-30" />
        </div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="relative max-w-4xl mx-auto text-center"
        >
          {/* Pill badge */}
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card-light border border-forest-500/20 mb-8">
            <Sparkles className="text-forest-400" size={14} />
            <span className="text-xs font-medium text-forest-300">AI-Powered Bird Sound Recognition</span>
          </motion.div>

          {/* Heading */}
          <motion.h1 variants={fadeUp} className="font-display text-5xl md:text-7xl font-bold text-white leading-tight mb-6">
            Hear a Bird.<br />
            <span className="gradient-text">Know Its Name.</span>
          </motion.h1>

          {/* Sub */}
          <motion.p variants={fadeUp} className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload or record bird sounds and let our deep learning model identify the species
            in seconds — with rich information about every bird found across India and beyond.
          </motion.p>

          {/* CTAs */}
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link to="/recognize" className="btn-primary flex items-center gap-2 text-base px-8 py-3.5">
              <Mic2 size={18} />
              Start Recognizing
              <ChevronRight size={16} />
            </Link>
            <Link to="/explore" className="btn-secondary flex items-center gap-2 text-base px-8 py-3.5">
              <Bird size={18} />
              Explore Birds
            </Link>
          </motion.div>

          {/* Waveform decoration */}
          <motion.div variants={fadeUp} className="flex items-end justify-center gap-1 h-16 mb-12 opacity-40">
            {[3,5,8,12,16,20,24,20,16,12,8,5,3,5,8,12,16,20,24,20,16,12,8,5,3].map((h, i) => (
              <div
                key={i}
                className="w-1 rounded-full bg-forest-500"
                style={{ height: `${h * 2.5}px`, animationDelay: `${i * 0.06}s` }}
              />
            ))}
          </motion.div>

          {/* Stats */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-2xl mx-auto"
          >
            {STATS.map(s => <StatCard key={s.label} {...s} />)}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gray-600"
        >
          <Waves size={20} />
        </motion.div>
      </section>

      {/* ── Upload/Record Quick Panel ─────────────── */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-forest-900/40 via-surface-card to-midnight-950/40 border border-forest-500/20 rounded-3xl" />
            <div className="relative p-8 md:p-12 flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1">
                <div className="badge badge-green mb-4">
                  <Zap size={11} />Quick Start
                </div>
                <h2 className="font-display text-3xl font-bold text-white mb-3">
                  Identify Any Bird Sound <br />
                  <span className="gradient-text-green">in Under 2 Seconds</span>
                </h2>
                <p className="text-gray-400 text-sm leading-relaxed mb-6">
                  Our CNN model trained on 50,000+ audio samples achieves 95%+ accuracy
                  across 200 Indian bird species. Upload a file or record live.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link to="/recognize" className="btn-primary flex items-center gap-2 py-2.5">
                    <Upload size={16} />Upload Audio
                  </Link>
                  <Link to="/recognize?mode=record" className="btn-secondary flex items-center gap-2 py-2.5">
                    <Mic2 size={16} />Record Live
                  </Link>
                </div>
              </div>
              {/* Visual mock result card */}
              <div className="w-full md:w-72 glass-card rounded-2xl p-5 border-forest-500/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-forest-500/20 flex items-center justify-center">
                    <Bird className="text-forest-400" size={20} />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-0.5">Identified Species</div>
                    <div className="font-display font-semibold text-white">Indian Peafowl</div>
                  </div>
                </div>
                <div className="text-xs text-gray-500 italic mb-3">Pavo cristatus</div>
                <div className="mb-2">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-400">Confidence</span>
                    <span className="text-forest-400 font-medium">94.7%</span>
                  </div>
                  <div className="w-full h-2 bg-surface-hover rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: '94.7%' }}
                      transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
                      viewport={{ once: true }}
                      className="h-full rounded-full"
                      style={{ background: 'linear-gradient(90deg, #22c55e, #4ade80)' }}
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="badge badge-green text-xs"><TreePine size={9}/>Grassland</span>
                  <span className="badge badge-blue text-xs"><Globe2 size={9}/>Pan-India</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────── */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="badge badge-blue mx-auto mb-4"><Star size={11}/>Features</div>
            <h2 className="font-display text-4xl font-bold text-white mb-4">
              Everything You Need to <br />
              <span className="gradient-text">Understand Birds</span>
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              From real-time audio recognition to a comprehensive knowledge base — all powered by AI.
            </p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {FEATURES.map(f => <FeatureCard key={f.title} {...f} />)}
          </motion.div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────── */}
      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-card rounded-3xl p-10 border-midnight-500/20 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-midnight-900/20 via-transparent to-forest-900/20 pointer-events-none" />
            <div className="relative">
              <Bird className="text-forest-400 mx-auto mb-4" size={40} />
              <h2 className="font-display text-3xl font-bold text-white mb-4">
                Ready to Discover the Birds <br />Around You?
              </h2>
              <p className="text-gray-400 mb-8">
                Join thousands of bird enthusiasts using BirdSense across India.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/register" className="btn-primary flex items-center gap-2 px-8">
                  <Sparkles size={16} />Create Free Account
                </Link>
                <Link to="/explore" className="btn-ghost text-gray-300 flex items-center gap-2">
                  Browse Birds <ChevronRight size={16} />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}