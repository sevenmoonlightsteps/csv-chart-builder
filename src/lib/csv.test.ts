import { describe, expect, it } from 'vitest'
import { classifyColumns, parseCSV } from './csv'

// ---- parseCSV ----

describe('parseCSV', () => {
  it('extracts headers and rows', () => {
    const result = parseCSV('Name,Age\nAlice,30\nBob,25')
    expect(result.headers).toEqual(['Name', 'Age'])
    expect(result.rows).toHaveLength(2)
    expect(result.rows[0]).toEqual({ Name: 'Alice', Age: '30' })
  })

  it('handles quoted fields containing commas', () => {
    const result = parseCSV('Name,City\n"Smith, John",Montreal\nJane,Toronto')
    expect(result.rows[0]?.Name).toBe('Smith, John')
  })

  it('trims leading/trailing whitespace from headers', () => {
    const result = parseCSV(' Month , Revenue \nJan,100')
    expect(result.headers).toEqual(['Month', 'Revenue'])
  })

  it('skips empty lines', () => {
    const result = parseCSV('A,B\n1,2\n\n3,4\n')
    expect(result.rows).toHaveLength(2)
  })

  it('throws on empty input', () => {
    expect(() => parseCSV('')).toThrow()
  })

  it('handles Windows line endings (CRLF)', () => {
    const result = parseCSV('Month,Revenue\r\nJan,100\r\nFeb,200')
    expect(result.rows).toHaveLength(2)
    expect(result.rows[0]?.Month).toBe('Jan')
  })

  it('handles multi-column CSV', () => {
    const csv = 'A,B,C\n1,2,3\n4,5,6\n7,8,9'
    const result = parseCSV(csv)
    expect(result.headers).toHaveLength(3)
    expect(result.rows).toHaveLength(3)
  })
})

// ---- classifyColumns ----

describe('classifyColumns', () => {
  it('classifies all-numeric column as numeric', () => {
    const csv = parseCSV('Value\n10\n20\n30\n40')
    const cols = classifyColumns(csv)
    expect(cols[0]?.type).toBe('numeric')
  })

  it('classifies all-string column as categorical', () => {
    const csv = parseCSV('City\nMontreal\nToronto\nVancouver')
    const cols = classifyColumns(csv)
    expect(cols[0]?.type).toBe('categorical')
  })

  it('applies >80% numeric threshold correctly', () => {
    // 5/6 = 83% numeric -> numeric
    const csv = parseCSV('Val\n1\n2\n3\n4\n5\nabc')
    const cols = classifyColumns(csv)
    expect(cols[0]?.type).toBe('numeric')
  })

  it('falls to categorical when <=80% numeric', () => {
    // 3/5 = 60% numeric -> categorical (not >80%)
    const csv = parseCSV('Val\n1\n2\n3\nabc\ndef')
    const cols = classifyColumns(csv)
    expect(cols[0]?.type).toBe('categorical')
  })

  it('classifies date-like column as date', () => {
    const csv = parseCSV('Date\n2024-01-01\n2024-02-01\n2024-03-01\n2024-04-01')
    const cols = classifyColumns(csv)
    expect(cols[0]?.type).toBe('date')
  })

  it('classifies mixed 3-column CSV correctly', () => {
    const csv = parseCSV('Month,Revenue,Category\nJan,42000,A\nFeb,38500,B\nMar,51200,C')
    const cols = classifyColumns(csv)
    const byName = Object.fromEntries(cols.map((c) => [c.name, c.type]))
    expect(byName['Month']).toBe('categorical')
    expect(byName['Revenue']).toBe('numeric')
    expect(byName['Category']).toBe('categorical')
  })

  it('includes sample values in result', () => {
    const csv = parseCSV('Score\n10\n20\n30')
    const cols = classifyColumns(csv)
    expect(cols[0]?.sample).toEqual(['10', '20', '30'])
  })

  it('handles column with all empty values', () => {
    const csv = parseCSV('A,B\n,1\n,2')
    const cols = classifyColumns(csv)
    expect(cols[0]?.type).toBe('categorical') // empty -> categorical fallback
  })

  it('handles floats with decimal points', () => {
    const csv = parseCSV('Price\n1.99\n2.50\n0.75')
    const cols = classifyColumns(csv)
    expect(cols[0]?.type).toBe('numeric')
  })

  it('handles negative numbers', () => {
    const csv = parseCSV('Delta\n-10\n-20\n30')
    const cols = classifyColumns(csv)
    expect(cols[0]?.type).toBe('numeric')
  })
})
