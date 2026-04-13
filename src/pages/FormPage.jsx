import { useState, useEffect, useRef } from 'react'
import { AREAS, getAreaCompletion } from '../data/areas.js'

const CONFETTI_COLORS = ['#C0FF00', '#FF006E', '#00BBFA', '#8338EB', '#FFD600']

function Confetti() {
  const pieces = Array.from({ length: 22 }, (_, i) => i)
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', borderRadius: 'inherit' }}>
      {pieces.map(i => {
        const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length]
        const left = 10 + (i * 4.1) % 80
        const delay = (i * 0.07).toFixed(2)
        const size = 6 + (i % 4) * 3
        const isRect = i % 3 !== 0
        return (
          <div key={i} style={{
            position: 'absolute',
            top: '38%',
            left: `${left}%`,
            width: isRect ? `${size}px` : `${size}px`,
            height: isRect ? `${size * 0.5}px` : `${size}px`,
            borderRadius: isRect ? '2px' : '50%',
            background: color,
            animation: `confetti-fall ${0.7 + (i % 5) * 0.15}s ease-in forwards`,
            animationDelay: `${delay}s`,
            opacity: 0,
          }} />
        )
      })}
    </div>
  )
}

function SuccessOverlay({ area, onClose }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 4200)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!visible) {
      const t = setTimeout(onClose, 350)
      return () => clearTimeout(t)
    }
  }, [visible, onClose])

  return (
    <div
      onClick={() => setVisible(false)}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(10,10,10,0.72)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: `overlay-in 0.25s ease`,
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.3s ease',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          position: 'relative',
          background: 'var(--negro)',
          borderRadius: 'var(--radius-xl)',
          padding: '48px 40px 40px',
          width: '340px',
          textAlign: 'center',
          animation: 'card-in 0.35s cubic-bezier(0.34,1.56,0.64,1)',
          overflow: 'hidden',
        }}
      >
        <Confetti />

        {/* Pulse ring */}
        <div style={{
          position: 'absolute',
          top: '72px', left: '50%', transform: 'translateX(-50%)',
          width: '72px', height: '72px',
          borderRadius: '50%',
          border: '2px solid var(--lima)',
          animation: 'pulse-ring 1s ease-out 0.4s infinite',
          pointerEvents: 'none',
        }} />

        {/* Circle + check */}
        <div style={{
          width: '72px', height: '72px',
          borderRadius: '50%',
          background: 'var(--lima)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px',
          animation: 'circle-pop 0.45s cubic-bezier(0.34,1.56,0.64,1) 0.1s both',
          position: 'relative', zIndex: 1,
        }}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <polyline
              points="6,17 13,24 26,10"
              stroke="#1F1F1F"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="80"
              strokeDashoffset="80"
              style={{ animation: 'check-draw 0.4s ease 0.5s forwards' }}
            />
          </svg>
        </div>

        <h2 style={{
          color: 'var(--white)', fontSize: '22px', fontWeight: 700,
          marginBottom: '8px', lineHeight: 1.2,
          animation: 'tag-in 0.4s ease 0.5s both',
          position: 'relative', zIndex: 1,
        }}>
          Respuestas guardadas
        </h2>

        <p style={{
          color: 'var(--gray-400)', fontSize: '13px', lineHeight: 1.6,
          marginBottom: '28px',
          animation: 'tag-in 0.4s ease 0.6s both',
          position: 'relative', zIndex: 1,
        }}>
          Gracias por completar el área de<br />
          <span style={{ color: area?.color || 'var(--lima)', fontWeight: 600 }}>
            {area?.icon} {area?.name}
          </span>
          . Nuestro equipo revisará tus respuestas.
        </p>

        <button
          onClick={() => setVisible(false)}
          style={{
            width: '100%', padding: '12px',
            background: 'var(--lima)', color: 'var(--negro)',
            border: 'none', borderRadius: 'var(--radius-md)',
            fontSize: '14px', fontWeight: 700,
            fontFamily: 'var(--font-mono)',
            animation: 'tag-in 0.4s ease 0.7s both',
            position: 'relative', zIndex: 1,
            transition: 'opacity 0.15s',
          }}
          onMouseEnter={e => e.target.style.opacity = '0.85'}
          onMouseLeave={e => e.target.style.opacity = '1'}
        >
          Continuar
        </button>
      </div>
    </div>
  )
}

