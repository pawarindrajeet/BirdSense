import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Search, Filter, Bird, Globe2, TreePine, ChevronRight, X } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { birdsApi } from '../utils/api'

const REGIONS = ['All', 'Pan-India', 'North India', 'South India', 'East India', 'West India', 'Northeast India', 'Himalayan']
const TYPES   = ['All', 'Songbird', 'Raptor', 'Waterbird', 'Gamebird', 'Seabird', 'Wader', 'Pigeon', 'Parrot', 'Owl']

// Fallback data just in case the backend is offline - Now with images!
const MOCK_BIRDS = [
  { id: 1, name: 'Indian Peafowl',        scientific_name: 'Pavo cristatus',           region: 'Pan-India',        type: 'Gamebird',  image_url: 'https://images.unsplash.com/photo-1515589553490-67c1e555e003?auto=format&fit=crop&q=80&w=800', tags: ['National Bird', 'Grassland'] },
  { id: 2, name: 'Indian Robin',          scientific_name: 'Copsychus fulicatus',      region: 'Pan-India',        type: 'Songbird',  image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Indian_Robin_%28Copsychus_fulicatus%29.jpg/800px-Indian_Robin_%28Copsychus_fulicatus%29.jpg', tags: ['Common', 'Garden'] },
  { id: 3, name: 'Common Kingfisher',     scientific_name: 'Alcedo atthis',            region: 'Pan-India',        type: 'Waterbird', image_url: 'https://images.unsplash.com/photo-1552728089-57168a14b8ab?auto=format&fit=crop&q=80&w=800', tags: ['Riverine', 'Colorful'] },
  { id: 4, name: 'Indian Eagle-Owl',      scientific_name: 'Bubo bengalensis',         region: 'Pan-India',        type: 'Owl',       image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Indian_Eagle_Owl.jpg/800px-Indian_Eagle_Owl.jpg', tags: ['Nocturnal', 'Forest'] },
  { id: 5, name: 'Rose-ringed Parakeet',  scientific_name: 'Psittacula krameri',       region: 'Pan-India',        type: 'Parrot',    image_url: 'https://images.unsplash.com/photo-1544530018-888de87de97e?auto=format&fit=crop&q=80&w=800', tags: ['Common', 'Colorful'] },
  { id: 6, name: 'Red-vented Bulbul',     scientific_name: 'Pycnonotus cafer',         region: 'Pan-India',        type: 'Songbird',  image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Red-vented_bulbul_%28Pycnonotus_cafer%29.jpg/800px-Red-vented_bulbul_%28Pycnonotus_cafer%29.jpg', tags: ['Common', 'Garden'] },
]

function BirdCard({ bird }) {
  const [imgError, setImgError] = useState(false);

  // Helper function: Extracts the real URL if the backend prepends a local folder path
  const getCleanUrl = (url) => {
    if (!url) return null;
    const httpMatch = url.match(/(https?:\/\/[^\s]+)/);
    return httpMatch ? httpMatch[0] : url;
  };

  const finalImageUrl = getCleanUrl(bird.image_url);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3 }}
    >
      <Link to={`/birds/${bird.id}`} className="block group bird-card">
        <div className="glass-card rounded-2xl overflow-hidden border-surface-border hover:border-forest-500/30 transition-all duration-300 hover:-translate-y-1">
          {/* Image */}
          <div className="relative h-44 overflow-hidden bg-surface-hover">
            {finalImageUrl && !imgError ? (
              <img
                src={finalImageUrl}
                alt={bird.name}
                className="w-full h-full object-cover bird-card-image"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Bird className="text-gray-700" size={48} />
              </div>
            )}
            {/* Type badge */}
            <div className="absolute top-3 right-3">
              <span className="badge badge-blue text-xs backdrop-blur-sm">{bird.type}</span>
            </div>
          </div>

          {/* Content */}
          <div className="p-4">
            <h3 className="font-display font-semibold text-white text-lg leading-tight mb-1">
              {bird.name}
            </h3>
            <p className="text-xs text-gray-500 italic mb-3">{bird.scientific_name}</p>

            <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
              <Globe2 size={11} className="text-midnight-400" />
              {bird.region}
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {/* Handle tags safely since DB might return JSON or array */}
              {Array.isArray(bird.tags) && bird.tags.slice(0, 2).map(t => (
                <span key={t} className="badge badge-green text-xs">{t}</span>
              ))}
              {typeof bird.tags === 'string' && JSON.parse(bird.tags || '[]').slice(0, 2).map(t => (
                <span key={t} className="badge badge-green text-xs">{t}</span>
              ))}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-surface-border">
              <span className="text-xs text-gray-500">View details</span>
              <ChevronRight className="text-gray-500 group-hover:text-forest-400 transition-colors" size={15} />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

function SkeletonCard() {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="skeleton h-44" />
      <div className="p-4 space-y-3">
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-3 w-1/2" />
        <div className="skeleton h-3 w-1/3" />
        <div className="skeleton h-4 w-2/3" />
      </div>
    </div>
  )
}

export default function Explore() {
  const [search, setSearch]     = useState('')
  const [region, setRegion]     = useState('All')
  const [type, setType]         = useState('All')
  const [showFilters, setShowFilters] = useState(false)

  // Fetch real data from the FastAPI backend!
  const { data: birds, isLoading } = useQuery({
    queryKey: ['birds', search, region, type],
    queryFn: async () => {
      try {
        // Fetch all birds from the database via your API utility
        const response = await birdsApi.getAll() 
        const allBirds = response.data || []
        
        // Filter the database results based on the UI states
        return allBirds.filter(b => {
          const matchQ = !search || b.name.toLowerCase().includes(search.toLowerCase()) || b.scientific_name.toLowerCase().includes(search.toLowerCase())
          const matchR = region === 'All' || b.region === region
          const matchT = type   === 'All' || b.type === type
          return matchQ && matchR && matchT
        })
      } catch (err) {
        console.warn("Backend API unavailable, falling back to mock data.", err)
        // Fallback simulation just in case
        await new Promise(r => setTimeout(r, 600))
        return MOCK_BIRDS.filter(b => {
          const matchQ = !search || b.name.toLowerCase().includes(search.toLowerCase()) || b.scientific_name.toLowerCase().includes(search.toLowerCase())
          const matchR = region === 'All' || b.region === region
          const matchT = type   === 'All' || b.type === type
          return matchQ && matchR && matchT
        })
      }
    },
    staleTime: 30_000,
  })

  const activeFilters = [
    region !== 'All' && { label: region, clear: () => setRegion('All') },
    type   !== 'All' && { label: type,   clear: () => setType('All') },
  ].filter(Boolean)

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="text-center mb-10">
          <div className="badge badge-blue mx-auto mb-4"><TreePine size={11}/>Bird Database</div>
          <h1 className="font-display text-4xl font-bold text-white mb-3">
            Explore <span className="gradient-text">Bird Species</span>
          </h1>
          <p className="text-gray-400 max-w-xl mx-auto">
            Browse our database of bird species found across India, with images, audio samples, and detailed profiles.
          </p>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={17} />
            <input
              type="text"
              placeholder="Search by name or scientific name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-11"
            />
          </div>
          <button
            onClick={() => setShowFilters(v => !v)}
            className={`btn-secondary flex items-center gap-2 px-4 py-3 ${showFilters ? 'bg-forest-500/10' : ''}`}
          >
            <Filter size={15} />
            Filters
            {activeFilters.length > 0 && (
              <span className="w-5 h-5 rounded-full bg-forest-500 text-white text-xs flex items-center justify-center">
                {activeFilters.length}
              </span>
            )}
          </button>
        </div>

        {/* Filter panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="glass-card rounded-2xl p-5 mb-4 overflow-hidden"
            >
              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs text-gray-400 font-medium mb-2 block">Region</label>
                  <div className="flex flex-wrap gap-2">
                    {REGIONS.map(r => (
                      <button
                        key={r}
                        onClick={() => setRegion(r)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          region === r
                            ? 'bg-forest-500/20 text-forest-400 border border-forest-500/40'
                            : 'text-gray-400 border border-surface-border hover:border-gray-500'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-400 font-medium mb-2 block">Type</label>
                  <div className="flex flex-wrap gap-2">
                    {TYPES.map(t => (
                      <button
                        key={t}
                        onClick={() => setType(t)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          type === t
                            ? 'bg-midnight-500/20 text-midnight-400 border border-midnight-500/40'
                            : 'text-gray-400 border border-surface-border hover:border-gray-500'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active filter chips */}
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {activeFilters.map(f => (
              <button
                key={f.label}
                onClick={f.clear}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs bg-forest-500/10 text-forest-400 border border-forest-500/20 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 transition-all"
              >
                {f.label}<X size={11}/>
              </button>
            ))}
          </div>
        )}

        {/* Results count */}
        <div className="text-sm text-gray-500 mb-6">
          {isLoading ? 'Loading...' : `${birds?.length ?? 0} birds found`}
        </div>

        {/* Grid */}
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
            : <AnimatePresence mode="popLayout">
                {birds?.map(b => <BirdCard key={b.id} bird={b} />)}
              </AnimatePresence>
          }
        </motion.div>

        {!isLoading && birds?.length === 0 && (
          <div className="text-center py-20">
            <Bird className="text-gray-700 mx-auto mb-4" size={48} />
            <p className="text-gray-400 font-display text-xl">No birds found</p>
            <p className="text-gray-600 text-sm mt-2">Try adjusting your search or filters</p>
          </div>
        )}
      </motion.div>
    </div>
  )
}