import { useState, useEffect, useCallback } from 'react'
import { Plus, AlertTriangle, Package, Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react'
import { getAll, add, remove, update } from '../db/index.js'
import { useApp } from '../context/AppContext.jsx'
import Modal from '../components/Modal.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { fmtDate, today } from '../utils/format.js'

const INPUT = 'w-full h-10 px-3 bg-surface border border-border rounded-xl text-sm text-white placeholder:text-muted outline-none focus:border-indigo-500 transition-colors'

export default function Inventory() {
  const { refreshKey, refresh } = useApp()
  const [materials, setMaterials]   = useState([])
  const [movements, setMovements]   = useState([])
  const [addOpen, setAddOpen]       = useState(false)
  const [movOpen, setMovOpen]       = useState(null)
  const [deleteId, setDeleteId]     = useState(null)

  const load = useCallback(async () => {
    const [m, mv] = await Promise.all([getAll('materials'), getAll('materialMovements')])
    setMaterials(m.sort((a, b) => a.name?.localeCompare(b.name, 'ar')))
    setMovements(mv)
  }, [])

  useEffect(() => { load() }, [load, refreshKey])

  function matMovements(matId) {
    return movements
      .filter(mv => mv.materialId === matId)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  }

  function currentStock(mat) {
    const mvs = matMovements(mat.id)
    return mvs.reduce((s, mv) => s + (mv.direction === 'in' ? mv.quantity : -mv.quantity), 0)
  }

  async function deleteMaterial(id) {
    const mvs = movements.filter(mv => mv.materialId === id)
    for (const mv of mvs) await remove('materialMovements', mv.id)
    await remove('materials', id)
    refresh()
    load()
    setDeleteId(null)
  }

  const lowStock = materials.filter(m => {
    const stock = currentStock(m)
    return m.minStock != null && stock <= m.minStock
  })

  return (
    <div className="p-5 flex flex-col gap-5 min-h-full">

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">المخزون</h1>
          <p className="text-muted text-xs mt-0.5">{materials.length} مادة</p>
        </div>
        <button
          onClick={() => setAddOpen(true)}
          className="flex items-center gap-2 px-4 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
        >
          <Plus size={15} />
          إضافة مادة
        </button>
      </div>

      {/* Low stock alerts */}
      {lowStock.length > 0 && (
        <div className="bg-amber-900/20 border border-amber-600/30 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-amber-400" />
            <p className="text-amber-400 text-sm font-bold">تحذير: مخزون منخفض</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStock.map(m => (
              <span key={m.id} className="text-xs px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300">
                {m.name} — {currentStock(m).toFixed(1)} {m.unit}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Materials grid */}
      {materials.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Package size={32} className="text-muted mb-3" />
          <p className="text-sm font-semibold text-white">لا توجد مواد</p>
          <p className="text-xs text-muted mt-1">أضف مادة لبدء تتبع المخزون</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {materials.map(m => {
            const stock   = currentStock(m)
            const isLow   = m.minStock != null && stock <= m.minStock
            const mvs     = matMovements(m.id)

            return (
              <div key={m.id} className={`bg-card border rounded-2xl p-4 flex flex-col gap-3 ${isLow ? 'border-amber-600/40' : 'border-border'}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-white">{m.name}</p>
                    {m.description && <p className="text-xs text-muted mt-0.5">{m.description}</p>}
                  </div>
                  <button
                    onClick={() => setDeleteId(m.id)}
                    className="p-1.5 rounded-xl text-muted hover:text-red-400 hover:bg-red-900/20 transition-all"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                <div className="bg-surface rounded-xl p-3 text-center">
                  <p className={`text-2xl font-bold ${isLow ? 'text-amber-400' : 'text-white'}`}>
                    {stock.toFixed(1)}
                  </p>
                  <p className="text-xs text-muted mt-0.5">{m.unit || 'وحدة'}</p>
                  {m.minStock != null && (
                    <p className="text-[10px] text-muted mt-1">الحد الأدنى: {m.minStock} {m.unit}</p>
                  )}
                  {isLow && (
                    <div className="flex items-center justify-center gap-1 mt-1">
                      <AlertTriangle size={11} className="text-amber-400" />
                      <span className="text-[10px] text-amber-400 font-semibold">مخزون منخفض</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setMovOpen({ mat: m, direction: 'in' })}
                    className="flex-1 flex items-center justify-center gap-1.5 h-8 rounded-xl bg-emerald-600/15 border border-emerald-600/25 text-emerald-400 text-xs font-semibold hover:bg-emerald-600/25 transition-colors"
                  >
                    <ArrowUpCircle size={14} /> إضافة
                  </button>
                  <button
                    onClick={() => setMovOpen({ mat: m, direction: 'out' })}
                    className="flex-1 flex items-center justify-center gap-1.5 h-8 rounded-xl bg-red-600/15 border border-red-600/25 text-red-400 text-xs font-semibold hover:bg-red-600/25 transition-colors"
                  >
                    <ArrowDownCircle size={14} /> صرف
                  </button>
                </div>

                {/* Last 3 movements */}
                {mvs.slice(0, 3).length > 0 && (
                  <div className="flex flex-col gap-1">
                    {mvs.slice(0, 3).map(mv => (
                      <div key={mv.id} className="flex justify-between items-center text-[11px]">
                        <span className="text-muted">{fmtDate(mv.date)}</span>
                        <span className={`font-mono font-semibold ${mv.direction === 'in' ? 'text-emerald-400' : 'text-red-400'}`}>
                          {mv.direction === 'in' ? '+' : '-'}{mv.quantity} {m.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {addOpen && <AddMaterialModal onClose={() => { setAddOpen(false); load(); refresh() }} />}
      {movOpen  && (
        <MovementModal
          mat={movOpen.mat}
          direction={movOpen.direction}
          onClose={() => { setMovOpen(null); load(); refresh() }}
        />
      )}
      {deleteId && (
        <ConfirmDialog
          message="حذف المادة وجميع حركاتها؟"
          onConfirm={() => deleteMaterial(deleteId)}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  )
}

function AddMaterialModal({ onClose }) {
  const [name, setName]       = useState('')
  const [unit, setUnit]       = useState('كيلو')
  const [minStock, setMin]    = useState('')
  const [description, setDesc]= useState('')

  async function save() {
    if (!name.trim()) return
    await add('materials', {
      name: name.trim(),
      unit: unit.trim() || 'وحدة',
      minStock: minStock ? parseFloat(minStock) : null,
      description: description.trim(),
    })
    onClose()
  }

  return (
    <Modal title="إضافة مادة جديدة" onClose={onClose} size="sm">
      <div className="flex flex-col gap-3">
        {[
          { label: 'اسم المادة *', val: name, set: setName, placeholder: 'مثال: قطن خام' },
          { label: 'وحدة القياس', val: unit, set: setUnit, placeholder: 'كيلو / متر / قطعة' },
          { label: 'الحد الأدنى للتنبيه', val: minStock, set: setMin, placeholder: 'اختياري', type: 'number' },
          { label: 'وصف', val: description, set: setDesc, placeholder: 'اختياري' },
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

function MovementModal({ mat, direction, onClose }) {
  const isIn = direction === 'in'
  const [qty, setQty] = useState('')
  const [note, setNote] = useState('')
  const [date, setDate] = useState(today())

  async function save() {
    const q = parseFloat(qty)
    if (!q || q <= 0) return
    await add('materialMovements', {
      materialId: mat.id,
      direction,
      quantity: q,
      note,
      date,
    })
    onClose()
  }

  return (
    <Modal title={isIn ? `إضافة إلى ${mat.name}` : `صرف من ${mat.name}`} onClose={onClose} size="sm">
      <div className="flex flex-col gap-3">
        {[
          { label: 'التاريخ', val: date, set: setDate, type: 'date' },
          { label: `الكمية (${mat.unit})`, val: qty, set: setQty, type: 'number', placeholder: '0' },
          { label: 'ملاحظة', val: note, set: setNote, placeholder: 'اختياري' },
        ].map(({ label, val, set, type, placeholder }) => (
          <div key={label} className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted uppercase tracking-wide">{label}</label>
            <input type={type || 'text'} value={val} onChange={e => set(e.target.value)}
              className={INPUT} placeholder={placeholder} />
          </div>
        ))}
        <div className="flex gap-2 pt-1">
          <button onClick={save} disabled={!qty || parseFloat(qty) <= 0}
            className={`flex-1 h-10 rounded-xl disabled:opacity-40 text-white font-semibold text-sm transition-colors ${isIn ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'}`}>
            تأكيد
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
