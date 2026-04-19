import { useState, useEffect, useCallback, useMemo } from 'react'
import { Plus, Trash2, Download, Receipt } from 'lucide-react'
import { getAll, add, remove } from '../db/index.js'
import { useApp } from '../context/AppContext.jsx'
import Modal from '../components/Modal.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import StatCard from '../components/StatCard.jsx'
import { fmtDate, fmtAmount, expCategoryLabel, today } from '../utils/format.js'
import { exportExpensesExcel } from '../utils/export.js'

const CATEGORIES = ['raw_material','utilities','maintenance','transport','salaries','other']
const CURRENCY = () => localStorage.getItem('fms_currency') || 'EGP'
const INPUT = 'w-full h-10 px-3 bg-surface border border-border rounded-xl text-sm text-white placeholder:text-muted outline-none focus:border-indigo-500 transition-colors'

export default function Expenses() {
  const { refreshKey, refresh } = useApp()
  const [expenses, setExpenses]   = useState([])
  const [addOpen, setAddOpen]     = useState(false)
  const [catFilter, setCatFilter] = useState('all')
  const [deleteId, setDeleteId]   = useState(null)
  const [dateFrom, setDateFrom]   = useState('')
  const [dateTo, setDateTo]       = useState('')

  const load = useCallback(async () => {
    const e = await getAll('expenses')
    setExpenses(e.sort((a, b) => new Date(b.date) - new Date(a.date)))
  }, [])

  useEffect(() => { load() }, [load, refreshKey])

  const cur = CURRENCY()

  const filtered = useMemo(() => {
    return expenses.filter(e => {
      if (catFilter !== 'all' && e.category !== catFilter) return false
      if (dateFrom && e.date < dateFrom) return false
      if (dateTo   && e.date > dateTo)   return false
      return true
    })
  }, [expenses, catFilter, dateFrom, dateTo])

  const totalFiltered = filtered.reduce((s, e) => s + e.amount, 0)
  const totalAll      = expenses.reduce((s, e) => s + e.amount, 0)

  // Monthly breakdown
  const monthly = useMemo(() => {
    const map = {}
    expenses.forEach(e => {
      const key = e.date?.slice(0, 7)
      if (!key) return
      map[key] = (map[key] || 0) + e.amount
    })
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 6)
  }, [expenses])

  async function deleteExpense(id) {
    await remove('expenses', id)
    refresh()
    load()
    setDeleteId(null)
  }

  return (
    <div className="p-5 flex flex-col gap-5 min-h-full">

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">المصروفات</h1>
          <p className="text-muted text-xs mt-0.5">{expenses.length} سجل</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportExpensesExcel(expenses)}
            className="flex items-center gap-2 px-3 h-9 rounded-xl bg-card border border-border text-muted hover:text-white hover:border-indigo-500 text-sm transition-colors"
          >
            <Download size={15} />
            <span className="hidden sm:inline">Excel</span>
          </button>
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-2 px-4 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
          >
            <Plus size={15} />
            إضافة مصروف
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="إجمالي المصروفات"  value={`${fmtAmount(totalAll)} ${cur}`}      accent="red"    icon={Receipt} />
        <StatCard label="المصروفات المفلترة" value={`${fmtAmount(totalFiltered)} ${cur}`} accent="amber"  icon={Receipt} />
        {monthly[0] && (
          <StatCard label="هذا الشهر" value={`${fmtAmount(monthly[0][1])} ${cur}`} accent="indigo" icon={Receipt} />
        )}
        {monthly[1] && (
          <StatCard label="الشهر الماضي" value={`${fmtAmount(monthly[1][1])} ${cur}`} accent="emerald" icon={Receipt} />
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="flex gap-1 bg-card border border-border rounded-xl p-1">
          <button onClick={() => setCatFilter('all')}
            className={`px-3 h-7 rounded-lg text-xs font-semibold transition-colors ${catFilter === 'all' ? 'bg-indigo-600 text-white' : 'text-muted hover:text-white'}`}>
            الكل
          </button>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCatFilter(cat)}
              className={`px-3 h-7 rounded-lg text-xs font-semibold transition-colors ${catFilter === cat ? 'bg-indigo-600 text-white' : 'text-muted hover:text-white'}`}>
              {expCategoryLabel(cat)}
            </button>
          ))}
        </div>
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
          className="bg-card border border-border text-white text-xs rounded-xl px-3 h-9 outline-none focus:border-indigo-500" title="من" />
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
          className="bg-card border border-border text-white text-xs rounded-xl px-3 h-9 outline-none focus:border-indigo-500" title="إلى" />
        {(dateFrom || dateTo) && (
          <button onClick={() => { setDateFrom(''); setDateTo('') }} className="text-xs text-muted hover:text-white underline">
            مسح
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden flex-1">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Receipt size={28} className="text-muted mb-3" />
            <p className="text-sm text-white font-semibold">لا توجد مصروفات</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted text-xs">
                <th className="text-right px-4 py-3 font-semibold">التاريخ</th>
                <th className="text-right px-4 py-3 font-semibold">الفئة</th>
                <th className="text-right px-4 py-3 font-semibold">المبلغ</th>
                <th className="text-right px-4 py-3 font-semibold">ملاحظة</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map(e => (
                <tr key={e.id} className="border-b border-border/50 hover:bg-surface/60 group">
                  <td className="px-4 py-3 text-muted text-xs">{fmtDate(e.date)}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-semibold px-2 py-1 rounded-lg bg-amber-500/10 text-amber-400">
                      {expCategoryLabel(e.category)}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-red-400">
                    {fmtAmount(e.amount)} <span className="text-xs text-muted">{cur}</span>
                  </td>
                  <td className="px-4 py-3 text-muted text-xs max-w-[200px] truncate">{e.note || '—'}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setDeleteId(e.id)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-muted hover:text-red-400 hover:bg-red-900/20 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {addOpen && <AddExpenseModal onClose={() => { setAddOpen(false); load(); refresh() }} />}
      {deleteId && (
        <ConfirmDialog
          message="هل تريد حذف هذا المصروف؟"
          onConfirm={() => deleteExpense(deleteId)}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  )
}

function AddExpenseModal({ onClose }) {
  const [amount, setAmount]   = useState('')
  const [category, setCat]    = useState('other')
  const [note, setNote]       = useState('')
  const [date, setDate]       = useState(today())

  async function save() {
    const n = parseFloat(amount)
    if (!n || n <= 0) return
    await add('expenses', { amount: n, category, note, date })
    onClose()
  }

  return (
    <Modal title="إضافة مصروف" onClose={onClose} size="sm">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted uppercase tracking-wide">التاريخ</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className={INPUT} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted uppercase tracking-wide">الفئة</label>
          <select value={category} onChange={e => setCat(e.target.value)}
            className={INPUT + ' bg-surface'}>
            {CATEGORIES.map(c => <option key={c} value={c}>{expCategoryLabel(c)}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted uppercase tracking-wide">المبلغ</label>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
            className={INPUT} placeholder="0.00" min="0" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted uppercase tracking-wide">ملاحظة</label>
          <input value={note} onChange={e => setNote(e.target.value)} className={INPUT} placeholder="اختياري" />
        </div>
        <div className="flex gap-2 pt-1">
          <button onClick={save} disabled={!amount || parseFloat(amount) <= 0}
            className="flex-1 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-semibold text-sm transition-colors">
            حفظ
          </button>
          <button onClick={onClose}
            className="flex-1 h-10 rounded-xl bg-border text-white font-semibold text-sm transition-colors">
            إلغاء
          </button>
        </div>
      </div>
    </Modal>
  )
}
