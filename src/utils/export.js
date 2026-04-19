import * as XLSX from 'xlsx'
import { fmtDate, fmtAmount, transTypeLabel, today } from './format.js'

export function printCustomerStatement(customer, transactions) {
  const currency = localStorage.getItem('fms_currency') || 'EGP'
  const biz      = localStorage.getItem('fms_businessName') || 'مصنع نسيج الذهب'
  const owner    = localStorage.getItem('fms_ownerName') || ''

  let runningBalance = 0
  const rows = [...transactions]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map(t => {
      const isInvoice = t.type === 'invoice'
      runningBalance += isInvoice ? t.amount : -t.amount
      return `
        <tr>
          <td>${fmtDate(t.date)}</td>
          <td>${transTypeLabel(t.type)}</td>
          <td style="color:${isInvoice ? '#1a6ebd' : '#1e9e5a'}">${fmtAmount(isInvoice ? t.amount : 0)} ${isInvoice ? currency : ''}</td>
          <td style="color:${isInvoice ? '#1a6ebd' : '#1e9e5a'}">${fmtAmount(!isInvoice ? t.amount : 0)} ${!isInvoice ? currency : ''}</td>
          <td style="color:${runningBalance > 0 ? '#c0392b' : '#1e9e5a'};font-weight:600">${fmtAmount(Math.abs(runningBalance))} ${currency}</td>
          <td>${t.note || '—'}</td>
        </tr>`
    })
    .join('')

  const totalInvoiced = transactions.filter(t => t.type === 'invoice').reduce((s, t) => s + t.amount, 0)
  const totalPaid     = transactions.filter(t => t.type === 'payment').reduce((s, t) => s + t.amount, 0)
  const netBalance    = totalInvoiced - totalPaid

  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8"/>
<title>كشف حساب — ${customer.name}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Cairo', sans-serif; direction: rtl; padding: 24px; color: #111; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1a6ebd; padding-bottom: 12px; margin-bottom: 20px; }
  .biz-name { font-size: 22px; font-weight: 700; color: #1a6ebd; }
  .biz-sub  { font-size: 13px; color: #666; margin-top: 3px; }
  .doc-title { font-size: 18px; font-weight: 700; color: #333; text-align: left; }
  .customer-box { background: #f5f7fa; border: 1px solid #dde; border-radius: 8px; padding: 12px 16px; margin-bottom: 20px; display: flex; gap: 40px; }
  .customer-box .label { font-size: 11px; color: #777; margin-bottom: 2px; }
  .customer-box .value { font-size: 14px; font-weight: 600; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { background: #1a6ebd; color: #fff; padding: 8px 10px; text-align: right; font-weight: 600; }
  td { padding: 7px 10px; border-bottom: 1px solid #eee; }
  tr:nth-child(even) td { background: #f9fbfd; }
  .summary { display: flex; gap: 16px; margin-top: 20px; }
  .summary-box { flex: 1; border: 1px solid #ddd; border-radius: 8px; padding: 10px 14px; text-align: center; }
  .summary-box .s-label { font-size: 11px; color: #777; margin-bottom: 4px; }
  .summary-box .s-value { font-size: 16px; font-weight: 700; }
  .footer { margin-top: 30px; text-align: center; font-size: 11px; color: #999; border-top: 1px solid #eee; padding-top: 12px; }
  @media print { body { padding: 16px; } }
</style>
</head>
<body>
<div class="header">
  <div>
    <div class="biz-name">${biz}</div>
    ${owner ? `<div class="biz-sub">${owner}</div>` : ''}
  </div>
  <div>
    <div class="doc-title">كشف حساب</div>
    <div style="font-size:12px;color:#666;text-align:left">تاريخ الطباعة: ${fmtDate(Date.now())}</div>
  </div>
</div>

<div class="customer-box">
  <div><div class="label">اسم العميل</div><div class="value">${customer.name}</div></div>
  ${customer.phone ? `<div><div class="label">رقم الهاتف</div><div class="value">${customer.phone}</div></div>` : ''}
  <div><div class="label">عدد المعاملات</div><div class="value">${transactions.length}</div></div>
</div>

<table>
  <thead>
    <tr>
      <th>التاريخ</th>
      <th>النوع</th>
      <th>مدين</th>
      <th>دائن</th>
      <th>الرصيد</th>
      <th>ملاحظة</th>
    </tr>
  </thead>
  <tbody>${rows}</tbody>
</table>

<div class="summary">
  <div class="summary-box">
    <div class="s-label">إجمالي الفواتير</div>
    <div class="s-value" style="color:#1a6ebd">${fmtAmount(totalInvoiced)} ${currency}</div>
  </div>
  <div class="summary-box">
    <div class="s-label">إجمالي المدفوعات</div>
    <div class="s-value" style="color:#1e9e5a">${fmtAmount(totalPaid)} ${currency}</div>
  </div>
  <div class="summary-box">
    <div class="s-label">الرصيد الصافي</div>
    <div class="s-value" style="color:${netBalance > 0 ? '#c0392b' : '#1e9e5a'}">${fmtAmount(Math.abs(netBalance))} ${currency}</div>
  </div>
</div>

<div class="footer">تم إنشاء هذا الكشف بواسطة نظام إدارة المصنع — @TENARX0</div>
</body></html>`

  const win = window.open('', '_blank')
  win.document.write(html)
  win.document.close()
  win.onload = () => win.print()
}

export function exportCustomersExcel(customers, allTransactions) {
  const currency = localStorage.getItem('fms_currency') || 'EGP'

  const data = customers.map(c => {
    const txs      = allTransactions.filter(t => t.customerId === c.id)
    const invoiced = txs.filter(t => t.type === 'invoice').reduce((s, t) => s + t.amount, 0)
    const paid     = txs.filter(t => t.type === 'payment').reduce((s, t) => s + t.amount, 0)
    return {
      'اسم العميل':    c.name,
      'الهاتف':        c.phone || '',
      'إجمالي الفواتير': invoiced,
      'إجمالي المدفوعات': paid,
      'الرصيد المتبقي': invoiced - paid,
      'العملة':        currency,
    }
  })

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'العملاء')
  XLSX.writeFile(wb, `customers-${today()}.xlsx`)
}

export function exportExpensesExcel(expenses) {
  const currency = localStorage.getItem('fms_currency') || 'EGP'
  const data = expenses.map(e => ({
    'التاريخ':   fmtDate(e.date),
    'الفئة':     e.category,
    'المبلغ':    e.amount,
    'العملة':    currency,
    'ملاحظة':   e.note || '',
  }))
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'المصروفات')
  XLSX.writeFile(wb, `expenses-${today()}.xlsx`)
}

export function exportWorkersExcel(workers, allWorkerTx) {
  const currency = localStorage.getItem('fms_currency') || 'EGP'
  const data = workers.map(w => {
    const txs     = allWorkerTx.filter(t => t.workerId === w.id)
    const earned  = txs.filter(t => ['salary','bonus'].includes(t.type)).reduce((s,t) => s+t.amount, 0)
    const taken   = txs.filter(t => ['advance','deduction'].includes(t.type)).reduce((s,t) => s+t.amount, 0)
    return {
      'اسم العامل':  w.name,
      'الوظيفة':     w.position || '',
      'الهاتف':      w.phone || '',
      'الراتب الأساسي': w.baseSalary || 0,
      'إجمالي المستحق': earned,
      'إجمالي المسحوب': taken,
      'الرصيد':      earned - taken,
      'العملة':      currency,
    }
  })
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'العمال')
  XLSX.writeFile(wb, `workers-${today()}.xlsx`)
}
