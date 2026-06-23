import { useState } from 'react'
import type { ColumnMeta, ParsedCSV, ChartType } from './types'
import { CsvInput } from './components/CsvInput'
import { ChartBuilder } from './components/ChartBuilder'
import { SAMPLE_DATASETS } from './data/samples'
import { decodeConfig } from './lib/urlState'

interface ChartInitConfig {
  chartType: ChartType
  xColumn: string
  yColumn: string
  colorSchemeId?: string
}

interface AppState {
  csv: ParsedCSV
  columns: ColumnMeta[]
  initConfig?: ChartInitConfig
}

export default function App() {
  const [state, setState] = useState<AppState | null>(null)

  // URL config is applied when a CSV is loaded and its columns match the stored config.
  // lazy: full hash restore (CSV + config) would need localStorage or fragment compression;
  // upgrade trigger: add "share" button that writes CSV+config to localStorage keyed by hash.
  const urlConfig = decodeConfig()

  const handleParsed = (csv: ParsedCSV, columns: ColumnMeta[]) => {
    const initConfig =
      urlConfig &&
      csv.headers.includes(urlConfig.xColumn) &&
      csv.headers.includes(urlConfig.yColumn)
        ? urlConfig
        : undefined
    setState({ csv, columns, initConfig })
  }

  const handleSampleLoad = (
    sampleId: string,
    csv: ParsedCSV,
    cols: ColumnMeta[],
  ) => {
    const ds = SAMPLE_DATASETS.find((s) => s.id === sampleId)
    setState({
      csv,
      columns: cols,
      initConfig: ds
        ? {
            chartType: ds.defaultConfig.chartType,
            xColumn: ds.defaultConfig.xColumn,
            yColumn: ds.defaultConfig.yColumn,
          }
        : undefined,
    })
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <header className="border-b border-gray-800 bg-gray-900 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <svg viewBox="0 0 32 32" className="w-8 h-8 flex-shrink-0">
            <rect width="32" height="32" rx="6" fill="#1e293b"/>
            <rect x="6" y="18" width="5" height="8" fill="#60a5fa"/>
            <rect x="13" y="12" width="5" height="14" fill="#34d399"/>
            <rect x="20" y="8" width="5" height="18" fill="#a78bfa"/>
          </svg>
          <div>
            <h1 className="text-lg font-semibold leading-tight">CSV Chart Builder</h1>
            <p className="text-xs text-gray-400">Paste CSV, pick a chart, export PNG/SVG. No backend.</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <section className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h2 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wider">
            1. Load Data
          </h2>
          <CsvInput onParsed={handleParsed} onSampleLoad={handleSampleLoad} />
        </section>

        {state ? (
          <section className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <h2 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wider">
              2. Configure Chart
            </h2>
            <ChartBuilder
              csv={state.csv}
              columns={state.columns}
              initialConfig={state.initConfig}
            />
          </section>
        ) : (
          <div className="rounded-xl border border-dashed border-gray-800 p-10 text-center text-gray-600 text-sm">
            Load or paste CSV data above to start building your chart
          </div>
        )}
      </main>

      <footer className="border-t border-gray-800 mt-12 py-4 text-center text-xs text-gray-600">
        CSV Chart Builder - client-side only, no data leaves your browser
      </footer>
    </div>
  )
}
