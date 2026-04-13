import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'normo_stack_data'

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : { responses: {}, tools: {}, submitter: { nombre: '', empresa: '' } }
  } catch {
    return { responses: {}, tools: {}, submitter: { nombre: '', empresa: '' } }
  }
}

export function useStorage() {
  const [data, setData] = useState(loadData)

  const saveResponse = useCallback((qId, value) => {
    setData(prev => {
      const next = { ...prev, responses: { ...prev.responses, [qId]: value } }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const toggleTool = useCallback((areaId, tool) => {
    setData(prev => {
      const current = prev.tools[areaId] || []
      const next = current.includes(tool)
        ? current.filter(t => t !== tool)
        : [...current, tool]
      const nextData = { ...prev, tools: { ...prev.tools, [areaId]: next } }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData))
      return nextData
    })
  }, [])

  const saveSubmitter = useCallback((nombre, empresa) => {
    setData(prev => {
      const next = { ...prev, submitter: { nombre, empresa } }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const clearArea = useCallback((areaId, area) => {
    setData(prev => {
      const nextResponses = { ...prev.responses }
      area.sections.forEach(s => s.questions.forEach(q => {
        delete nextResponses[q.id]
      }))
      const nextData = { ...prev, responses: nextResponses, tools: { ...prev.tools, [areaId]: [] } }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData))
      return nextData
    })
  }, [])

  return { responses: data.responses, tools: data.tools, submitter: data.submitter || { nombre: '', empresa: '' }, saveResponse, toggleTool, clearArea, saveSubmitter }
}
