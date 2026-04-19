const CURRENCY = () => localStorage.getItem('fms_currency') || 'EGP'

export function fmtCurrency(amount, hideSign = false) {
  const n = Number(amount) || 0
  const abs = Math.abs(n)
  const str = new Intl.NumberFormat('ar-EG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(abs)

  const cur = CURRENCY()
  if (hideSign) return `${str} ${cur}`
  const sign = n < 0 ? '-' : n > 0 ? '+' : ''
  return `${sign}${str} ${cur}`
}

export function fmtAmount(amount) {
  const n = Number(amount) || 0
  return new Intl.NumberFormat('ar-EG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)
}

export function fmtDate(ts) {
  if (!ts) return ''
  const d = typeof ts === 'string' ? new Date(ts) : new Date(ts)
  return new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d)
}

export function fmtDateShort(ts) {
  if (!ts) return ''
  const d = typeof ts === 'string' ? new Date(ts) : new Date(ts)
  return new Intl.DateTimeFormat('ar-EG', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d)
}

export function toISODate(ts) {
  return new Date(ts).toISOString().split('T')[0]
}

export function today() {
  return new Date().toISOString().split('T')[0]
}

export function balanceClass(n) {
  if (n > 0) return 'balance-positive'
  if (n < 0) return 'balance-negative'
  return 'balance-zero'
}

export function transTypeLabel(type) {
  const map = {
    invoice:   'فاتورة',
    payment:   'دفعة',
    salary:    'مرتب',
    bonus:     'مكافأة',
    advance:   'سلفة',
    deduction: 'خصم',
  }
  return map[type] || type
}

export function transTypeColor(type) {
  const map = {
    invoice:   'text-blue-400',
    payment:   'text-emerald-400',
    salary:    'text-blue-400',
    bonus:     'text-emerald-400',
    advance:   'text-amber-400',
    deduction: 'text-red-400',
  }
  return map[type] || 'text-muted'
}

export function expCategoryLabel(cat) {
  const map = {
    raw_material: 'مواد خام',
    utilities:    'مرافق',
    maintenance:  'صيانة',
    transport:    'نقل',
    salaries:     'رواتب',
    other:        'أخرى',
  }
  return map[cat] || cat
}
