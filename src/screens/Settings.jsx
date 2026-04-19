import { useState } from 'react'
import { Save, Trash2, Shield, Building2, DollarSign, Database } from 'lucide-react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { clearStore } from '../db/index.js'
import { useApp } from '../context/AppContext.jsx'

const INPUT = 'w-full h-10 px-3 bg-surface border border-border rounded-xl text-sm text-white placeholder:text-muted outline-none focus:border-indigo-500 transition-colors'
const CURRENCIES = ['EGP','SAR','AED','USD','EUR']

function Section({ icon: Icon, title, children }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <div className="w-8 h-8 rounded-xl bg-indigo-600/15 flex items-center justify-center">
          <Icon size={16} className="text-indigo-400" />
        </div>
        <h2 className="text-sm font-bold text-white">{title}</h2>
      </div>
      {children}
    </div>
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

export default function SettingsScreen() {
  const { refresh } = useApp()

  const [businessName, setBiz]  = useState(() => localStorage.getItem('fms_businessName') || 'مصنع نسيج الذهب')
  const [ownerName, setOwner]   = useState(() => localStorage.getItem('fms_ownerName') || '')
  const [currency, setCurrency] = useState(() => localStorage.getItem('fms_currency') || 'EGP')

  const [currentPin, setCurrent]= useState('')
  const [newPin, setNew]        = useState('')
  const [confirmPin, setConfirm]= useState('')
  const [pinError, setPinError] = useState('')
  const [pinSuccess, setPinSuccess] = useState(false)

  const [clearTarget, setClearTarget] = useState(null)
  const [saved, setSaved] = useState(false)

  function saveBusiness() {
    localStorage.setItem('fms_businessName', businessName.trim() || 'مصنع نسيج الذهب')
    localStorage.setItem('fms_ownerName',    ownerName.trim())
    localStorage.setItem('fms_currency',     currency)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    refresh()
  }

  function changePin() {
    setPinError('')
    setPinSuccess(false)
    const stored = localStorage.getItem('fms_pin') || '1234'
    if (currentPin !== stored)       { setPinError('الرقم الحالي غير صحيح'); return }
    if (newPin.length < 4)           { setPinError('الرقم الجديد يجب أن يكون 4 أرقام على الأقل'); return }
    if (!/^\d+$/.test(newPin))       { setPinError('الرقم يجب أن يحتوي على أرقام فقط'); return }
    if (newPin !== confirmPin)        { setPinError('الرقمان غير متطابقان'); return }
    localStorage.setItem('fms_pin', newPin)
    setCurrent(''); setNew(''); setConfirm('')
    setPinSuccess(true)
    setTimeout(() => setPinSuccess(false), 3000)
  }

  const CLEAR_STORES = {
    customers:  'العملاء والمعاملات',
    expenses:   'المصروفات',
    inventory:  'المخزون',
    workers:    'العمال والسجلات',
    all:        'جميع البيانات',
  }

  async function executeClear(target) {
    if (target === 'all') {
      for (const s of ['customers','transactions','expenses','materials','materialMovements','workers','workerTransactions']) {
        await clearStore(s)
      }
    } else if (target === 'customers') {
      await clearStore('customers')
      await clearStore('transactions')
    } else if (target === 'workers') {
      await clearStore('workers')
      await clearStore('workerTransactions')
    } else if (target === 'inventory') {
      await clearStore('materials')
      await clearStore('materialMovements')
    } else {
      await clearStore(target)
    }
    refresh()
    setClearTarget(null)
  }

  return (
    <div className="p-5 flex flex-col gap-5 max-w-2xl">

      <div>
        <h1 className="text-xl font-bold text-white">الإعدادات</h1>
        <p className="text-muted text-xs mt-0.5">إعدادات النظام والبيانات</p>
      </div>

      {/* Business info */}
      <Section icon={Building2} title="معلومات المنشأة">
        <Field label="اسم المصنع / الشركة">
          <input value={businessName} onChange={e => setBiz(e.target.value)} className={INPUT} placeholder="مصنع نسيج الذهب" />
        </Field>
        <Field label="اسم المالك">
          <input value={ownerName} onChange={e => setOwner(e.target.value)} className={INPUT} placeholder="اختياري" />
        </Field>
        <Field label="العملة">
          <div className="flex gap-2">
            {CURRENCIES.map(c => (
              <button
                key={c}
                onClick={() => setCurrency(c)}
                className={`px-4 h-10 rounded-xl text-sm font-semibold border transition-colors ${
                  currency === c
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : 'bg-surface border-border text-muted hover:text-white hover:border-indigo-500'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </Field>
        <button
          onClick={saveBusiness}
          className={`flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition-colors self-start ${
            saved ? 'bg-emerald-600 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}
        >
          <Save size={15} />
          {saved ? 'تم الحفظ ✓' : 'حفظ التغييرات'}
        </button>
      </Section>

      {/* PIN */}
      <Section icon={Shield} title="تغيير الرقم السري">
        <Field label="الرقم الحالي">
          <input type="password" inputMode="numeric" maxLength={8} value={currentPin}
            onChange={e => setCurrent(e.target.value.replace(/\D/g,''))} className={INPUT} placeholder="••••" />
        </Field>
        <Field label="الرقم الجديد">
          <input type="password" inputMode="numeric" maxLength={8} value={newPin}
            onChange={e => setNew(e.target.value.replace(/\D/g,''))} className={INPUT} placeholder="••••" />
        </Field>
        <Field label="تأكيد الرقم الجديد">
          <input type="password" inputMode="numeric" maxLength={8} value={confirmPin}
            onChange={e => setConfirm(e.target.value.replace(/\D/g,''))} className={INPUT} placeholder="••••" />
        </Field>
        {pinError   && <p className="text-red-400 text-xs">{pinError}</p>}
        {pinSuccess && <p className="text-emerald-400 text-xs">تم تغيير الرقم السري بنجاح ✓</p>}
        <button
          onClick={changePin}
          disabled={!currentPin || !newPin || !confirmPin}
          className="flex items-center gap-2 px-4 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold transition-colors self-start"
        >
          <Shield size={15} />
          تغيير الرقم
        </button>
      </Section>

      {/* Data */}
      <Section icon={Database} title="إدارة البيانات">
        <p className="text-muted text-xs -mt-2">حذف البيانات لا يمكن التراجع عنه. تأكد من عمل نسخة احتياطية أولاً.</p>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(CLEAR_STORES).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setClearTarget(key)}
              className={`flex items-center gap-2 px-3 h-10 rounded-xl text-xs font-semibold border transition-colors ${
                key === 'all'
                  ? 'bg-red-900/20 border-red-800/50 text-red-400 hover:bg-red-900/40 col-span-2'
                  : 'bg-surface border-border text-muted hover:text-red-400 hover:border-red-800/50'
              }`}
            >
              <Trash2 size={14} />
              مسح {label}
            </button>
          ))}
        </div>
      </Section>

      {/* Footer */}
      <div className="py-4 border-t border-border text-center">
        <p className="text-muted text-xs">نظام إدارة المصنع · مصنع نسيج الذهب</p>
        <p className="text-muted text-xs mt-0.5">Developed by @TENARX0</p>
      </div>

      {clearTarget && (
        <ConfirmDialog
          message={`هل أنت متأكد من حذف ${CLEAR_STORES[clearTarget]}؟ لا يمكن التراجع.`}
          onConfirm={() => executeClear(clearTarget)}
          onCancel={() => setClearTarget(null)}
        />
      )}
    </div>
  )
}
