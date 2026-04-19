import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import {
  Bird, Globe2, TreePine, ArrowLeft, Volume2, MapPin,
  Calendar, Info, Mic2, ChevronRight
} from 'lucide-react'
import { birdsApi } from '../utils/api'

// Mock data as a safe fallback
const MOCK = {
  id: 1,
  name: 'Indian Peafowl',
  scientific_name: 'Pavo cristatus',
  family: 'Phasianidae',
  order: 'Galliformes',
  type: 'Gamebird',
  region: 'Pan-India',
  habitat: 'Dry deciduous forests, grasslands, cultivated areas',
  description: `The Indian Peafowl (Pavo cristatus) is the national bird of India and one of the most recognizable birds in the world. The male, commonly known as the peacock, is famous for its iridescent blue-green plumage and spectacular tail feathers that form a train of up to 200 elongated upper-tail coverts tipped with eye-spots.\n\nFound throughout the Indian subcontinent, peafowl thrive in a range of habitats from dry deciduous forests to cultivated farmland and the outskirts of villages. They are omnivorous, feeding on seeds, fruits, berries, insects, small mammals, and snakes.\n\nTheir distinctive call — a loud, piercing cry often described as "may-awe" — can be heard from great distances and is often associated with the onset of the monsoon season in rural India.`,
  diet: 'Omnivorous — seeds, insects, small reptiles, berries',
  conservation_status: 'Least Concern',
  iucn_status: 'LC',
  average_length_cm: 100,
  average_weight_kg: 4.0,
  wingspan_cm: 160,
  lifespan_years: 20,
  breeding_season: 'April–September',
  clutch_size: '4–8 eggs',
  tags: ['National Bird', 'Grassland', 'Forest', 'Common'],
  interesting_facts: [
    'The iconic "tail" is actually the upper tail coverts, not the actual tail feathers',
    'Only males have the colorful plumage; females (peahens) are brown',
    "The eye-spots on the train are used in courtship displays",
    'Peafowl are one of the largest flying birds in the world',
    'Sacred in Hindu mythology and associated with Lord Kartikeya',
  ],
  image_url: null,
  audio_url: null,
}

function InfoBlock({ label, value, italic }) {
  return (
    <div className="py-3 border-b border-surface-border last:border-0">
      <dt className="text-xs text-gray-500 mb-0.5">{label}</dt>
      <dd className={`text-sm text-white font-medium ${italic ? 'italic' : ''}`}>{value || '—'}</dd>
    </div>
  )
}

// Helper to safely parse JSON arrays coming from PostgreSQL JSONB columns
const safeParseArray = (data) => {
  if (Array.isArray(data)) return data;
  if (typeof data === 'string') {
    try { return JSON.parse(data); } catch (e) { return []; }
  }
  return [];
};

