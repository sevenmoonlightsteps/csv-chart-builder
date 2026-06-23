export type ColumnType = 'numeric' | 'date' | 'categorical'

export interface ColumnMeta {
  name: string
  type: ColumnType
  sample: string[]
}

export interface ParsedCSV {
  headers: string[]
  rows: Record<string, string>[]
}

export type ChartType = 'bar' | 'line' | 'pie' | 'scatter'

export interface ColorScheme {
  id: string
  label: string
  colors: string[]
}

export interface ChartConfig {
  chartType: ChartType
  xColumn: string
  yColumn: string
  colorSchemeId: string
}
