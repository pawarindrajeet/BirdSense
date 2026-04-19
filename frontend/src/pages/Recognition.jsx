import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Mic, MicOff, Upload, Play, Pause, RefreshCw,
  CheckCircle, AlertCircle, Bird, Globe2, TreePine,
  ChevronRight, X, Loader2, FileAudio, Volume2
} from 'lucide-react'
import { predictApi } from '../utils/api'
import toast from 'react-hot-toast'

// ── Helper: Converts browser audio to a TRUE uncompressed WAV file ──
function audioBufferToWav(buffer) {
  const numOfChan = buffer.numberOfChannels
  const length = buffer.length * numOfChan * 2 + 44
  const arrayBuffer = new ArrayBuffer(length)
  const view = new DataView(arrayBuffer)
  const channels = []
  let offset = 0
  let pos = 0

  function setUint16(data) { view.setUint16(offset, data, true); offset += 2; }
  function setUint32(data) { view.setUint32(offset, data, true); offset += 4; }

  setUint32(0x46464952) // "RIFF"
  setUint32(length - 8) // file length - 8
  setUint32(0x45564157) // "WAVE"
  setUint32(0x20746d66) // "fmt " chunk
  setUint32(16) // length = 16
  setUint16(1) // PCM (uncompressed)
  setUint16(numOfChan)
  setUint32(buffer.sampleRate)
  setUint32(buffer.sampleRate * 2 * numOfChan) // avg. bytes/sec
  setUint16(numOfChan * 2) // block-align
  setUint16(16) // 16-bit
  setUint32(0x61746164) // "data" - chunk
  setUint32(length - pos - 4) // chunk length

  for (let i = 0; i < buffer.numberOfChannels; i++) {
    channels.push(buffer.getChannelData(i))
  }

  while (pos < buffer.length) {
    for (let i = 0; i < numOfChan; i++) {
      let sample = Math.max(-1, Math.min(1, channels[i][pos]))
      sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0
      view.setInt16(offset, sample, true)
      offset += 2
    }
    pos++
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' })
}
// ────────────────────────────────────────────────────────────────────

function WaveformVisualizer({ isRecording, audioLevels }) {
  const bars = Array.from({ length: 32 }, (_, i) => i)
  return (
    <div className="flex items-center justify-center gap-1 h-16">
      {bars.map(i => {
        const level = audioLevels?.[i] ?? Math.random() * 0.3 + 0.1
        const height = isRecording ? Math.max(4, level * 60) : 4
        return (
          <motion.div
            key={i}
            className="w-1 rounded-full"
            style={{
              background: isRecording
                ? `linear-gradient(to top, #16a34a, #4ade80)`
                : '#374151',
            }}
            animate={{ height }}
            transition={{ duration: 0.1, ease: 'easeOut' }}
          />
        )
      })}
    </div>
  )
}

function ResultCard({ result }) {
  // Rely on the backend's smart threshold!
  const isRecognized = result.recognized === true

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`card mt-6 border-2 ${isRecognized ? 'border-forest-500/30' : 'border-red-500/20'}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {isRecognized
            ? <CheckCircle className="text-forest-400" size={22} />
            : <AlertCircle className="text-red-400" size={22} />
          }
          <div>
            <div className="text-xs text-gray-500 mb-0.5">
              {isRecognized ? 'Species Identified' : 'Low Confidence'}
            </div>
            <h3 className="font-display text-2xl font-semibold text-white">
              {isRecognized ? result.bird_name : 'Unrecognized Sound'}
            </h3>
          </div>
        </div>
        <div className={`text-right ${isRecognized ? 'text-forest-400' : 'text-red-400'}`}>
          <div className="font-mono text-2xl font-bold">{result.confidence?.toFixed(1) || 0}%</div>
          <div className="text-xs text-gray-500">confidence</div>
        </div>
      </div>

      {/* Confidence bar */}
      <div className="mb-5">
        <div className="w-full h-2.5 bg-surface-hover rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${result.confidence || 0}%` }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className="h-full rounded-full"
            style={{
              background: isRecognized
                ? 'linear-gradient(90deg, #16a34a, #4ade80)'
                : 'linear-gradient(90deg, #dc2626, #f87171)',
            }}
          />
        </div>
      </div>

      {isRecognized && result.bird && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <InfoRow label="Scientific Name" value={result.bird.scientific_name} italic />
            <InfoRow label="Family"          value={result.bird.family} />
            <InfoRow label="Habitat"         value={result.bird.habitat} />
            <InfoRow label="Region"          value={result.bird.region} />
          </div>
          <div>
            {result.bird.image_url ? (
              <img
                src={result.bird.image_url}
                alt={result.bird_name}
                className="w-full h-48 object-cover rounded-xl bird-card-image"
              />
            ) : (
              <div className="w-full h-48 bg-surface-hover rounded-xl flex items-center justify-center">
                <Bird className="text-gray-600" size={48} />
              </div>
            )}
          </div>
        </div>
      )}

      {isRecognized && result.bird_id && (
        <div className="mt-4 pt-4 border-t border-surface-border flex items-center justify-between">
          <div className="flex gap-2 flex-wrap">
            {Array.isArray(result.bird?.tags) ? result.bird.tags.map(t => (
              <span key={t} className="badge badge-green text-xs">{t}</span>
            )) : null}
          </div>
          <Link
            to={`/birds/${result.bird_id}`}
            className="flex items-center gap-1.5 text-sm text-forest-400 hover:text-forest-300 transition-colors"
          >
            Full Profile <ChevronRight size={14} />
          </Link>
        </div>
      )}

      {!isRecognized && (
        <p className="text-sm text-gray-400 mt-2">
          The audio didn't match any species in our database with enough confidence.
          It might be background noise, human speech, or a species we haven't learned yet.
        </p>
      )}
    </motion.div>
  )
}

