import { AppProvider, useApp } from './context/AppContext.jsx'
import PinGate from './components/PinGate.jsx'
import Layout from './components/Layout.jsx'

function Root() {
  const { authed } = useApp()
  return authed ? <Layout /> : <PinGate />
}

export default function App() {
  return (
    <AppProvider>
      <Root />
    </AppProvider>
  )
}
