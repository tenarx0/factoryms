import { createContext, useContext, useState, useCallback } from 'react'

const Ctx = createContext(null)

export function AppProvider({ children }) {
  const [authed, setAuthed]     = useState(false)
  const [screen, setScreen]     = useState('dashboard')
  const [params, setParams]     = useState({})
  const [hideAmounts, setHide]  = useState(false)
  const [refreshKey, setRefresh]= useState(0)

  const navigate = useCallback((to, p = {}) => {
    setScreen(to)
    setParams(p)
  }, [])

  const refresh = useCallback(() => setRefresh(k => k + 1), [])

  return (
    <Ctx.Provider value={{
      authed, setAuthed,
      screen, params, navigate,
      hideAmounts, setHide,
      refreshKey, refresh,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export function useApp() {
  return useContext(Ctx)
}
