import {
  LayoutDashboard, Users, Receipt, Package, HardHat,
  Settings, LogOut, ChevronLeft, ChevronRight, Factory
} from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

const NAV = [
  { id: 'dashboard',  label: 'لوحة التحكم', icon: LayoutDashboard },
  { id: 'customers',  label: 'العملاء',      icon: Users },
  { id: 'expenses',   label: 'المصروفات',    icon: Receipt },
  { id: 'inventory',  label: 'المخزون',      icon: Package },
  { id: 'workers',    label: 'العمال',        icon: HardHat },
]

export default function Sidebar({ collapsed, onToggle }) {
  const { screen, navigate, setAuthed } = useApp()

  return (
    <aside className={`
      flex flex-col h-full bg-surface border-l border-border
      transition-all duration-200 flex-none
      ${collapsed ? 'w-16' : 'w-56'}
    `}>
      <div className="flex items-center justify-between px-3 py-4 border-b border-border">
        {!collapsed && (
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center flex-none">
              <Factory size={16} className="text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white leading-tight truncate">نسيج الذهب</p>
              <p className="text-[10px] text-muted truncate">إدارة المصنع</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center mx-auto">
            <Factory size={16} className="text-white" />
          </div>
        )}
        <button
          onClick={onToggle}
          className="w-7 h-7 flex items-center justify-center rounded-xl text-muted hover:bg-border hover:text-white transition-colors flex-none"
        >
          {collapsed ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>
      </div>

      <nav className="flex-1 py-3 flex flex-col gap-1 px-2">
        {NAV.map(({ id, label, icon: Icon }) => {
          const active = screen === id || (id === 'customers' && screen === 'customer-detail') || (id === 'workers' && screen === 'worker-detail')
          return (
            <button
              key={id}
              onClick={() => navigate(id)}
              title={collapsed ? label : undefined}
              className={`
                flex items-center gap-3 rounded-xl px-2.5 h-10 transition-all text-sm font-medium
                ${active
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-600/30'
                  : 'text-muted hover:bg-border hover:text-white border border-transparent'
                }
              `}
            >
              <Icon size={18} className="flex-none" />
              {!collapsed && <span className="truncate">{label}</span>}
            </button>
          )
        })}
      </nav>

      <div className="px-2 pb-3 flex flex-col gap-1 border-t border-border pt-3">
        <button
          onClick={() => navigate('settings')}
          title={collapsed ? 'الإعدادات' : undefined}
          className={`flex items-center gap-3 rounded-xl px-2.5 h-10 transition-all text-sm font-medium ${
            screen === 'settings' ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-600/30' : 'text-muted hover:bg-border hover:text-white border border-transparent'
          }`}
        >
          <Settings size={18} className="flex-none" />
          {!collapsed && <span>الإعدادات</span>}
        </button>
        <button
          onClick={() => setAuthed(false)}
          title={collapsed ? 'تسجيل الخروج' : undefined}
          className="flex items-center gap-3 rounded-xl px-2.5 h-10 text-muted hover:bg-red-900/20 hover:text-red-400 border border-transparent transition-all text-sm font-medium"
        >
          <LogOut size={18} className="flex-none" />
          {!collapsed && <span>خروج</span>}
        </button>
      </div>
    </aside>
  )
}
