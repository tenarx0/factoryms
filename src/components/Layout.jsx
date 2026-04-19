import { useState } from 'react'
import Sidebar from './Sidebar.jsx'
import { useApp } from '../context/AppContext.jsx'
import Dashboard from '../screens/Dashboard.jsx'
import CustomerDetail from '../screens/CustomerDetail.jsx'
import Expenses from '../screens/Expenses.jsx'
import Inventory from '../screens/Inventory.jsx'
import Workers from '../screens/Workers.jsx'
import WorkerDetail from '../screens/WorkerDetail.jsx'
import SettingsScreen from '../screens/Settings.jsx'

function Screen() {
  const { screen, params } = useApp()
  switch (screen) {
    case 'dashboard':      return <Dashboard />
    case 'customers':      return <Dashboard />
    case 'customer-detail':return <CustomerDetail customerId={params.customerId} />
    case 'expenses':       return <Expenses />
    case 'inventory':      return <Inventory />
    case 'workers':        return <Workers />
    case 'worker-detail':  return <WorkerDetail workerId={params.workerId} />
    case 'settings':       return <SettingsScreen />
    default:               return <Dashboard />
  }
}

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="h-full flex flex-row-reverse">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <main className="flex-1 overflow-y-auto min-w-0">
        <Screen />
      </main>
    </div>
  )
}
