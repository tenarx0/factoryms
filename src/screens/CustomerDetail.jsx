import { useState, useEffect, useCallback } from 'react'
import {
  ArrowRight, Plus, FileText, Trash2,
  TrendingUp, Wallet, BadgeDollarSign, Edit2, Check, X
} from 'lucide-react'
import { getAll, get, add, remove, update } from '../db/index.js'
import { useApp } from '../context/AppContext.jsx'
import StatCard from '../components/StatCard.jsx'
import LedgerView from '../components/LedgerView.jsx'
import Modal from '../components/Modal.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Calculator from '../components/Calculator.jsx'
import { fmtAmount, today } from '../utils/format.js'
import { printCustomerStatement } from '../utils/export.js'

const CURRENCY = () => localStorage.getItem('fms_currency') || 'EGP'
const INPUT = 'w-full h-10 px-3 bg-surface border border-border rounded-xl text-sm text-white placeholder:text-muted outline-none focus:border-indigo-500 transition-colors'

export default function CustomerDetail({ customerId }) {
  const { navigate, hideAmounts, refresh } = useApp()

  const [customer, setCustomer]         = useState(null)
  const [transactions, setTransactions] = useState([])
  const [txModal, setTxModal]           = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [editMode, setEditMode]         = useState(false)
  const [editName, setEditName]         = useState('')
  const [editPhone, setEditPhone]       = useState('')

  const load = useCallback(async () => {
    const [c, t] = await Promise.all([
      get('customers', customerId),
      getAll('transactions'),
    ])
    setCustomer(c)
    setEditName(c?.name || '')
    setEditPhone(c?.phone || '')
    setTransactions(t.filter(tx => tx.customerId === customerId))
  }, [customerId])

  useEffect(() => { load() }, [load])

  const cur = CURRENCY()

  const totalInvoiced = transactions.filter(t => t.type === 'invoice').reduce((s, t) => s + t.amount, 0)
  const totalPaid     = transactions.filter(t => t.type === 'payment').reduce((s, t) => s + t.amount, 0)
  const netBalance    = totalInvoiced - totalPaid

  async function addTransaction(type, amount, note, date) {
    await add('transactions', {
      customerId,
      type,
      amount,
      note: note || '',
      date: date || today(),
    })
    refresh()
    load()
  }

  async function deleteTransaction(id) {
    await remove('transactions', id)
    refresh()
    load()
  }

  async function deleteCustomer() {
    const allTxs = await getAll('transactions')
    for (const t of allTxs.filter(t => t.customerId === customerId)) {
      await remove('transactions', t.id)
    }
    await remove('customers', customerId)
    refresh()
    navigate('dashboard')
  }

  async function saveEdit() {
    if (!editName.trim()) return
    await update('customers', { ...customer, name: editName.trim(), phone: editPhone.trim() })
    refresh()
    setEditMode(false)
    load()
  }

  if (!customer) return (
    <div className="flex items-center justify-center h-64">
      <p className="text-muted text-sm">جارٍ التحميل...</p>
    </div>
  )

  return (
    <div className="p-5 flex flex-col gap-5 min-h-full">

      {/* Back + title */}
      <div className="flex items-center gap-3 flex-wrap">
        <button
          onClick={() => navigate('dashboard')}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-card border border-border text-muted hover:text-white transition-colors"
        >
          <ArrowRight size={16} />
        </button>

        {editMode ? (
          <div className="flex items-center gap-2 flex-1">
            <input value={editName} onChange={e => setEditName(e.target.value)}
              className="h-9 px-3 bg-surface border border-indigo-500 rounded-xl text-sm text-white outline-none w-40" />
            <input value={editPhone} onChange={e => setEditPhone(e.target.value)}
              className="h-9 px-3 bg-surface border border-border rounded-xl text-sm text-white outline-none w-32" placeholder="الهاتف" />
            <button onClick={saveEdit} className="w-8 h-8 flex items-center justify-center rounded-xl bg-emerald-600 text-white hover:bg-emerald-700">
              <Check size={14} />
            </button>
            <button onClick={() => setEditMode(false)} className="w-8 h-8 flex items-center justify-center rounded-xl bg-border text-muted hover:text-white">
              <X size={14} />
            </button>
          </div>
        ) : (
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white">{customer.name}</h1>
              <button onClick={() => setEditMode(true)} className="p-1 text-muted hover:text-white">
                <Edit2 size={13} />
              </button>
            </div>
            {customer.phone && <p className="text-muted text-xs">{customer.phone}</p>}
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            onClick={() => printCustomerStatement(customer, transactions)}
            className="flex items-center gap-2 px-3 h-9 rounded-xl bg-card border border-border text-muted hover:text-white hover:border-indigo-500 text-sm transition-colors"
          >
            <FileText size={15} />
            <span className="hidden sm:inline">كشف حساب</span>
          </button>
          <button
            onClick={() => setTxModal('invoice')}
            className="flex items-center gap-2 px-3 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 hover:bg-blue-600/30 text-sm transition-colors"
          >
            <Plus size={15} />
            <span className="hidden sm:inline">فاتورة</span>
          </button>
          <button
            onClick={() => setTxModal('payment')}
            className="flex items-center gap-2 px-3 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-600/30 text-sm transition-colors"
          >
            <Plus size={15} />
            <span className="hidden sm:inline">دفعة</span>
          </button>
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
        <StatCard label="إجمالي الفواتير"   value={`${fmtAmount(totalInvoiced)} ${cur}`} accent="indigo"  icon={TrendingUp}      hidden={hideAmounts} />
        <StatCard label="إجمالي المدفوعات"  value={`${fmtAmount(totalPaid)} ${cur}`}     accent="emerald" icon={Wallet}           hidden={hideAmounts} />
        <StatCard label="الرصيد الصافي"      value={`${fmtAmount(Math.abs(netBalance))} ${cur}`} accent={netBalance > 0 ? 'red' : 'emerald'} icon={BadgeDollarSign} hidden={hideAmounts} />
      </div>

      {/* Ledger */}
      <div className="bg-card border border-border rounded-2xl p-4 flex-1">
        <h2 className="text-sm font-bold text-white mb-4">سجل المعاملات</h2>
        <LedgerView
          transactions={transactions}
          currency={cur}
          creditTypes={['payment']}
          debitTypes={['invoice']}
          onDelete={deleteTransaction}
        />
      </div>

      {/* Modals */}
      {txModal && (
        <TransactionModal
          type={txModal}
          onConfirm={(amount, note, date) => { addTransaction(txModal, amount, note, date); setTxModal(null) }}
          onClose={() => setTxModal(null)}
        />
      )}
      {deleteConfirm && (
        <ConfirmDialog
          message={`هل أنت متأكد من حذف العميل "${customer.name}" وجميع معاملاته؟ لا يمكن التراجع.`}
          onConfirm={deleteCustomer}
          onCancel={() => setDeleteConfirm(false)}
        />
      )}
    </div>
  )
}

function TransactionModal({ type, onConfirm, onClose }) {
  const isInvoice = type === 'invoice'
  const [note, setNote]   = useState('')
  const [date, setDate]   = useState(today())

  return (
    <Modal
      title={isInvoice ? 'تسجيل فاتورة' : 'تسجيل دفعة'}
      onClose={onClose}
      size="sm"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted uppercase tracking-wide">التاريخ</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            className={INPUT} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted uppercase tracking-wide">ملاحظة</label>
          <input value={note} onChange={e => setNote(e.target.value)}
            className={INPUT} placeholder="اختياري" />
        </div>
        <Calculator
          onConfirm={(amount) => onConfirm(amount, note, date)}
          confirmLabel={isInvoice ? 'حفظ الفاتورة' : 'تسجيل الدفعة'}
        />
      </div>
    </Modal>
  )
}
