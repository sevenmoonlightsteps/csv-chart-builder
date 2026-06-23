import { describe, expect, it } from 'vitest'
import { buildChartConfig, getScheme, COLOR_SCHEMES } from './chartConfig'
import type { ParsedCSV, ChartConfig } from '../types'

const SALES_CSV: ParsedCSV = {
  headers: ['Month', 'Revenue', 'Units'],
  rows: [
    { Month: 'Jan', Revenue: '42000', Units: '210' },
    { Month: 'Feb', Revenue: '38500', Units: '193' },
    { Month: 'Mar', Revenue: '51200', Units: '256' },
  ],
}

const SCATTER_CSV: ParsedCSV = {
  headers: ['X', 'Y'],
  rows: [
    { X: '1', Y: '2' },
    { X: '3', Y: '4' },
    { X: '5', Y: '6' },
  ],
}

// ---- getScheme ----

describe('getScheme', () => {
  it('returns the named scheme', () => {
    const s = getScheme('sunset')
    expect(s.id).toBe('sunset')
  })

  it('falls back to default for unknown id', () => {
    const s = getScheme('nonexistent')
    expect(s.id).toBe('default')
  })

  it('all schemes have at least 4 colors', () => {
    COLOR_SCHEMES.forEach((s) => {
      expect(s.colors.length).toBeGreaterThanOrEqual(4)
    })
  })
})

// ---- buildChartConfig - bar ----

describe('buildChartConfig - bar', () => {
  const config: ChartConfig = {
    chartType: 'bar',
    xColumn: 'Month',
    yColumn: 'Revenue',
    colorSchemeId: 'default',
  }

  it('produces labels from x column', () => {
    const { data } = buildChartConfig(SALES_CSV, config)
    expect(data.labels).toEqual(['Jan', 'Feb', 'Mar'])
  })

  it('produces numeric values from y column', () => {
    const { data } = buildChartConfig(SALES_CSV, config)
    expect(data.datasets[0]?.data).toEqual([42000, 38500, 51200])
  })

  it('sets dataset label to y column name', () => {
    const { data } = buildChartConfig(SALES_CSV, config)
    expect(data.datasets[0]?.label).toBe('Revenue')
  })

  it('includes responsive option', () => {
    const { options } = buildChartConfig(SALES_CSV, config)
    expect((options as Record<string, unknown>).responsive).toBe(true)
  })
})

// ---- buildChartConfig - line ----

describe('buildChartConfig - line', () => {
  const config: ChartConfig = {
    chartType: 'line',
    xColumn: 'Month',
    yColumn: 'Units',
    colorSchemeId: 'sunset',
  }

  it('produces correct data values', () => {
    const { data } = buildChartConfig(SALES_CSV, config)
    expect(data.datasets[0]?.data).toEqual([210, 193, 256])
  })

  it('has fill property set', () => {
    const { data } = buildChartConfig(SALES_CSV, config)
    expect((data.datasets[0] as unknown as Record<string, unknown>).fill).toBe(true)
  })
})

// ---- buildChartConfig - pie ----

describe('buildChartConfig - pie', () => {
  const pieCsv: ParsedCSV = {
    headers: ['Company', 'Share'],
    rows: [
      { Company: 'Alpha', Share: '34.2' },
      { Company: 'Beta', Share: '22.8' },
      { Company: 'Gamma', Share: '18.5' },
    ],
  }

  const config: ChartConfig = {
    chartType: 'pie',
    xColumn: 'Company',
    yColumn: 'Share',
    colorSchemeId: 'default',
  }

  it('produces labels from x column', () => {
    const { data } = buildChartConfig(pieCsv, config)
    expect(data.labels).toEqual(['Alpha', 'Beta', 'Gamma'])
  })

  it('produces correct numeric values', () => {
    const { data } = buildChartConfig(pieCsv, config)
    expect(data.datasets[0]?.data).toEqual([34.2, 22.8, 18.5])
  })

  it('assigns multiple background colors', () => {
    const { data } = buildChartConfig(pieCsv, config)
    const ds = data.datasets[0] as unknown as Record<string, unknown>
    const bg = ds.backgroundColor as string[]
    expect(Array.isArray(bg)).toBe(true)
    expect(bg.length).toBeGreaterThanOrEqual(3)
  })
})

// ---- buildChartConfig - scatter ----

describe('buildChartConfig - scatter', () => {
  const config: ChartConfig = {
    chartType: 'scatter',
    xColumn: 'X',
    yColumn: 'Y',
    colorSchemeId: 'neon',
  }

  it('produces {x, y} point objects', () => {
    const { data } = buildChartConfig(SCATTER_CSV, config)
    expect(data.datasets[0]?.data).toEqual([
      { x: 1, y: 2 },
      { x: 3, y: 4 },
      { x: 5, y: 6 },
    ])
  })

  it('filters out non-numeric rows', () => {
    const csv: ParsedCSV = {
      headers: ['X', 'Y'],
      rows: [
        { X: '1', Y: 'abc' },
        { X: '2', Y: '3' },
        { X: 'bad', Y: '5' },
      ],
    }
    const { data } = buildChartConfig(csv, config)
    expect(data.datasets[0]?.data).toEqual([{ x: 2, y: 3 }])
  })

  it('uses linear scale for x axis', () => {
    const { options } = buildChartConfig(SCATTER_CSV, config)
    const scales = (options as Record<string, unknown>).scales as Record<string, Record<string, unknown>>
    expect(scales?.['x']?.['type']).toBe('linear')
  })

  it('includes axis title text from column names', () => {
    const { options } = buildChartConfig(SCATTER_CSV, config)
    const scales = (options as Record<string, unknown>).scales as Record<string, Record<string, unknown>>
    const xTitle = scales?.['x']?.['title'] as Record<string, unknown>
    expect(xTitle?.['text']).toBe('X')
  })
})

// ---- non-numeric y values fallback to 0 ----

describe('buildChartConfig - non-numeric y fallback', () => {
  it('converts non-numeric y values to 0', () => {
    const csv: ParsedCSV = {
      headers: ['Label', 'Value'],
      rows: [
        { Label: 'A', Value: '10' },
        { Label: 'B', Value: 'n/a' },
        { Label: 'C', Value: '30' },
      ],
    }
    const { data } = buildChartConfig(csv, {
      chartType: 'bar',
      xColumn: 'Label',
      yColumn: 'Value',
      colorSchemeId: 'default',
    })
    expect(data.datasets[0]?.data).toEqual([10, 0, 30])
  })
})
