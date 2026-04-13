import { useState } from 'react'
import { AREAS, getAreaCompletion } from '../data/areas.js'

export default function FormPage({ storage }) {
  const [currentAreaId, setCurrentAreaId] = useState('producto')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const { responses, tools, saveResponse, toggleTool } = storage

  const area = AREAS.find(a => a.id === currentAreaId)

  const handleSave = async () => {
    setSaving(true)
    try {
      await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ responses, tools, areaName: area?.name }),
      })
    } catch {
      // fail silently — save still works locally
    }
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '6px' }}>
          Diagnóstico de herramientas
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--gray-600)', lineHeight: 1.5 }}>
          Selecciona tu área y responde las preguntas. Tus respuestas se guardan automáticamente y nos ayudan a recomendarte el mejor stack de trabajo.
        </p>
      </div>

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
          saved={saved}
          saving={saving}
        />
      )}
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

function FormArea({ area, responses, tools, onSaveResponse, onToggleTool, onSave, saved, saving }) {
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
        {saved && (
          <span style={{
            fontSize: '13px', color: '#22c55e',
            background: '#f0fdf4', padding: '4px 12px',
            borderRadius: '999px', fontFamily: 'var(--font-mono)',
          }}>
            ✓ Guardado
          </span>
        )}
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