function InfoRow({ label, value, italic }) {
  return (
    <div>
      <dt className="text-xs text-gray-500 mb-0.5">{label}</dt>
      <dd className={`text-sm text-white ${italic ? 'italic' : ''}`}>{value || '—'}</dd>
    </div>
  )
}

export default function Recognition() {
  const [searchParams] = useSearchParams()
  const defaultMode = searchParams.get('mode') === 'record' ? 'record' : 'upload'

  const [mode, setMode]                 = useState(defaultMode)
  const [file, setFile]                 = useState(null)
  const [isRecording, setIsRecording]   = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [audioLevels, setAudioLevels]   = useState([])
  const [isAnalyzing, setIsAnalyzing]   = useState(false)
  const [result, setResult]             = useState(null)
  const [uploadProgress, setUploadProgress] = useState(0)

  const mediaRecorderRef = useRef(null)
  const audioChunksRef   = useRef([])
  const timerRef         = useRef(null)
  const analyserRef      = useRef(null)
  const animFrameRef     = useRef(null)
  const streamRef        = useRef(null)

  // Cleanup on unmount
  useEffect(() => () => {
    clearInterval(timerRef.current)
    cancelAnimationFrame(animFrameRef.current)
    streamRef.current?.getTracks().forEach(t => t.stop())
  }, [])

  const onDrop = useCallback((accepted) => {
    const f = accepted[0]
    if (!f) return
    if (!['audio/mpeg', 'audio/wav', 'audio/wave', 'audio/x-wav', 'audio/ogg', 'audio/flac', 'audio/webm'].includes(f.type)) {
      toast.error('Please upload an MP3, WAV, OGG, or FLAC file')
      return
    }
    setFile(f)
    setResult(null)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'audio/*': ['.mp3', '.wav', '.ogg', '.flac', '.m4a'] }, maxFiles: 1
  })

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      // Visualizer
      const ctx = new window.AudioContext()
      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 64
      source.connect(analyser)
      analyserRef.current = analyser

      function updateLevels() {
        const data = new Uint8Array(analyser.frequencyBinCount)
        analyser.getByteFrequencyData(data)
        setAudioLevels(Array.from(data).map(v => v / 255))
        animFrameRef.current = requestAnimationFrame(updateLevels)
      }
      updateLevels()

      // Recorder
      const mr = new MediaRecorder(stream)
      mediaRecorderRef.current = mr
      audioChunksRef.current = []
      mr.ondataavailable = e => audioChunksRef.current.push(e.data)
      
      mr.onstop = async () => {
        try {
          toast('Processing audio...', { icon: '⚙️' })
          
          // 1. Get the raw web browser recording
          const rawBlob = new Blob(audioChunksRef.current, { type: mr.mimeType })
          const arrayBuffer = await rawBlob.arrayBuffer()
          
          // 2. Decode it into raw audio data
          const audioContext = new (window.AudioContext || window.webkitAudioContext)()
          const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
          
          // 3. Encode it into a true WAV file using our helper
          const wavBlob = audioBufferToWav(audioBuffer)
          const f = new File([wavBlob], 'recording.wav', { type: 'audio/wav' })
          
          setFile(f)
          setResult(null)
        } catch (err) {
          console.error("Audio processing error:", err)
          toast.error('Failed to process recording')
        } finally {
          cancelAnimationFrame(animFrameRef.current)
          stream.getTracks().forEach(t => t.stop())
        }
      }
      
      mr.start(100)
      setIsRecording(true)
      setRecordingTime(0)
      timerRef.current = setInterval(() => setRecordingTime(t => t + 1), 1000)
      toast.success('Recording started')
    } catch {
      toast.error('Microphone access denied. Please allow microphone permissions.')
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop()
    clearInterval(timerRef.current)
    setIsRecording(false)
  }

  async function analyzeAudio() {
    if (!file) return
    setIsAnalyzing(true)
    setResult(null)
    setUploadProgress(0)
    try {
      const fd = new FormData()
      fd.append('audio', file)
      const { data } = await predictApi.uploadAudio(fd, e => {
        setUploadProgress(Math.round((e.loaded / e.total) * 100))
      })
      setResult(data)
      
      if (data.recognized) {
          toast.success('Species identified!')
      } else {
          toast('Could not identify species.', { icon: '🤔' })
      }
      
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Analysis failed. Please try again.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const fmt = (s) => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-center mb-10">
          <div className="badge badge-green mx-auto mb-4"><Volume2 size={11}/>Sound Analysis</div>
          <h1 className="font-display text-4xl font-bold text-white mb-3">
            Bird Sound <span className="gradient-text-green">Recognition</span>
          </h1>
          <p className="text-gray-400">Upload an audio file or record live — our AI identifies the species instantly.</p>
        </div>

        {/* Mode toggle */}
        <div className="flex rounded-xl border border-surface-border p-1 mb-8 bg-surface-card">
          {['upload', 'record'].map(m => (
            <button
              key={m}
              onClick={() => { setMode(m); setFile(null); setResult(null) }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                mode === m
                  ? 'bg-forest-500/20 text-forest-400 border border-forest-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {m === 'upload' ? <><Upload size={15}/>Upload File</> : <><Mic size={15}/>Record Live</>}
            </button>
          ))}
        </div>

        {/* Upload mode */}
        {mode === 'upload' && (
          <div
            {...getRootProps()}
            className={`relative rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-all duration-300
              ${isDragActive ? 'drop-zone-active' : 'border-surface-border hover:border-forest-500/40 hover:bg-forest-500/5'}`}
          >
            <input {...getInputProps()} />
            {file ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-forest-500/15 flex items-center justify-center">
                    <FileAudio className="text-forest-400" size={20} />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-medium text-white">{file.name}</div>
                    <div className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                  </div>
                </div>
                <button onClick={e => { e.stopPropagation(); setFile(null) }} className="text-gray-500 hover:text-red-400 transition-colors">
                  <X size={18} />
                </button>
              </div>
            ) : (
              <>
                <div className="w-14 h-14 rounded-2xl bg-surface-hover flex items-center justify-center mx-auto mb-4">
                  <Upload className="text-gray-400" size={24} />
                </div>
                <p className="text-white font-medium mb-1">Drop your audio file here</p>
                <p className="text-sm text-gray-500">MP3, WAV, OGG, FLAC — up to 10MB</p>
              </>
            )}
          </div>
        )}

        {/* Record mode */}
        {mode === 'record' && (
          <div className="glass-card rounded-2xl p-8 text-center border-surface-border">
            <WaveformVisualizer isRecording={isRecording} audioLevels={audioLevels} />

            <div className="font-mono text-3xl text-white mt-4 mb-6">{fmt(recordingTime)}</div>

            <div className="flex items-center justify-center gap-4">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300"
                  style={{ background: 'linear-gradient(135deg, #dc2626, #b91c1c)', boxShadow: '0 0 30px rgba(220,38,38,0.4)' }}
                >
                  <Mic className="text-white" size={24} />
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="w-16 h-16 rounded-full flex items-center justify-center bg-gray-600 hover:bg-gray-500 transition-all"
                >
                  <MicOff className="text-white" size={24} />
                </button>
              )}
            </div>

            <p className="text-xs text-gray-500 mt-4">
              {isRecording ? '🔴 Recording in progress...' : file ? `✅ ${file.name} ready` : 'Click the microphone to start'}
            </p>
          </div>
        )}

        {/* Upload progress */}
        {isAnalyzing && uploadProgress > 0 && uploadProgress < 100 && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-400 mb-1.5">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-surface-hover rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-midnight-500"
                animate={{ width: `${uploadProgress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        )}

        {/* Analyze button */}
        <AnimatePresence>
          {file && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onClick={analyzeAudio}
              disabled={isAnalyzing}
              className="btn-primary w-full mt-4 flex items-center justify-center gap-2 py-3.5 text-base disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <><Loader2 className="animate-spin" size={18} />Analyzing...</>
              ) : (
                <><Bird size={18} />Identify Bird</>
              )}
            </motion.button>
          )}
        </AnimatePresence>

        {/* Result */}
        <AnimatePresence>
          {result && <ResultCard result={result} />}
        </AnimatePresence>

        {/* Reset */}
        {(file || result) && (
          <button
            onClick={() => { setFile(null); setResult(null); setRecordingTime(0) }}
            className="btn-ghost w-full mt-3 flex items-center justify-center gap-2 text-sm"
          >
            <RefreshCw size={14} />Start Over
          </button>
        )}
      </motion.div>
    </div>
  )
}