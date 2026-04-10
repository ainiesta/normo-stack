import { useState } from 'react'
import FormPage from './pages/FormPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import { useStorage } from './hooks/useStorage.js'

export default function App() {
  const [view, setView] = useState('form')
  const [dashUnlocked, setDashUnlocked] = useState(false)
  const storage = useStorage()

  const handleDashAccess = () => {
    if (dashUnlocked) {
      setView('dashboard')
      return
    }
    const pwd = prompt('Contraseña del dashboard:')
    if (pwd === 'orygo2025') {
      setDashUnlocked(true)
      setView('dashboard')
    } else if (pwd !== null) {
      alert('Contraseña incorrecta.')
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--white)' }}>
      <Nav view={view} onFormClick={() => setView('form')} onDashClick={handleDashAccess} dashUnlocked={dashUnlocked} />
      {view === 'form'
        ? <FormPage storage={storage} />
        : <DashboardPage storage={storage} />
      }
    </div>
  )
}

function Nav({ view, onFormClick, onDashClick, dashUnlocked }) {
  return (
    <nav style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 2rem', height: '56px',
      borderBottom: '1px solid var(--gray-200)',
      background: 'var(--white)',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          background: 'var(--negro)', color: 'var(--lima)',
          fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 500,
          padding: '4px 10px', borderRadius: 'var(--radius-sm)',
          letterSpacing: '-0.3px',
        }}>
          Orygo
        </div>
        <span style={{ color: 'var(--gray-400)', fontSize: '13px' }}>×</span>
        <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--gray-600)' }}>NORMO Stack</span>
      </div>
      <div style={{ display: 'flex', gap: '6px' }}>
        <NavTab active={view === 'form'} onClick={onFormClick}>Formulario</NavTab>
        <NavTab active={view === 'dashboard'} onClick={onDashClick}>
          {dashUnlocked ? 'Dashboard' : '🔒 Dashboard'}
        </NavTab>
      </div>
    </nav>
  )
}

function NavTab({ active, onClick, children }) {
  return (
    <button onClick={onClick} style={{
      padding: '6px 14px',
      borderRadius: 'var(--radius-sm)',
      border: active ? '1px solid var(--negro)' : '1px solid var(--gray-200)',
      background: active ? 'var(--negro)' : 'transparent',
      color: active ? 'var(--lima)' : 'var(--gray-600)',
      fontSize: '13px', fontWeight: active ? 500 : 400,
      transition: 'all 0.15s',
      fontFamily: 'var(--font-mono)',
    }}>
      {children}
    </button>
  )
}
