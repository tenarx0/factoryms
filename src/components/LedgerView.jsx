import { useState, useMemo } from 'react'
import { fmtDate, fmtAmount, transTypeLabel, transTypeColor, balanceClass } from '../utils/format.js'
import { Trash2 } from 'lucide-react'

export default function LedgerView({ transactions, currency, creditTypes, debitTypes, onDelete, filterTypes }) {
  const [filter, setFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo]     = useState('')

  const sorted = useMemo(() =>
    [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date))
  , [transactions])

  const filtered = useMemo(() => {
    return sorted.filter(t => {
      if (filter !== 'all' && t.type !== filter) return false
      if (dateFrom && t.date < dateFrom) return false
      if (dateTo   && t.date > dateTo)   return false
      return true
    })
  }, [sorted, filter, dateFrom, dateTo])

  let runningBalance = 0
  const rows = filtered.map(t => {
    const isCredit = creditTypes.includes(t.type)
    runningBalance += isCredit ? -t.amount : t.amount
    return { ...t, runningBalance }
  })

  const allTypes = [...new Set(transactions.map(t => t.type))]

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2 items-center">
        <div className="flex gap-1 bg-surface rounded-xl p-1">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 h-7 rounded-lg text-xs font-semibold transition-colors ${filter === 'all' ? 'bg-indigo-600 text-white' : 'text-muted hover:text-white'}`}
          >
            الكل
          </button>
          {allTypes.map(type => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-3 h-7 rounded-lg text-xs font-semibold transition-colors ${filter === type ? 'bg-indigo-600 text-white' : 'text-muted hover:text-white'}`}
            >
              {transTypeLabel(type)}
            </button>
          ))}
        </div>

        <input
          type="date"
          value={dateFrom}
          onChange={e => setDateFrom(e.target.value)}
          className="bg-surface border border-border text-white text-xs rounded-xl px-3 h-9 outline-none focus:border-indigo-500"
          title="من تاريخ"
        />
        <input
          type="date"
          value={dateTo}
          onChange={e => setDateTo(e.target.value)}
          className="bg-surface border border-border text-white text-xs rounded-xl px-3 h-9 outline-none focus:border-indigo-500"
          title="إلى تاريخ"
        />
        {(dateFrom || dateTo) && (
          <button
            onClick={() => { setDateFrom(''); setDateTo('') }}
            className="text-xs text-muted hover:text-white underline"
          >
            مسح الفلتر
          </button>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="py-12 text-center text-muted text-sm">لا توجد معاملات</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted text-xs">
                <th className="text-right py-2 px-3 font-semibold">التاريخ</th>
                <th className="text-right py-2 px-3 font-semibold">النوع</th>
                <th className="text-right py-2 px-3 font-semibold">المبلغ</th>
                <th className="text-right py-2 px-3 font-semibold">الرصيد</th>
                <th className="text-right py-2 px-3 font-semibold">ملاحظة</th>
                {onDelete && <th className="py-2 px-3" />}
              </tr>
            </thead>
            <tbody>
              {rows.map(t => (
                <tr key={t.id} className="border-b border-border/50 hover:bg-surface/60 group">
                  <td className="py-2.5 px-3 text-muted text-xs whitespace-nowrap">{fmtDate(t.date)}</td>
                  <td className={`py-2.5 px-3 font-semibold text-xs ${transTypeColor(t.type)}`}>
                    {transTypeLabel(t.type)}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-white">
                    {fmtAmount(t.amount)} <span className="text-muted text-xs">{currency}</span>
                  </td>
                  <td className={`py-2.5 px-3 font-mono font-bold text-xs ${balanceClass(-t.runningBalance)}`}>
                    {fmtAmount(Math.abs(t.runningBalance))}
                  </td>
                  <td className="py-2.5 px-3 text-muted text-xs max-w-[180px] truncate">{t.note || '—'}</td>
                  {onDelete && (
                    <td className="py-2.5 px-3">
                      <button
                        onClick={() => onDelete(t.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-muted hover:text-red-400 hover:bg-red-900/20 transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
