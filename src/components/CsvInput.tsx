import { useCallback, useRef, useState } from 'react'
import type { ColumnMeta, ParsedCSV } from '../types'
import { classifyColumns, parseCSV } from '../lib/csv'
import { SAMPLE_DATASETS } from '../data/samples'

interface Props {
  onParsed: (csv: ParsedCSV, columns: ColumnMeta[], rawText: string) => void
  onSampleLoad: (sampleId: string, csv: ParsedCSV, columns: ColumnMeta[], rawText: string) => void
}

export function CsvInput({ onParsed, onSampleLoad }: Props) {
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState<ParsedCSV | null>(null)
  const [columns, setColumns] = useState<ColumnMeta[]>([])
  const fileRef = useRef<HTMLInputElement>(null)

  const handle = useCallback(
    (raw: string) => {
      setError(null)
      try {
        const csv = parseCSV(raw)
        const cols = classifyColumns(csv)
        setPreview(csv)
        setColumns(cols)
        onParsed(csv, cols, raw)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unknown parse error')
        setPreview(null)
        setColumns([])
      }
    },
    [onParsed],
  )

  const handleParse = () => handle(text)

  const handleFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      setText(content)
      handle(content)
    }
    reader.readAsText(file)
  }

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [handle],
  )

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const loadSample = (id: string) => {
    const ds = SAMPLE_DATASETS.find((s) => s.id === id)
    if (!ds) return
    setText(ds.csv)
    setError(null)
    try {
      const csv = parseCSV(ds.csv)
      const cols = classifyColumns(csv)
      setPreview(csv)
      setColumns(cols)
      onSampleLoad(id, csv, cols, ds.csv)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load sample')
    }
  }

  return (
    <div className="space-y-4">
      {/* Sample loaders */}
      <div className="flex flex-wrap gap-2">
        <span className="text-xs text-gray-400 self-center">Load sample:</span>
        {SAMPLE_DATASETS.map((ds) => (
          <button
            key={ds.id}
            onClick={() => loadSample(ds.id)}
            className="text-xs px-3 py-1 rounded-full bg-gray-800 hover:bg-gray-700 text-blue-300 border border-gray-700 transition-colors"
          >
            {ds.label}
          </button>
        ))}
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
          dragging
            ? 'border-blue-400 bg-blue-950'
            : 'border-gray-700 hover:border-gray-500 bg-gray-900'
        }`}
      >
        <p className="text-sm text-gray-400">
          Drop a <span className="text-blue-300">.csv</span> file here, or{' '}
          <span className="text-blue-300 underline">click to browse</span>
        </p>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={onFileChange}
        />
      </div>

      {/* Paste area */}
      <div className="space-y-2">
        <label className="text-xs text-gray-400">Or paste CSV below</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && e.ctrlKey) handleParse() }}
          placeholder={'Month,Revenue\nJan,42000\nFeb,38500'}
          rows={8}
          spellCheck={false}
          className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-sm font-mono text-gray-200 focus:outline-none focus:border-blue-500 resize-y"
        />
        <div className="flex items-center gap-3">
          <button
            onClick={handleParse}
            disabled={!text.trim()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg text-sm font-medium transition-colors"
          >
            Parse CSV
          </button>
          <span className="text-xs text-gray-500">or Ctrl+Enter</span>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-950 border border-red-800 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Preview table */}
      {preview && (
        <div className="space-y-3">
          {/* Column type badges */}
          <div className="flex flex-wrap gap-2">
            {columns.map((col) => (
              <span
                key={col.name}
                className={`text-xs px-2 py-0.5 rounded-full border ${
                  col.type === 'numeric'
                    ? 'bg-emerald-950 border-emerald-800 text-emerald-300'
                    : col.type === 'date'
                      ? 'bg-purple-950 border-purple-800 text-purple-300'
                      : 'bg-gray-800 border-gray-700 text-gray-300'
                }`}
              >
                {col.name}
                <span className="ml-1 opacity-60">({col.type})</span>
              </span>
            ))}
          </div>

          {/* Preview table */}
          <div className="overflow-x-auto rounded-lg border border-gray-800">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-800">
                  {preview.headers.map((h) => (
                    <th key={h} className="px-3 py-2 text-left text-gray-300 font-medium whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.rows.slice(0, 5).map((row, i) => (
                  <tr key={i} className="border-t border-gray-800 hover:bg-gray-900">
                    {preview.headers.map((h) => (
                      <td key={h} className="px-3 py-1.5 text-gray-400 whitespace-nowrap">
                        {row[h] ?? ''}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.rows.length > 5 && (
              <p className="px-3 py-2 text-xs text-gray-500 border-t border-gray-800">
                +{preview.rows.length - 5} more rows
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
