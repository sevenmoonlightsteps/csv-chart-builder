import type { ChartConfig } from '../types'

const KEY = 'config'

export function encodeConfig(config: ChartConfig): void {
  try {
    const encoded = btoa(JSON.stringify(config))
    window.location.hash = `${KEY}=${encoded}`
  } catch {
    // ignore encode errors
  }
}

export function decodeConfig(): ChartConfig | null {
  try {
    const hash = window.location.hash.replace(/^#/, '')
    const params = new URLSearchParams(hash)
    const raw = params.get(KEY)
    if (!raw) return null
    const parsed = JSON.parse(atob(raw)) as ChartConfig
    // minimal shape check
    if (
      typeof parsed.chartType === 'string' &&
      typeof parsed.xColumn === 'string' &&
      typeof parsed.yColumn === 'string'
    ) {
      return parsed
    }
    return null
  } catch {
    return null
  }
}
