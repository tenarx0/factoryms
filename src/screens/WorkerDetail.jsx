import { useState, useEffect, useCallback } from 'react'
import {
  ArrowRight, Plus, Trash2, Edit2, Check, X,
  TrendingUp, Wallet, BadgeDollarSign
} from 'lucide-react'
import { getAll, get, add, remove, update } from '../db/index.js'
import { useApp } from '../context/AppContext.jsx'
import StatCard from '../components/StatCard.jsx'
import LedgerView from '../components/LedgerView.jsx'
import Modal from '../components/Modal.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Calculator from '../components/Calculator.jsx'
import { fmtAmount, today } from '../utils/format.js'

const CURRENCY   = () => localStorage.getItem('fms_currency') || 'EGP'
const TX_TYPES   = ['salary','bonus','advance','deduction']
const TYPE_LABEL = { salary:'مرتب', bonus:'مكافأة', advance:'سلفة', deduction:'خصم' }
const INPUT = 'w-full h-10 px-3 bg-surface border border-border rounded-xl text-sm text-white placeholder:text-muted outline-none focus:border-indigo-500 transition-colors'

export default function WorkerDetail({ workerId }) {
  const { navigate, refresh } = useApp()
  const [worker, setWorker]           = useState(null)
  const [transactions, setTransactions] = useState([])
  const [txModal, setTxModal]         = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [editMode, setEditMode]       = useState(false)
  const [editName, setEditName]       = useState('')
  const [editPos, setEditPos]         = useState('')
  const [editPhone, setEditPhone]     = useState('')
  const [editBase, setEditBase]       = useState('')

  const load = useCallback(async () => {
    const [w, txs] = await Promise.all([
      get('workers', workerId),
      getAll('workerTransactions'),
    ])
    setWorker(w)
    setEditName(w?.name || '')
    setEditPos(w?.position || '')
    setEditPhone(w?.phone || '')
    setEditBase(String(w?.baseSalary || ''))
    setTransactions(txs.filter(t => t.workerId === workerId))
  }, [workerId])

  useEffect(() => { load() }, [load])

  const cur     = CURRENCY()
  const earned  = transactions.filter(t => ['salary','bonus'].includes(t.type)).reduce((s, t) => s + t.amount, 0)
  const taken   = transactions.filter(t => ['advance','deduction'].includes(t.type)).reduce((s, t) => s + t.amount, 0)
  const balance = earned - taken

  async function addTransaction(type, amount, note, date) {
    await add('workerTransactions', { workerId, type, amount, note: note || '', date: date || today() })
    refresh()
    load()
  }

  async function deleteTransaction(id) {
    await remove('workerTransactions', id)
    refresh()
    load()
  }

  async function deleteWorker() {
    const allTxs = await getAll('workerTransactions')
    for (const t of allTxs.filter(t => t.workerId === workerId)) {
      await remove('workerTransactions', t.id)
    }
    await remove('workers', workerId)
    refresh()
    navigate('workers')
  }

  async function saveEdit() {
    if (!editName.trim()) return
    await update('workers', {
      ...worker,
      name: editName.trim(),
      position: editPos.trim(),
      phone: editPhone.trim(),
      baseSalary: parseFloat(editBase) || 0,
    })
    refresh()
    setEditMode(false)
    load()
  }

  if (!worker) return <div className="flex items-center justify-center h-64"><p className="text-muted text-sm">جارٍ التحميل...</p></div>

  return (
    <div className="p-5 flex flex-col gap-5 min-h-full">

      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <button
          onClick={() => navigate('workers')}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-card border border-border text-muted hover:text-white transition-colors"
        >
          <ArrowRight size={16} />
        </button>

        {editMode ? (
          <div className="flex items-center gap-2 flex-wrap flex-1">
            <input value={editName} onChange={e => setEditName(e.target.value)}
              className="h-9 px-3 bg-surface border border-indigo-500 rounded-xl text-sm text-white outline-none w-36" placeholder="الاسم" />
            <input value={editPos} onChange={e => setEditPos(e.target.value)}
              className="h-9 px-3 bg-surface border border-border rounded-xl text-sm text-white outline-none w-28" placeholder="الوظيفة" />
            <input value={editPhone} onChange={e => setEditPhone(e.target.value)}
              className="h-9 px-3 bg-surface border border-border rounded-xl text-sm text-white outline-none w-28" placeholder="الهاتف" />
            <input type="number" value={editBase} onChange={e => setEditBase(e.target.value)}
              className="h-9 px-3 bg-surface border border-border rounded-xl text-sm text-white outline-none w-28" placeholder="الراتب" />
            <button onClick={saveEdit} className="w-8 h-8 flex items-center justify-center rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"><Check size={14} /></button>
            <button onClick={() => setEditMode(false)} className="w-8 h-8 flex items-center justify-center rounded-xl bg-border text-muted hover:text-white"><X size={14} /></button>
          </div>
        ) : (
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white">{worker.name}</h1>
              <button onClick={() => setEditMode(true)} className="p-1 text-muted hover:text-white"><Edit2 size={13} /></button>
            </div>
            <p className="text-muted text-xs">{worker.position || ''} {worker.phone ? `· ${worker.phone}` : ''} {worker.baseSalary ? `· راتب: ${fmtAmount(worker.baseSalary)} ${cur}` : ''}</p>
          </div>
        )}

        <div className="flex items-center gap-2">
          {TX_TYPES.map(type => (
            <button
              key={type}
              onClick={() => setTxModal(type)}
              className={`px-3 h-9 rounded-xl text-xs font-semibold border transition-colors ${
                type === 'salary'    ? 'bg-blue-600/15 border-blue-500/30 text-blue-400 hover:bg-blue-600/25' :
                type === 'bonus'     ? 'bg-emerald-600/15 border-emerald-500/30 text-emerald-400 hover:bg-emerald-600/25' :
                type === 'advance'   ? 'bg-amber-600/15 border-amber-500/30 text-amber-400 hover:bg-amber-600/25' :
                'bg-red-600/15 border-red-500/30 text-red-400 hover:bg-red-600/25'
              }`}
            >
              <span className="hidden sm:inline">{TYPE_LABEL[type]}</span>
              <span className="sm:hidden"><Plus size={14} /></span>
            </button>
          ))}
          <button
            onClick={() => setDeleteConfirm(true)}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-card border border-border text-muted hover:text-red-400 hover:border-red-800 transition-colors"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="إجمالي المستحق"  value={`${fmtAmount(earned)} ${cur}`}          accent="indigo"  icon={TrendingUp} />
        <StatCard label="إجمالي المسحوب"  value={`${fmtAmount(taken)} ${cur}`}            accent="amber"   icon={Wallet} />
        <StatCard label="الرصيد الصافي"   value={`${fmtAmount(Math.abs(balance))} ${cur}`} accent={balance >= 0 ? 'emerald' : 'red'} icon={BadgeDollarSign} />
      </div>

      {/* Ledger */}
      <div className="bg-card border border-border rounded-2xl p-4 flex-1">
        <h2 className="text-sm font-bold text-white mb-4">سجل المعاملات</h2>
        <LedgerView
          transactions={transactions}
          currency={cur}
          creditTypes={['advance','deduction']}
          debitTypes={['salary','bonus']}
          onDelete={deleteTransaction}
        />
      </div>

      {txModal && (
        <WorkerTxModal
          type={txModal}
          label={TYPE_LABEL[txModal]}
          onConfirm={(amount, note, date) => { addTransaction(txModal, amount, note, date); setTxModal(null) }}
          onClose={() => setTxModal(null)}
        />
      )}
      {deleteConfirm && (
        <ConfirmDialog
          message={`حذف العامل "${worker.name}" وجميع سجلاته؟`}
          onConfirm={deleteWorker}
          onCancel={() => setDeleteConfirm(false)}
        />
      )}
    </div>
  )
}

function WorkerTxModal({ type, label, onConfirm, onClose }) {
  const [note, setNote] = useState('')
  const [date, setDate] = useState(today())

  return (
    <Modal title={`تسجيل ${label}`} onClose={onClose} size="sm">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted uppercase tracking-wide">التاريخ</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className={INPUT} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted uppercase tracking-wide">ملاحظة</label>
          <input value={note} onChange={e => setNote(e.target.value)} className={INPUT} placeholder="اختياري" />
        </div>
        <Calculator
          onConfirm={amount => onConfirm(amount, note, date)}
          confirmLabel={`حفظ ${label}`}
        />
      </div>
    </Modal>
  )
}
