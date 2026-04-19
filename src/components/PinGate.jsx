import { useState } from 'react'
import { Delete } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

const KEYS = ['1','2','3','4','5','6','7','8','9','','0','⌫']

export default function PinGate() {
  const { setAuthed } = useApp()
  const [pin, setPin] = useState('')
  const [error, setError]   = useState(false)
  const [shake, setShake]   = useState(false)

  const storedPin = () => localStorage.getItem('fms_pin') || '1234'

  function press(k) {
    if (k === '⌫') {
      setPin(p => p.slice(0, -1))
      setError(false)
      return
    }
    if (!k) return
    const next = pin + k
    setPin(next)
    if (next.length === 4) {
      if (next === storedPin()) {
        setAuthed(true)
      } else {
        setShake(true)
        setError(true)
        setTimeout(() => { setPin(''); setShake(false) }, 600)
      }
    }
  }

  const dots = Array.from({ length: 4 }, (_, i) => i < pin.length)

  return (
    <div className="h-full flex flex-col items-center justify-center bg-bg select-none">
      <div className="mb-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-900/40">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        </div>
        <h1 className="text-xl font-bold text-white tracking-tight">نظام إدارة المصنع</h1>
        <p className="text-muted text-sm mt-1">مصنع نسيج الذهب</p>
      </div>

      <div className={`flex gap-4 mb-8 ${shake ? 'animate-[shake_0.5s_ease]' : ''}`}
           style={shake ? { animation: 'shake 0.4s ease' } : {}}>
        {dots.map((filled, i) => (
          <div
            key={i}
            className={`w-4 h-4 rounded-full border-2 transition-all duration-150 ${
              filled
                ? error ? 'bg-red-500 border-red-500' : 'bg-indigo-500 border-indigo-500'
                : 'bg-transparent border-border'
            }`}
          />
        ))}
      </div>

      {error && (
        <p className="text-red-400 text-sm mb-4 fade-in">الرقم السري غير صحيح</p>
      )}

      <div className="grid grid-cols-3 gap-3 w-64">
        {KEYS.map((k, i) => (
          <button
            key={i}
            onClick={() => press(k)}
            disabled={!k && k !== '0'}
            className={`
              h-14 rounded-2xl text-lg font-semibold transition-all duration-100 active:scale-95
              ${k === '⌫'
                ? 'bg-card border border-border text-muted hover:bg-border hover:text-white'
                : k
                ? 'bg-card border border-border text-white hover:bg-border hover:border-indigo-600 hover:text-indigo-400'
                : 'invisible'
              }
            `}
          >
            {k === '⌫' ? <Delete size={18} className="mx-auto" /> : k}
          </button>
        ))}
      </div>

      <p className="text-muted text-xs mt-8">الرقم السري الافتراضي: 1234</p>
    </div>
  )
}
