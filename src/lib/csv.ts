import Papa from 'papaparse'
import type { ColumnMeta, ColumnType, ParsedCSV } from '../types'

/** Parse CSV text using papaparse in header mode. */
export function parseCSV(text: string): ParsedCSV {
  const result = Papa.parse<Record<string, string>>(text.trim(), {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  })

  if (result.errors.length > 0 && result.data.length === 0) {
    throw new Error(result.errors[0]?.message ?? 'Failed to parse CSV')
  }

  const headers = result.meta.fields ?? []
  if (headers.length === 0) {
    throw new Error('No columns detected - check your CSV has a header row')
  }

  return { headers, rows: result.data }
}

/**
 * Classify columns by inspecting values.
 * - numeric: >80% of non-empty values parse as finite float
 * - date: >80% of non-empty values parse as valid Date (and are not purely numeric)
 * - categorical: everything else
 */
export function classifyColumns(csv: ParsedCSV): ColumnMeta[] {
  return csv.headers.map((name) => {
    const values = csv.rows
      .map((row) => (row[name] ?? '').trim())
      .filter((v) => v !== '')

    const total = values.length
    if (total === 0) {
      return { name, type: 'categorical' as ColumnType, sample: [] }
    }

    const numericCount = values.filter((v) => {
      const n = Number(v)
      return !isNaN(n) && isFinite(n)
    }).length

    if (numericCount / total > 0.8) {
      return { name, type: 'numeric' as ColumnType, sample: values.slice(0, 5) }
    }

    // Date: non-numeric but parseable date strings
    const dateCount = values.filter((v) => {
      if (!isNaN(Number(v))) return false // already classified as numeric above
      const d = new Date(v)
      return !isNaN(d.getTime())
    }).length

    const type: ColumnType = dateCount / total > 0.8 ? 'date' : 'categorical'
    return { name, type, sample: values.slice(0, 5) }
  })
}
