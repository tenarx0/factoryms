import { useState, useEffect, useCallback } from 'react'
import { Plus, HardHat, ChevronLeft, Download } from 'lucide-react'
import { getAll, add } from '../db/index.js'
import { useApp } from '../context/AppContext.jsx'
import Modal from '../components/Modal.jsx'
import StatCard from '../components/StatCard.jsx'
import { fmtAmount, balanceClass } from '../utils/format.js'
import { exportWorkersExcel } from '../utils/export.js'

const CURRENCY = () => localStorage.getItem('fms_currency') || 'EGP'
const INPUT = 'w-full h-10 px-3 bg-surface border border-border rounded-xl text-sm text-white placeholder:text-muted outline-none focus:border-indigo-500 transition-colors'

export default function Workers() {
  const { navigate, refreshKey, refresh } = useApp()
  const [workers, setWorkers]   = useState([])
  const [workerTxs, setWtxs]   = useState([])
  const [addOpen, setAddOpen]   = useState(false)
  const [search, setSearch]     = useState('')

  const load = useCallback(async () => {
    const [w, wt] = await Promise.all([getAll('workers'), getAll('workerTransactions')])
    setWorkers(w.sort((a, b) => a.name?.localeCompare(b.name, 'ar')))
    setWtxs(wt)
  }, [])

  useEffect(() => { load() }, [load, refreshKey])

  const cur = CURRENCY()

  function workerBalance(wid) {
    const txs    = workerTxs.filter(t => t.workerId === wid)
    const earned = txs.filter(t => ['salary','bonus'].includes(t.type)).reduce((s, t) => s + t.amount, 0)
    const taken  = txs.filter(t => ['advance','deduction'].includes(t.type)).reduce((s, t) => s + t.amount, 0)
    return earned - taken
  }

  const totalSalaries = workers.reduce((s, w) => s + (w.baseSalary || 0), 0)
  const totalBalance  = workers.reduce((s, w) => s + workerBalance(w.id), 0)

  const filtered = workers.filter(w =>
    w.name?.includes(search) || (w.position || '').includes(search)
  )

  return (
    <div className="p-5 flex flex-col gap-5 min-h-full">

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">العمال</h1>
          <p className="text-muted text-xs mt-0.5">{workers.length} عامل</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportWorkersExcel(workers, workerTxs)}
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
            إضافة عامل
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <StatCard label="إجمالي الرواتب الأساسية" value={`${fmtAmount(totalSalaries)} ${cur}`} accent="indigo"  icon={HardHat} />
        <StatCard label="إجمالي الأرصدة"           value={`${fmtAmount(Math.abs(totalBalance))} ${cur}`} accent={totalBalance >= 0 ? 'emerald' : 'red'} icon={HardHat} />
        <StatCard label="عدد العمال"               value={workers.length.toString()} accent="amber" icon={HardHat} />
      </div>

      <div className="bg-card border border-border rounded-2xl flex flex-col flex-1">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="ابحث عن عامل..."
            className="flex-1 h-9 px-3 bg-surface border border-border rounded-xl text-sm text-white placeholder:text-muted outline-none focus:border-indigo-500 max-w-xs"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <HardHat size={28} className="text-muted mb-3" />
            <p className="text-sm font-semibold text-white">لا يوجد عمال</p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-border">
            {filtered.map(w => {
              const bal = workerBalance(w.id)
              return (
                <button
                  key={w.id}
                  onClick={() => navigate('worker-detail', { workerId: w.id })}
                  className="flex items-center justify-between px-4 py-3.5 hover:bg-surface/60 transition-colors group text-right"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-600/15 border border-emerald-600/20 flex items-center justify-center flex-none">
                      <span className="text-emerald-400 font-bold text-sm">{w.name?.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white group-hover:text-emerald-300 transition-colors">{w.name}</p>
                      <p className="text-xs text-muted">{w.position || '—'} {w.baseSalary ? `· ${fmtAmount(w.baseSalary)} ${cur}` : ''}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-left">
                      <p className={`text-sm font-bold font-mono ${balanceClass(bal)}`}>
                        {fmtAmount(Math.abs(bal))} <span className="text-xs font-normal text-muted">{cur}</span>
                      </p>
                      <p className="text-[10px] text-muted text-left">
                        {bal > 0 ? 'مستحق' : bal < 0 ? 'سلف' : 'مصفّى'}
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

      {addOpen && <AddWorkerModal onClose={() => { setAddOpen(false); load(); refresh() }} />}
    </div>
  )
}

function AddWorkerModal({ onClose }) {
  const [name, setName]         = useState('')
  const [position, setPosition] = useState('')
  const [phone, setPhone]       = useState('')
  const [baseSalary, setBase]   = useState('')

  async function save() {
    if (!name.trim()) return
    await add('workers', {
      name: name.trim(),
      position: position.trim(),
      phone: phone.trim(),
      baseSalary: baseSalary ? parseFloat(baseSalary) : 0,
    })
    onClose()
  }

  return (
    <Modal title="إضافة عامل جديد" onClose={onClose} size="sm">
      <div className="flex flex-col gap-3">
        {[
          { label: 'الاسم *', val: name, set: setName, placeholder: 'الاسم الكامل' },
          { label: 'الوظيفة', val: position, set: setPosition, placeholder: 'مثال: خياط، مشرف...' },
          { label: 'رقم الهاتف', val: phone, set: setPhone, placeholder: 'اختياري' },
          { label: 'الراتب الأساسي', val: baseSalary, set: setBase, placeholder: '0.00', type: 'number' },
        ].map(({ label, val, set, placeholder, type }) => (
          <div key={label} className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted uppercase tracking-wide">{label}</label>
            <input type={type || 'text'} value={val} onChange={e => set(e.target.value)}
              className={INPUT} placeholder={placeholder} />
          </div>
        ))}
        <div className="flex gap-2 pt-1">
          <button onClick={save} disabled={!name.trim()}
            className="flex-1 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-semibold text-sm transition-colors">
            إضافة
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