export default function FormPage({ storage }) {
  const [currentAreaId, setCurrentAreaId] = useState('producto')
  const [saving, setSaving] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const { responses, tools, submitter, saveResponse, toggleTool, saveSubmitter } = storage

  const area = AREAS.find(a => a.id === currentAreaId)

  const handleSave = async () => {
    if (!submitter.nombre.trim()) {
      alert('Por favor, introduce tu nombre antes de guardar.')
      return
    }
    setSaving(true)
    try {
      await Promise.all([
        fetch('/api/submissions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre: submitter.nombre, empresa: submitter.empresa, responses, tools }),
        }),
        fetch('/api/notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ responses, tools, areaName: area?.name, nombre: submitter.nombre, empresa: submitter.empresa }),
        }),
      ])
    } catch {
      // fail silently — UI still confirms
    }
    setSaving(false)
    setShowSuccess(true)
  }

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      {showSuccess && <SuccessOverlay area={area} onClose={() => setShowSuccess(false)} />}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '6px' }}>
          Diagnóstico de herramientas
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--gray-600)', lineHeight: 1.5 }}>
          Selecciona tu área y responde las preguntas. Tus respuestas se guardan automáticamente y nos ayudan a recomendarte el mejor stack de trabajo.
        </p>
      </div>

      <SubmitterFields submitter={submitter} onChange={saveSubmitter} />

      <AreaSelector
        areas={AREAS}
        currentAreaId={currentAreaId}
        responses={responses}
        onSelect={setCurrentAreaId}
      />

      {area && (
        <FormArea
          area={area}
          responses={responses}
          tools={tools[area.id] || []}
          onSaveResponse={saveResponse}
          onToggleTool={(tool) => toggleTool(area.id, tool)}
          onSave={handleSave}
          saving={saving}
        />
      )}
    </div>
  )
}

function SubmitterFields({ submitter, onChange }) {
  const inputStyle = {
    width: '100%', padding: '10px 14px',
    border: '1px solid var(--gray-200)',
    borderRadius: 'var(--radius-md)',
    fontSize: '14px', color: 'var(--negro)',
    background: 'white', outline: 'none',
    transition: 'border-color 0.15s',
    fontFamily: 'var(--font-sans)',
  }
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px',
      marginBottom: '2rem',
      padding: '16px 20px',
      background: 'var(--gray-100)',
      borderRadius: 'var(--radius-md)',
    }}>
      <div>
        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--gray-600)', fontFamily: 'var(--font-mono)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Tu nombre <span style={{ color: 'var(--magenta)' }}>*</span>
        </label>
        <input
          type="text"
          value={submitter.nombre}
          onChange={e => onChange(e.target.value, submitter.empresa)}
          placeholder="Ej: Ana García"
          style={inputStyle}
          onFocus={e => e.target.style.borderColor = 'var(--negro)'}
          onBlur={e => e.target.style.borderColor = 'var(--gray-200)'}
        />
      </div>
      <div>
        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--gray-600)', fontFamily: 'var(--font-mono)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Empresa / Departamento
        </label>
        <input
          type="text"
          value={submitter.empresa}
          onChange={e => onChange(submitter.nombre, e.target.value)}
          placeholder="Ej: NORMO / Producto"
          style={inputStyle}
          onFocus={e => e.target.style.borderColor = 'var(--negro)'}
          onBlur={e => e.target.style.borderColor = 'var(--gray-200)'}
        />
      </div>
    </div>
  )
}

function AreaSelector({ areas, currentAreaId, responses, onSelect }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
      gap: '8px',
      marginBottom: '2rem',
    }}>
      {areas.map(area => {
        const pct = getAreaCompletion(area.id, responses)
        const isActive = area.id === currentAreaId
        const isDone = pct === 100
        return (
          <button
            key={area.id}
            onClick={() => onSelect(area.id)}
            style={{
              padding: '14px 12px',
              borderRadius: 'var(--radius-md)',
              border: isActive
                ? `2px solid ${area.color === '#C0FF00' ? 'var(--negro)' : area.color}`
                : '1px solid var(--gray-200)',
              background: isActive ? 'var(--negro)' : isDone ? 'var(--gray-100)' : 'white',
              color: isActive ? (area.color === '#1F1F1F' ? 'var(--lima)' : area.color) : 'var(--negro)',
              textAlign: 'left',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            <div style={{ fontSize: '20px', marginBottom: '6px' }}>{area.icon}</div>
            <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '2px' }}>{area.name}</div>
            <div style={{
              fontSize: '11px',
              color: isActive ? 'var(--gray-400)' : isDone ? '#22c55e' : 'var(--gray-400)',
              fontFamily: 'var(--font-mono)',
            }}>
              {isDone ? '✓ Completado' : pct > 0 ? `${pct}% rellenado` : 'Sin respuestas'}
            </div>
          </button>
        )
      })}
    </div>
  )
}

