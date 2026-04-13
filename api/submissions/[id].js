import { Redis } from '@upstash/redis'

function getRedis() {
  return new Redis({
    url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
  })
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()

  const hasRedis = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL) &&
                   (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN)
  if (!hasRedis) {
    return res.status(500).json({ error: 'Redis not configured' })
  }

  const { id } = req.query
  const redis = getRedis()

  if (req.method === 'PUT') {
    const existing = await redis.hgetall(`submission:${id}`)
    if (!existing) return res.status(404).json({ error: 'Not found' })

    const { nombre, empresa } = req.body
    if (!nombre?.trim()) return res.status(400).json({ error: 'nombre requerido' })

    await redis.hset(`submission:${id}`, {
      nombre: nombre.trim(),
      empresa: empresa?.trim() || '',
      updatedAt: new Date().toISOString(),
    })

    return res.json({ ok: true })
  }

  if (req.method === 'DELETE') {
    await redis.del(`submission:${id}`)
    await redis.zrem('submissions:index', id)
    return res.json({ ok: true })
  }

  res.status(405).end()
}
