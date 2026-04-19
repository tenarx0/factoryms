import { useState, useRef } from 'react'
import { Delete, Mic, MicOff } from 'lucide-react'

const KEYS = ['7','8','9','4','5','6','1','2','3','.','0','⌫']

export default function Calculator({ onConfirm, confirmLabel = 'تأكيد', placeholder = '0.00' }) {
  const [value, setValue]   = useState('')
  const [listening, setLis] = useState(false)
  const recogRef = useRef(null)

  function press(k) {
    if (k === '⌫') {
      setValue(v => v.slice(0, -1))
      return
    }
    if (k === '.' && value.includes('.')) return
    if (value.length >= 12) return
    setValue(v => v + k)
  }

  function startVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { alert('المتصفح لا يدعم الإدخال الصوتي'); return }

    const rec = new SR()
    rec.lang = 'ar-EG'
    rec.interimResults = false
    rec.maxAlternatives = 1

    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript.trim()
      const cleaned = transcript.replace(/[^\d.٠١٢٣٤٥٦٧٨٩]/g, '')
      const western = cleaned.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      if (western) setValue(western)
      setLis(false)
    }
    rec.onerror = () => setLis(false)
    rec.onend   = () => setLis(false)

    recogRef.current = rec
    rec.start()
    setLis(true)
  }

  function stopVoice() {
    recogRef.current?.stop()
    setLis(false)
  }

  const num = parseFloat(value) || 0

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-bg rounded-2xl border border-border px-4 py-3 text-left">
        <p className="text-xs text-muted mb-1 text-right">المبلغ</p>
        <div className="flex items-center justify-between">
          <button
            onClick={listening ? stopVoice : startVoice}
            className={`p-2 rounded-xl transition-colors ${
              listening
                ? 'bg-red-600/20 text-red-400 animate-pulse'
                : 'bg-border text-muted hover:text-white'
            }`}
          >
            {listening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          <span className="text-2xl font-bold text-white font-mono tracking-tight">
            {value || <span className="text-muted">{placeholder}</span>}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {KEYS.map((k, i) => (
          <button
            key={i}
            onClick={() => press(k)}
            className={`h-12 rounded-xl text-base font-semibold transition-all duration-100 active:scale-95 ${
              k === '⌫'
                ? 'bg-border text-muted hover:bg-red-900/30 hover:text-red-400'
                : 'bg-border text-white hover:bg-indigo-600/20 hover:text-indigo-300'
            }`}
          >
            {k === '⌫' ? <Delete size={16} className="mx-auto" /> : k}
          </button>
        ))}
      </div>

      <button
        onClick={() => { if (num > 0) onConfirm(num) }}
        disabled={num <= 0}
        className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold transition-colors"
      >
        {confirmLabel}
      </button>
    </div>
  )
}