function FormArea({ area, responses, tools, onSaveResponse, onToggleTool, onSave, saving }) {
  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
          <span style={{ fontSize: '24px' }}>{area.icon}</span>
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>{area.name}</h2>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--gray-600)' }}>{area.description}</p>
      </div>

      {area.sections.map((section, si) => (
        <div key={si} style={{ marginBottom: '2rem' }}>
          <div style={{
            fontSize: '11px', fontWeight: 600, letterSpacing: '0.8px',
            textTransform: 'uppercase', color: 'var(--gray-600)',
            fontFamily: 'var(--font-mono)',
            paddingBottom: '10px', borderBottom: '1px solid var(--gray-200)',
            marginBottom: '16px',
          }}>
            {section.title}
          </div>

          {section.questions.map(q => (
            <Question
              key={q.id}
              q={q}
              value={responses[q.id]}
              toolsSelected={tools}
              onSave={onSaveResponse}
              onToggleTool={onToggleTool}
            />
          ))}
        </div>
      ))}

      <div style={{
        display: 'flex', alignItems: 'center', gap: '12px',
        paddingTop: '1.5rem', borderTop: '1px solid var(--gray-200)',
      }}>
        <button
          onClick={onSave}
          disabled={saving}
          style={{
            padding: '10px 24px',
            background: 'var(--negro)', color: 'var(--lima)',
            border: 'none', borderRadius: 'var(--radius-md)',
            fontSize: '14px', fontWeight: 600,
            fontFamily: 'var(--font-mono)',
            opacity: saving ? 0.6 : 1,
            transition: 'opacity 0.15s',
            cursor: saving ? 'wait' : 'pointer',
          }}
        >
          {saving ? 'Enviando...' : 'Guardar respuestas'}
        </button>
      </div>
    </div>
  )
}

function Question({ q, value, toolsSelected, onSave, onToggleTool }) {
  if (q.type === 'text') {
    return (
      <div style={{ marginBottom: '1.25rem' }}>
        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>
          {q.label}
        </label>
        <textarea
          defaultValue={value || ''}
          onBlur={(e) => onSave(q.id, e.target.value)}
          placeholder="Tu respuesta..."
          rows={3}
          style={{
            width: '100%', resize: 'vertical',
            padding: '10px 14px',
            border: '1px solid var(--gray-200)',
            borderRadius: 'var(--radius-md)',
            fontSize: '14px', lineHeight: 1.6,
            color: 'var(--negro)',
            background: 'white',
            transition: 'border-color 0.15s',
            outline: 'none',
          }}
          onFocus={(e) => e.target.style.borderColor = 'var(--negro)'}
          onBlurCapture={(e) => e.target.style.borderColor = 'var(--gray-200)'}
        />
      </div>
    )
  }

  if (q.type === 'rating') {
    const current = value || 0
    return (
      <div style={{ marginBottom: '1.25rem' }}>
        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>
          {q.label}
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {[1,2,3,4,5].map(n => (
            <button
              key={n}
              onClick={() => onSave(q.id, n)}
              style={{
                width: '40px', height: '40px',
                borderRadius: 'var(--radius-sm)',
                border: current === n ? 'none' : '1px solid var(--gray-200)',
                background: current === n ? 'var(--negro)' : 'white',
                color: current === n ? 'var(--lima)' : 'var(--gray-600)',
                fontSize: '14px', fontWeight: 600,
                fontFamily: 'var(--font-mono)',
                transition: 'all 0.15s',
              }}
            >
              {n}
            </button>
          ))}
          {q.hint && (
            <span style={{ fontSize: '11px', color: 'var(--gray-400)', fontFamily: 'var(--font-mono)', marginLeft: '4px' }}>
              {q.hint}
            </span>
          )}
        </div>
      </div>
    )
  }

  if (q.type === 'tools') {
    return (
      <div style={{ marginBottom: '1.25rem' }}>
        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>
          {q.label}
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {q.options.map(opt => {
            const selected = toolsSelected.includes(opt)
            return (
              <button
                key={opt}
                onClick={() => onToggleTool(opt)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '999px',
                  border: selected ? 'none' : '1px solid var(--gray-200)',
                  background: selected ? 'var(--negro)' : 'white',
                  color: selected ? 'var(--lima)' : 'var(--gray-600)',
                  fontSize: '13px',
                  fontFamily: 'var(--font-mono)',
                  transition: 'all 0.15s',
                }}
              >
                {opt}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return null
}