export default function BirdDetail() {
  const { id } = useParams()

  const { data: bird, isLoading } = useQuery({
    queryKey: ['bird', id],
    queryFn: async () => {
      try {
        // Fetch the real bird details from the backend!
        const res = await birdsApi.get(id)
        return res.data
      } catch (err) {
        console.warn(`Failed to fetch bird ${id}, falling back to mock data.`, err)
        await new Promise(r => setTimeout(r, 500))
        return MOCK
      }
    },
  })

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="skeleton h-8 w-32 mb-8" />
        <div className="grid md:grid-cols-2 gap-8">
          <div className="skeleton h-80 rounded-2xl" />
          <div className="space-y-4">
            {[200, 150, 100, 200, 150].map((w, i) => (
              <div key={i} className={`skeleton h-4`} style={{ width: `${w}px` }} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!bird) return null

  const tags = safeParseArray(bird.tags);
  const facts = safeParseArray(bird.interesting_facts);

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Back */}
        <Link to="/explore" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-8 transition-colors w-fit">
          <ArrowLeft size={16} />Back to Explore
        </Link>

        {/* Hero */}
        <div className="grid md:grid-cols-2 gap-8 mb-10">
          {/* Image */}
          <div className="relative h-72 md:h-96 rounded-2xl overflow-hidden bg-surface-hover">
            {bird.image_url
              ? <img src={bird.image_url} alt={bird.name} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center">
                  <Bird className="text-gray-700" size={80} />
                </div>
            }
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4">
              <span className="badge badge-blue">{bird.type}</span>
              {bird.iucn_status && (
                <span className={`ml-2 badge ${bird.iucn_status === 'LC' ? 'badge-green' : 'badge-amber'}`}>
                  IUCN: {bird.iucn_status}
                </span>
              )}
            </div>
          </div>

          {/* Info */}
          <div>
            <h1 className="font-display text-4xl font-bold text-white mb-1">{bird.name}</h1>
            <p className="text-gray-400 italic mb-4">{bird.scientific_name}</p>

            <div className="flex flex-wrap gap-2 mb-6">
              {tags.map(t => <span key={t} className="badge badge-green">{t}</span>)}
            </div>

            <dl className="glass-card rounded-2xl p-5 border-surface-border">
              <InfoBlock label="Family"     value={bird.family} />
              <InfoBlock label="Region"     value={bird.region} />
              <InfoBlock label="Habitat"    value={bird.habitat} />
              <InfoBlock label="Diet"       value={bird.diet} />
              <InfoBlock label="Lifespan"   value={bird.lifespan_years ? `~${bird.lifespan_years} years` : null} />
              <InfoBlock label="Breeding"   value={bird.breeding_season} />
              <InfoBlock label="Clutch"     value={bird.clutch_size} />
            </dl>
          </div>
        </div>

        {/* Description */}
        <div className="glass-card rounded-2xl p-6 mb-6 border-surface-border">
          <h2 className="font-display text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Info size={18} className="text-forest-400" />About
          </h2>
          <div className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">
            {bird.description || "No description available for this species yet."}
          </div>
        </div>

        {/* Physical stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Body Length', value: bird.average_length_cm ? `${bird.average_length_cm} cm` : '—' },
            { label: 'Weight',      value: bird.average_weight_kg ? `${bird.average_weight_kg} kg` : '—' },
            { label: 'Wingspan',    value: bird.wingspan_cm ? `${bird.wingspan_cm} cm` : '—' },
            { label: 'Lifespan',    value: bird.lifespan_years ? `~${bird.lifespan_years} yr` : '—' },
          ].map(s => (
            <div key={s.label} className="glass-card rounded-2xl p-4 text-center border-surface-border">
              <div className="font-display text-2xl font-bold gradient-text-green mb-1">{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Interesting facts */}
        {facts.length > 0 && (
          <div className="glass-card rounded-2xl p-6 mb-6 border-surface-border">
            <h2 className="font-display text-xl font-semibold text-white mb-4">✨ Interesting Facts</h2>
            <ul className="space-y-3">
              {facts.map((f, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-300">
                  <span className="w-5 h-5 rounded-full bg-forest-500/15 text-forest-400 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Audio sample */}
        {bird.audio_url && (
          <div className="glass-card rounded-2xl p-6 mb-6 border-surface-border">
            <h2 className="font-display text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Volume2 className="text-forest-400" size={18} />Audio Sample
            </h2>
            <audio controls src={bird.audio_url} className="w-full" />
          </div>
        )}

        {/* CTA */}
        <div className="flex items-center justify-between pt-6 border-t border-surface-border">
          <Link to="/explore" className="btn-ghost flex items-center gap-2 text-sm">
            <ArrowLeft size={14} />Back to Explore
          </Link>
          <Link to="/recognize" className="btn-primary flex items-center gap-2 text-sm py-2.5">
            <Mic2 size={15} />Try Recognition
            <ChevronRight size={14} />
          </Link>
        </div>
      </motion.div>
    </div>
  )
}