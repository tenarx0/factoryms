import { useState, useEffect, useCallback } from 'react'
import {
  Plus, Search, Eye, EyeOff, TrendingUp, Wallet,
  BadgeDollarSign, Users, Download, ChevronLeft
} from 'lucide-react'
import { getAll } from '../db/index.js'
import { useApp } from '../context/AppContext.jsx'
import StatCard from '../components/StatCard.jsx'
import Modal from '../components/Modal.jsx'
import { fmtAmount, fmtDate, balanceClass, today } from '../utils/format.js'
import { exportCustomersExcel } from '../utils/export.js'

const CURRENCY = () => localStorage.getItem('fms_currency') || 'EGP'

export default function Dashboard() {
  const { navigate, hideAmounts, setHide, refreshKey } = useApp()

  const [customers, setCustomers]     = useState([])
  const [transactions, setTxs]        = useState([])
  const [search, setSearch]           = useState('')
  const [addOpen, setAddOpen]         = useState(false)

  const load = useCallback(async () => {
    const [c, t] = await Promise.all([getAll('customers'), getAll('transactions')])
    setCustomers(c.sort((a, b) => b.createdAt - a.createdAt))
    setTxs(t)
  }, [])

  useEffect(() => { load() }, [load, refreshKey])

  const cur = CURRENCY()

  function customerBalance(cid) {
    const txs = transactions.filter(t => t.customerId === cid)
    const invoiced = txs.filter(t => t.type === 'invoice').reduce((s, t) => s + t.amount, 0)
    const paid     = txs.filter(t => t.type === 'payment').reduce((s, t) => s + t.amount, 0)
    return invoiced - paid
  }

  const totalSales   = transactions.filter(t => t.type === 'invoice').reduce((s, t) => s + t.amount, 0)
  const totalPaid    = transactions.filter(t => t.type === 'payment').reduce((s, t) => s + t.amount, 0)
  const netBalance   = totalSales - totalPaid

  const filtered = customers.filter(c =>
    c.name.includes(search) || (c.phone || '').includes(search)
  )

  return (
    <div className="p-5 flex flex-col gap-5 min-h-full">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">لوحة التحكم</h1>
          <p className="text-muted text-xs mt-0.5">{fmtDate(Date.now())}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportCustomersExcel(customers, transactions)}
            className="flex items-center gap-2 px-3 h-9 rounded-xl bg-card border border-border text-muted hover:text-white hover:border-indigo-500 transition-colors text-sm"
          >
            <Download size={15} />
            <span className="hidden sm:inline">تصدير Excel</span>
          </button>
          <button
            onClick={() => setHide(h => !h)}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-card border border-border text-muted hover:text-white transition-colors"
          >
            {hideAmounts ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-2 px-4 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
          >
            <Plus size={15} />
            عميل جديد
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="إجمالي المبيعات"
          value={`${fmtAmount(totalSales)} ${cur}`}
          accent="indigo"
          icon={TrendingUp}
          hidden={hideAmounts}
        />
        <StatCard
          label="إجمالي المحصّل"
          value={`${fmtAmount(totalPaid)} ${cur}`}
          accent="emerald"
          icon={Wallet}
          hidden={hideAmounts}
        />
        <StatCard
          label="الرصيد الصافي"
          value={`${fmtAmount(netBalance)} ${cur}`}
          accent={netBalance > 0 ? 'red' : 'emerald'}
          icon={BadgeDollarSign}
          hidden={hideAmounts}
        />
        <StatCard
          label="عدد العملاء"
          value={customers.length.toString()}
          accent="amber"
          icon={Users}
        />
      </div>

      {/* Customer list */}
      <div className="bg-card border border-border rounded-2xl flex flex-col flex-1">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="ابحث عن عميل..."
              className="w-full h-9 pr-9 pl-3 bg-surface border border-border rounded-xl text-sm text-white placeholder:text-muted outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
          <span className="text-muted text-xs">{filtered.length} عميل</span>
        </div>

        {filtered.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 rounded-2xl bg-border flex items-center justify-center mb-3">
              <Users size={22} className="text-muted" />
            </div>
            <p className="text-white text-sm font-semibold">لا يوجد عملاء</p>
            <p className="text-muted text-xs mt-1">أضف عميلاً جديداً للبدء</p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-border">
            {filtered.map(c => {
              const bal = customerBalance(c.id)
              return (
                <button
                  key={c.id}
                  onClick={() => navigate('customer-detail', { customerId: c.id })}
                  className="flex items-center justify-between px-4 py-3.5 hover:bg-surface/60 transition-colors group text-right"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-600/15 border border-indigo-600/20 flex items-center justify-center flex-none">
                      <span className="text-indigo-400 font-bold text-sm">{c.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors">{c.name}</p>
                      {c.phone && <p className="text-xs text-muted mt-0.5">{c.phone}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-left">
                      {hideAmounts ? (
                        <p className="text-xs font-mono text-muted">••••••</p>
                      ) : (
                        <p className={`text-sm font-bold font-mono ${balanceClass(bal)}`}>
                          {fmtAmount(Math.abs(bal))} <span className="text-xs font-normal">{cur}</span>
                        </p>
                      )}
                      <p className="text-[10px] text-muted text-left">
                        {bal > 0 ? 'مديون' : bal < 0 ? 'له رصيد' : 'مسدد'}
                      </p>
                    </div>
                    <ChevronLeft size={14} className="text-muted group-hover:text-white transition-colors" />
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {addOpen && <AddCustomerModal onClose={() => { setAddOpen(false); load() }} />}
    </div>
  )
}

function AddCustomerModal({ onClose }) {
  const { refresh } = useApp()
  const [name, setName]   = useState('')
  const [phone, setPhone] = useState('')
  const [note, setNote]   = useState('')

  async function handleSave() {
    if (!name.trim()) return
    const { add } = await import('../db/index.js')
    await add('customers', { name: name.trim(), phone: phone.trim(), note: note.trim() })
    refresh()
    onClose()
  }

  return (
    <Modal title="إضافة عميل جديد" onClose={onClose}>
      <div className="flex flex-col gap-3">
        <Field label="اسم العميل *">
          <input autoFocus value={name} onChange={e => setName(e.target.value)}
            className={INPUT} placeholder="أدخل الاسم" />
        </Field>
        <Field label="رقم الهاتف">
          <input value={phone} onChange={e => setPhone(e.target.value)}
            className={INPUT} placeholder="اختياري" />
        </Field>
        <Field label="ملاحظة">
          <input value={note} onChange={e => setNote(e.target.value)}
            className={INPUT} placeholder="اختياري" />
        </Field>
        <div className="flex gap-2 pt-2">
          <button onClick={handleSave} disabled={!name.trim()}
            className="flex-1 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-semibold text-sm transition-colors">
            إضافة
          </button>
          <button onClick={onClose}
            className="flex-1 h-10 rounded-xl bg-border hover:bg-border/70 text-white font-semibold text-sm transition-colors">
            إلغاء
          </button>
        </div>
      </div>
    </Modal>
  )
}

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-muted uppercase tracking-wide">{label}</label>
      {children}
    </div>
  )
}

const INPUT = 'w-full h-10 px-3 bg-surface border border-border rounded-xl text-sm text-white placeholder:text-muted outline-none focus:border-indigo-500 transition-colors'
