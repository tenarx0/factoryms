import { useEffect, useState } from 'react'

export default function StatCard({ label, value, sub, accent = 'indigo', icon: Icon, hidden }) {
  const [displayed, setDisplayed] = useState('0')

  const accents = {
    indigo:  { border: 'border-t-indigo-600',  icon: 'bg-indigo-600/15 text-indigo-400' },
    emerald: { border: 'border-t-emerald-500', icon: 'bg-emerald-600/15 text-emerald-400' },
    red:     { border: 'border-t-red-500',     icon: 'bg-red-600/15 text-red-400' },
    amber:   { border: 'border-t-amber-500',   icon: 'bg-amber-600/15 text-amber-400' },
  }

  const a = accents[accent] || accents.indigo

  useEffect(() => {
    if (!hidden) setDisplayed(value)
  }, [value, hidden])

  return (
    <div className={`bg-card border border-border border-t-2 ${a.border} rounded-2xl p-4 flex gap-4 items-start`}>
      {Icon && (
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-none ${a.icon}`}>
          <Icon size={18} />
        </div>
      )}
      <div className="flex-1 min-w-0 animate-count">
        <p className="text-xs text-muted mb-1">{label}</p>
        <p className={`text-xl font-bold truncate ${hidden ? 'blur-sm select-none' : ''}`}>
          {hidden ? '••••••' : displayed}
        </p>
        {sub && <p className="text-xs text-muted mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}
