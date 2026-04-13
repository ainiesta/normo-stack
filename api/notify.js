import { Resend } from 'resend'

const AREAS = [
  { id: 'producto', name: 'Producto & Dev', icon: '⚙' },
  { id: 'marketing', name: 'Marketing', icon: '📣' },
  { id: 'ventas', name: 'Ventas', icon: '💼' },
  { id: 'operaciones', name: 'Operaciones', icon: '🗂' },
  { id: 'direccion', name: 'Dirección', icon: '🧭' },
]

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const { responses, tools, areaName } = req.body

  if (!process.env.RESEND_API_KEY || (!process.env.NOTIFY_EMAIL && !process.env.NOTUFY_EMAIL)) {
    return res.status(500).json({ error: 'Missing env vars' })
  }

  const resend = new Resend(process.env.RESEND_API_KEY)

  // Build summary
  const filledCount = Object.values(responses || {}).filter(v =>
    v !== null && v !== undefined && v.toString().trim() !== ''
  ).length

  const toolsSummary = Object.entries(tools || {})
    .filter(([, list]) => list.length > 0)
    .map(([areaId, list]) => {
      const area = AREAS.find(a => a.id === areaId)
      return `<li><strong>${area ? area.name : areaId}:</strong> ${list.join(', ')}</li>`
    }).join('')

  const responsesHtml = Object.entries(responses || {})
    .filter(([, v]) => v !== null && v !== undefined && v.toString().trim() !== '')
    .map(([id, val]) => `<tr><td style="padding:6px 12px;color:#666;font-size:13px;">${id}</td><td style="padding:6px 12px;font-size:13px;">${val}</td></tr>`)
    .join('')

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
      <div style="background:#1F1F1F;color:#C0FF00;padding:20px 24px;border-radius:8px;margin-bottom:24px;">
        <h1 style="margin:0;font-size:20px;font-weight:700;">NORMO Stack — Nuevo diagnóstico</h1>
        <p style="margin:6px 0 0;opacity:0.7;font-size:13px;">Alguien ha guardado respuestas${areaName ? ` en el área de ${areaName}` : ''}</p>
      </div>

      <p style="font-size:14px;color:#444;margin-bottom:20px;">
        Se han rellenado <strong>${filledCount} respuestas</strong> en total.
      </p>

      ${toolsSummary ? `
      <h3 style="font-size:14px;font-weight:600;color:#1F1F1F;margin-bottom:8px;">Herramientas seleccionadas</h3>
      <ul style="font-size:13px;color:#444;margin-bottom:20px;">${toolsSummary}</ul>
      ` : ''}

      ${responsesHtml ? `
      <h3 style="font-size:14px;font-weight:600;color:#1F1F1F;margin-bottom:8px;">Respuestas</h3>
      <table style="width:100%;border-collapse:collapse;border:1px solid #eee;border-radius:6px;">
        <tbody>${responsesHtml}</tbody>
      </table>
      ` : ''}

      <p style="font-size:11px;color:#aaa;margin-top:32px;">normo-stack.vercel.app</p>
    </div>
  `

  try {
    await resend.emails.send({
      from: 'NORMO Stack <onboarding@resend.dev>',
      to: process.env.NOTIFY_EMAIL || process.env.NOTUFY_EMAIL,
      subject: `Nuevo diagnóstico NORMO Stack${areaName ? ` — ${areaName}` : ''}`,
      html,
    })
    res.status(200).json({ ok: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Email failed' })
  }
}
