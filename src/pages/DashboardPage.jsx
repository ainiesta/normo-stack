import { useState, useEffect, useCallback } from 'react'
import { AREAS, getAreaCompletion } from '../data/areas.js'

export default function DashboardPage({ storage }) {
  const { responses, tools } = storage
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const totalResponses = Object.values(responses).filter(v => v && v.toString().trim()).length
  const completedAreas = AREAS.filter(a => getAreaCompletion(a.id, responses) === 100).length
  const inProgressAreas = AREAS.filter(a => {
    const pct = getAreaCompletion(a.id, responses)
    return pct > 0 && pct < 100
  }).length

  const runAnalysis = async () => {
    setLoading(true)
    setError(null)

    let prompt = `Eres un consultor senior de operaciones y herramientas digitales. Analiza las respuestas del diagnóstico interno de NORMO (startup vasca de buzones inteligentes, equipo pequeño en crecimiento, ya usan Figma + Notion en proceso + Teams).

El objetivo es recomendar un stack de herramientas transversal que dé visibilidad entre departamentos y sea ligero de mantener.

Responde SOLO con un objeto JSON válido, sin markdown, sin backticks, sin texto adicional:

{
  "resumen": "2-3 frases de diagnóstico general directo",
  "problemas": [
    {"area": "nombre del area", "puntos": ["problema 1", "problema 2", "problema 3"]}
  ],
  "stack": [
    {"herramienta": "nombre", "areas": ["area1", "area2"], "motivo": "por qué encaja con lo detectado en 1-2 frases", "prioridad": "alta o media", "tipo": "categoria (ej: gestión, comunicación, CRM, etc)"}
  ],
  "conclusion": "1-2 frases de acción inmediata recomendada"
}

RESPUESTAS DEL DIAGNÓSTICO:
`

    AREAS.forEach(area => {
      prompt += `\n### ${area.name}\n`
      const areaTools = tools[area.id] || []
      if (areaTools.length) prompt += `Herramientas actuales: ${areaTools.join(', ')}\n`
      area.sections.forEach(s => {
        s.questions.forEach(q => {
          if (q.type !== 'tools') {
            const val = responses[q.id]
            if (val) prompt += `- ${q.label}\n  → ${val}\n`
          }
        })
      })
    })

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1500,
          messages: [{ role: 'user', content: prompt }],
        }),
      })
      const data = await res.json()
      const raw = data.content?.map(i => i.text || '').join('') || ''
      const clean = raw.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(clean)
      setAnalysis(parsed)
    } catch (e) {
      setError('Error al conectar con el motor de análisis. Inténtalo de nuevo.')
    }
    setLoading(false)
  }

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '4px' }}>Dashboard de diagnóstico</h1>
            <p style={{ fontSize: '14px', color: 'var(--gray-600)' }}>Análisis agregado · Solo visible para Orygo Studio</p>
          </div>
          <div style={{
            background: 'var(--negro)', color: 'var(--lima)',
            fontSize: '11px', fontFamily: 'var(--font-mono)',
            padding: '4px 10px', borderRadius: 'var(--radius-sm)',
          }}>
            🔒 Acceso restringido
          </div>
        </div>
      </div>

      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px',
        marginBottom: '2rem',
      }}>
        {[
          { label: 'Áreas totales', value: AREAS.length },
          { label: 'Completadas', value: completedAreas },
          { label: 'En progreso', value: inProgressAreas },
          { label: 'Respuestas', value: totalResponses },
        ].map(m => (
          <div key={m.label} style={{
            background: 'var(--gray-100)', borderRadius: 'var(--radius-md)',
            padding: '1rem',
          }}>
            <div style={{ fontSize: '12px', color: 'var(--gray-600)', marginBottom: '4px', fontFamily: 'var(--font-mono)' }}>
              {m.label}
            </div>
            <div style={{ fontSize: '28px', fontWeight: 700 }}>{m.value}</div>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <div style={{
          fontSize: '11px', fontWeight: 600, letterSpacing: '0.8px',
          textTransform: 'uppercase', color: 'var(--gray-600)',
          fontFamily: 'var(--font-mono)',
          marginBottom: '12px',
        }}>
          Progreso por área
        </div>
        {AREAS.map(area => {
          const pct = getAreaCompletion(area.id, responses)
          return (
            <div key={area.id} style={{
              display: 'flex', alignItems: 'center', gap: '14px',
              padding: '10px 0', borderBottom: '1px solid var(--gray-200)',
            }}>
              <span style={{ fontSize: '16px', minWidth: '24px' }}>{area.icon}</span>
              <span style={{ fontSize: '14px', minWidth: '140px', fontWeight: 500 }}>{area.name}</span>
              <div style={{
                flex: 1, height: '4px',
                background: 'var(--gray-200)', borderRadius: '2px',
              }}>
                <div style={{
                  width: `${pct}%`, height: '100%',
                  borderRadius: '2px',
                  background: pct === 100 ? '#22c55e' : pct > 0 ? 'var(--lima)' : 'transparent',
                  transition: 'width 0.4s ease',
                }} />
              </div>
              <span style={{
                fontSize: '12px', fontFamily: 'var(--font-mono)',
                color: pct === 100 ? '#22c55e' : 'var(--gray-600)',
                minWidth: '36px', textAlign: 'right',
              }}>
                {pct}%
              </span>
            </div>
          )
        })}
      </div>

      <div style={{ textAlign: 'center', margin: '2rem 0' }}>
        <button
          onClick={runAnalysis}
          disabled={loading || totalResponses === 0}
          style={{
            padding: '12px 32px',
            background: loading || totalResponses === 0 ? 'var(--gray-200)' : 'var(--negro)',
            color: loading || totalResponses === 0 ? 'var(--gray-400)' : 'var(--lima)',
            border: 'none', borderRadius: 'var(--radius-md)',
            fontSize: '14px', fontWeight: 600, fontFamily: 'var(--font-mono)',
            cursor: loading || totalResponses === 0 ? 'not-allowed' : 'pointer',
            transition: 'all 0.15s',
          }}
        >
          {loading ? 'Analizando...' : analysis ? 'Volver a analizar ↗' : 'Analizar con IA y recomendar stack ↗'}
        </button>
        {totalResponses === 0 && (
          <p style={{ fontSize: '13px', color: 'var(--gray-400)', marginTop: '8px', fontFamily: 'var(--font-mono)' }}>
            Necesitas respuestas antes de analizar
          </p>
        )}
        {loading && (
          <p style={{ fontSize: '13px', color: 'var(--gray-600)', marginTop: '8px', fontFamily: 'var(--font-mono)' }}>
            Procesando respuestas con IA...
          </p>
        )}
      </div>

      {error && (
        <div style={{
          background: '#fef2f2', border: '1px solid #fecaca',
          borderRadius: 'var(--radius-md)', padding: '1rem',
          fontSize: '14px', color: '#dc2626', marginBottom: '1.5rem',
        }}>
          {error}
        </div>
      )}

      {analysis && <AnalysisResults data={analysis} />}

      <SubmissionsPanel />
    </div>
  )
}

function SubmissionsPanel() {
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState(null)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setApiError(null)
    try {
      const res = await fetch('/api/submissions')
      const data = await res.json()
      if (!res.ok) {
        setApiError(data?.error || `Error ${res.status}`)
        setSubmissions([])
      } else {
        setSubmissions(Array.isArray(data) ? data : [])
      }
    } catch (e) {
      setApiError('No se pudo conectar con la API')
      setSubmissions([])
    }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const handleDelete = async () => {
    setSaving(true)
    await fetch(`/api/submissions/${deleteTarget}`, { method: 'DELETE' })
    setDeleteTarget(null)
    setSaving(false)
    load()
  }

  const handleEdit = async () => {
    if (!editTarget.nombre.trim()) return
    setSaving(true)
    await fetch(`/api/submissions/${editTarget.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: editTarget.nombre, empresa: editTarget.empresa }),
    })
    setEditTarget(null)
    setSaving(false)
    load()
  }

  const totalFromServer = submissions.length

  return (
    <div style={{ marginTop: '3rem' }}>
      <div style={{
        fontSize: '11px', fontWeight: 600, letterSpacing: '0.8px',
        textTransform: 'uppercase', color: 'var(--gray-600)',
        fontFamily: 'var(--font-mono)', marginBottom: '14px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <span>Participantes ({totalFromServer})</span>
        <button
          onClick={load}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: '11px', fontFamily: 'var(--font-mono)',
            color: 'var(--gray-400)', padding: '2px 6px',
          }}
        >
          ↻ Actualizar
        </button>
      </div>

      {apiError && (
        <div style={{
          background: '#fef2f2', border: '1px solid #fecaca',
          borderRadius: 'var(--radius-md)', padding: '12px 16px',
          fontSize: '13px', color: '#dc2626', fontFamily: 'var(--font-mono)',
          marginBottom: '12px',
        }}>
          ⚠ {apiError === 'Redis not configured'
            ? 'Falta configurar Upstash Redis en las variables de entorno de Vercel.'
            : apiError}
        </div>
      )}

      {loading ? (
        <div style={{ fontSize: '13px', color: 'var(--gray-400)', fontFamily: 'var(--font-mono)', padding: '20px 0' }}>
          Cargando...
        </div>
      ) : submissions.length === 0 && !apiError ? (
        <div style={{
          border: '1px dashed var(--gray-200)', borderRadius: 'var(--radius-md)',
          padding: '2rem', textAlign: 'center',
          fontSize: '13px', color: 'var(--gray-400)', fontFamily: 'var(--font-mono)',
        }}>
          Todavía no hay envíos
        </div>
      ) : (
        <div style={{ border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
          {submissions.map((s, i) => {
            const responses = (() => { try { return JSON.parse(s.responses || '{}') } catch { return {} } })()
            const tools = (() => { try { return JSON.parse(s.tools || '{}') } catch { return {} } })()
            const filled = Object.values(responses).filter(v => v?.toString().trim()).length
            const date = s.createdAt ? new Date(s.createdAt).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

            return (
              <div
                key={s.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto auto auto',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '14px 16px',
                  borderBottom: i < submissions.length - 1 ? '1px solid var(--gray-200)' : 'none',
                  background: 'white',
                }}
              >
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 600 }}>{s.nombre}</div>
                  <div style={{ fontSize: '12px', color: 'var(--gray-400)', fontFamily: 'var(--font-mono)' }}>
                    {s.empresa || '—'} · {filled} resp. · {date}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {AREAS.map(area => {
                    const pct = getAreaCompletion(area.id, responses)
                    if (pct === 0) return null
                    return (
                      <span key={area.id} style={{
                        fontSize: '10px', fontFamily: 'var(--font-mono)',
                        padding: '2px 8px', borderRadius: '999px',
                        background: pct === 100 ? '#f0fdf4' : 'var(--gray-100)',
                        color: pct === 100 ? '#16a34a' : 'var(--gray-600)',
                      }}>
                        {area.icon} {pct}%
                      </span>
                    )
                  })}
                </div>
                <button
                  onClick={() => setEditTarget({ id: s.id, nombre: s.nombre, empresa: s.empresa || '' })}
                  style={{
                    padding: '6px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--gray-200)', background: 'white',
                    fontSize: '12px', fontFamily: 'var(--font-mono)',
                    cursor: 'pointer', color: 'var(--negro)',
                    transition: 'all 0.15s',
                  }}
                >
                  Editar
                </button>
                <button
                  onClick={() => setDeleteTarget(s.id)}
                  style={{
                    padding: '6px 14px', borderRadius: 'var(--radius-sm)',
                    border: '1px solid #fecaca', background: '#fef2f2',
                    fontSize: '12px', fontFamily: 'var(--font-mono)',
                    cursor: 'pointer', color: '#dc2626',
                    transition: 'all 0.15s',
                  }}
                >
                  Eliminar
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Edit modal */}
      {editTarget && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(10,10,10,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(4px)',
        }}
          onClick={() => setEditTarget(null)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'white', borderRadius: 'var(--radius-xl)',
              padding: '32px', width: '360px',
              boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
            }}
          >
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px' }}>Editar participante</h3>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--gray-600)', fontFamily: 'var(--font-mono)', marginBottom: '6px', textTransform: 'uppercase' }}>
              Nombre
            </label>
            <input
              type="text"
              value={editTarget.nombre}
              onChange={e => setEditTarget(t => ({ ...t, nombre: e.target.value }))}
              style={{
                width: '100%', padding: '10px 14px', marginBottom: '14px',
                border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-md)',
                fontSize: '14px', outline: 'none',
              }}
            />
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--gray-600)', fontFamily: 'var(--font-mono)', marginBottom: '6px', textTransform: 'uppercase' }}>
              Empresa / Departamento
            </label>
            <input
              type="text"
              value={editTarget.empresa}
              onChange={e => setEditTarget(t => ({ ...t, empresa: e.target.value }))}
              style={{
                width: '100%', padding: '10px 14px', marginBottom: '24px',
                border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-md)',
                fontSize: '14px', outline: 'none',
              }}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleEdit}
                disabled={saving || !editTarget.nombre.trim()}
                style={{
                  flex: 1, padding: '10px',
                  background: 'var(--negro)', color: 'var(--lima)',
                  border: 'none', borderRadius: 'var(--radius-md)',
                  fontSize: '14px', fontWeight: 600, fontFamily: 'var(--font-mono)',
                  cursor: saving ? 'wait' : 'pointer',
                  opacity: saving ? 0.6 : 1,
                }}
              >
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
              <button
                onClick={() => setEditTarget(null)}
                style={{
                  padding: '10px 20px',
                  background: 'white', color: 'var(--gray-600)',
                  border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-md)',
                  fontSize: '14px', cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(10,10,10,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(4px)',
        }}
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'white', borderRadius: 'var(--radius-xl)',
              padding: '32px', width: '340px', textAlign: 'center',
              boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
            }}
          >
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>🗑</div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>¿Eliminar participante?</h3>
            <p style={{ fontSize: '13px', color: 'var(--gray-600)', marginBottom: '24px' }}>
              Esta acción no se puede deshacer. Se eliminarán todas sus respuestas.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleDelete}
                disabled={saving}
                style={{
                  flex: 1, padding: '10px',
                  background: '#dc2626', color: 'white',
                  border: 'none', borderRadius: 'var(--radius-md)',
                  fontSize: '14px', fontWeight: 600,
                  cursor: saving ? 'wait' : 'pointer',
                  opacity: saving ? 0.6 : 1,
                }}
              >
                {saving ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
              <button
                onClick={() => setDeleteTarget(null)}
                style={{
                  padding: '10px 20px',
                  background: 'white', color: 'var(--gray-600)',
                  border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-md)',
                  fontSize: '14px', cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function AnalysisResults({ data }) {
  return (
    <div>
      {data.resumen && (
        <div style={{
          background: 'var(--negro)', color: 'var(--white)',
          borderRadius: 'var(--radius-lg)', padding: '1.5rem',
          marginBottom: '1.5rem',
        }}>
          <div style={{
            fontSize: '11px', fontWeight: 600, letterSpacing: '0.8px',
            textTransform: 'uppercase', color: 'var(--lima)',
            fontFamily: 'var(--font-mono)', marginBottom: '10px',
          }}>
            Diagnóstico general
          </div>
          <p style={{ fontSize: '15px', lineHeight: 1.7, color: 'var(--gray-200)' }}>{data.resumen}</p>
          {data.conclusion && (
            <p style={{
              fontSize: '13px', color: 'var(--lima)', marginTop: '12px',
              fontFamily: 'var(--font-mono)', borderTop: '1px solid #333',
              paddingTop: '12px',
            }}>
              → {data.conclusion}
            </p>
          )}
        </div>
      )}

      {data.problemas?.length > 0 && (
        <div style={{
          border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)',
          padding: '1.5rem', marginBottom: '1.5rem',
        }}>
          <div style={{
            fontSize: '11px', fontWeight: 600, letterSpacing: '0.8px',
            textTransform: 'uppercase', color: 'var(--gray-600)',
            fontFamily: 'var(--font-mono)', marginBottom: '16px',
          }}>
            Problemas detectados por área
          </div>
          {data.problemas.map((p, i) => (
            <div key={i} style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', color: 'var(--negro)' }}>
                {p.area}
              </div>
              {p.puntos?.map((punto, j) => (
                <div key={j} style={{
                  fontSize: '13px', color: 'var(--gray-600)', lineHeight: 1.6,
                  padding: '4px 0 4px 14px',
                  borderLeft: '2px solid var(--gray-200)',
                  marginBottom: '4px',
                }}>
                  {punto}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {data.stack?.length > 0 && (
        <div>
          <div style={{
            fontSize: '11px', fontWeight: 600, letterSpacing: '0.8px',
            textTransform: 'uppercase', color: 'var(--gray-600)',
            fontFamily: 'var(--font-mono)', marginBottom: '14px',
          }}>
            Stack recomendado
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '10px',
          }}>
            {data.stack.map((tool, i) => (
              <div key={i} style={{
                border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-md)',
                padding: '1rem', background: 'white',
              }}>
                <div style={{
                  fontSize: '11px', color: 'var(--gray-400)',
                  fontFamily: 'var(--font-mono)', marginBottom: '4px',
                  textTransform: 'uppercase', letterSpacing: '0.4px',
                }}>
                  {tool.tipo || (tool.areas || []).join(' · ')}
                </div>
                <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>
                  {tool.herramienta}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--gray-600)', lineHeight: 1.5, marginBottom: '10px' }}>
                  {tool.motivo}
                </div>
                <div style={{
                  display: 'inline-block',
                  fontSize: '11px', fontFamily: 'var(--font-mono)',
                  padding: '3px 10px', borderRadius: '999px',
                  background: tool.prioridad === 'alta' ? '#f0fdf4' : '#fefce8',
                  color: tool.prioridad === 'alta' ? '#16a34a' : '#ca8a04',
                }}>
                  {tool.prioridad === 'alta' ? '↑ Prioridad alta' : '→ Prioridad media'}
                </div>
                {tool.areas?.length > 0 && (
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '8px' }}>
                    {tool.areas.map(a => (
                      <span key={a} style={{
                        fontSize: '11px', fontFamily: 'var(--font-mono)',
                        padding: '2px 8px', borderRadius: '999px',
                        background: 'var(--gray-100)', color: 'var(--gray-600)',
                      }}>
                        {a}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
