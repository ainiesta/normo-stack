import { Redis } from '@upstash/redis'

function getRedis() {
  return new Redis({
    url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
  })
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()

  const hasRedis = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL) &&
                   (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN)
  if (!hasRedis) {
    return res.status(500).json({ error: 'Redis not configured' })
  }

  const redis = getRedis()

  if (req.method === 'GET') {
    // List all submissions ordered by date desc
    const ids = await redis.zrange('submissions:index', 0, -1, { rev: true })
    if (!ids || ids.length === 0) return res.json([])

    const submissions = await Promise.all(
      ids.map(id => redis.hgetall(`submission:${id}`))
    )
    return res.json(submissions.filter(Boolean))
  }

  if (req.method === 'POST') {
    const { nombre, empresa, responses, tools } = req.body
    if (!nombre?.trim()) return res.status(400).json({ error: 'nombre requerido' })

    const id = uid()
    const now = new Date().toISOString()
    const submission = {
      id,
      nombre: nombre.trim(),
      empresa: empresa?.trim() || '',
      responses: JSON.stringify(responses || {}),
      tools: JSON.stringify(tools || {}),
      createdAt: now,
      updatedAt: now,
    }

    await redis.hset(`submission:${id}`, submission)
    await redis.zadd('submissions:index', { score: Date.now(), member: id })

    return res.status(201).json({ id })
  }

  res.status(405).end()
}
