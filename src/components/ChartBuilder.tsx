import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js'
import type { ChartData, ChartOptions } from 'chart.js'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Bar, Line, Pie, Scatter } from 'react-chartjs-2'
import type { ColumnMeta, ChartType, ParsedCSV } from '../types'
import { COLOR_SCHEMES, buildChartConfig } from '../lib/chartConfig'
import { encodeConfig } from '../lib/urlState'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Filler,
  Title,
  Tooltip,
  Legend,
)

interface Props {
  csv: ParsedCSV
  columns: ColumnMeta[]
  initialConfig?: {
    chartType: ChartType
    xColumn: string
    yColumn: string
    colorSchemeId?: string
  }
}

const CHART_TYPES: { value: ChartType; label: string }[] = [
  { value: 'bar', label: 'Bar' },
  { value: 'line', label: 'Line' },
  { value: 'pie', label: 'Pie' },
  { value: 'scatter', label: 'Scatter' },
]

export function ChartBuilder({ csv, columns, initialConfig }: Props) {
  // We keep a single ref typed to the broadest ChartJS generic and use .current imperatively
  const chartRef = useRef<ChartJS | null>(null)

  const numericCols = columns.filter((c) => c.type === 'numeric').map((c) => c.name)
  const categoricalCols = columns
    .filter((c) => c.type === 'categorical' || c.type === 'date')
    .map((c) => c.name)

  const [chartType, setChartType] = useState<ChartType>(initialConfig?.chartType ?? 'bar')
  const [xColumn, setXColumn] = useState<string>(
    initialConfig?.xColumn ?? categoricalCols[0] ?? columns[0]?.name ?? '',
  )
  const [yColumn, setYColumn] = useState<string>(
    initialConfig?.yColumn ?? numericCols[0] ?? '',
  )
  const [colorSchemeId, setColorSchemeId] = useState(initialConfig?.colorSchemeId ?? 'default')

  useEffect(() => {
    if (initialConfig) {
      setChartType(initialConfig.chartType)
      setXColumn(initialConfig.xColumn)
      setYColumn(initialConfig.yColumn)
      setColorSchemeId(initialConfig.colorSchemeId ?? 'default')
    } else {
      const numCols = columns.filter((c) => c.type === 'numeric').map((c) => c.name)
      const catCols = columns.filter((c) => c.type !== 'numeric').map((c) => c.name)
      setXColumn(catCols[0] ?? columns[0]?.name ?? '')
      setYColumn(numCols[0] ?? '')
    }
  }, [csv, columns, initialConfig])

  useEffect(() => {
    if (xColumn && yColumn) {
      encodeConfig({ chartType, xColumn, yColumn, colorSchemeId })
    }
  }, [chartType, xColumn, yColumn, colorSchemeId])

  const validXCols = chartType === 'scatter' ? numericCols : [...categoricalCols, ...numericCols]
  const validYCols = numericCols

  const validationError = (() => {
    if (!xColumn) return 'Select an X-axis column'
    if (!yColumn) return 'Select a Y-axis column'
    if (chartType === 'scatter' && numericCols.length < 2)
      return 'Scatter chart requires at least 2 numeric columns'
    if (chartType === 'scatter' && xColumn === yColumn)
      return 'X and Y columns must be different for scatter'
    return null
  })()

  const built =
    validationError ? null : buildChartConfig(csv, { chartType, xColumn, yColumn, colorSchemeId })

  const downloadPng = useCallback(() => {
    const chart = chartRef.current
    if (!chart) return
    const url = chart.toBase64Image('image/png', 1.0)
    const a = document.createElement('a')
    a.href = url
    a.download = 'chart.png'
    a.click()
  }, [])

  const downloadSvg = useCallback(() => {
    const chart = chartRef.current
    if (!chart) return
    const canvas = chart.canvas
    const pngData = chart.toBase64Image('image/png', 1.0)
    const w = canvas.width
    const h = canvas.height
    const svg = [
      `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}">`,
      `  <image href="${pngData}" width="${w}" height="${h}"/>`,
      `</svg>`,
    ].join('\n')
    const blob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'chart.svg'
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  // Each chart component gets its own properly-typed props.
  // The data from buildChartConfig is structurally correct; we cast through unknown
  // to satisfy the per-chart-type generics in react-chartjs-2.
  // react-chartjs-2 ref callback receives ChartJSOrUndefined (Chart | undefined | null).
  // We cast through unknown to avoid the undefined/null mismatch in ForwardedRef generics.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const setRef = (c: any) => { chartRef.current = c ?? null }

  const renderChart = () => {
    if (!built) return null
    const { data, options } = built
    const style = { maxHeight: '400px' }
    switch (chartType) {
      case 'bar':
        return (
          <Bar
            ref={setRef}
            data={data as unknown as ChartData<'bar'>}
            options={options as ChartOptions<'bar'>}
            style={style}
          />
        )
      case 'line':
        return (
          <Line
            ref={setRef}
            data={data as unknown as ChartData<'line'>}
            options={options as ChartOptions<'line'>}
            style={style}
          />
        )
      case 'pie':
        return (
          <Pie
            ref={setRef}
            data={data as unknown as ChartData<'pie'>}
            options={options as ChartOptions<'pie'>}
            style={style}
          />
        )
      case 'scatter':
        return (
          <Scatter
            ref={setRef}
            data={data as unknown as ChartData<'scatter'>}
            options={options as ChartOptions<'scatter'>}
            style={style}
          />
        )
    }
  }

  const isReady = !validationError && built !== null

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {/* Chart type */}
        <div className="space-y-1">
          <label className="text-xs text-gray-400">Chart type</label>
          <div className="flex flex-wrap gap-1">
            {CHART_TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => setChartType(t.value)}
                className={`px-3 py-1 text-xs rounded-lg border transition-colors ${
                  chartType === t.value
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* X axis */}
        <div className="space-y-1">
          <label className="text-xs text-gray-400">
            {chartType === 'scatter' ? 'X axis (numeric)' : 'X axis / Labels'}
          </label>
          <select
            value={xColumn}
            onChange={(e) => setXColumn(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
          >
            {validXCols.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Y axis */}
        <div className="space-y-1">
          <label className="text-xs text-gray-400">Y axis (numeric)</label>
          <select
            value={yColumn}
            onChange={(e) => setYColumn(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
          >
            {validYCols.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Color scheme */}
        <div className="space-y-1">
          <label className="text-xs text-gray-400">Color scheme</label>
          <select
            value={colorSchemeId}
            onChange={(e) => setColorSchemeId(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
          >
            {COLOR_SCHEMES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Validation error */}
      {validationError && (
        <div className="rounded-lg bg-amber-950 border border-amber-800 p-3 text-sm text-amber-300">
          {validationError}
        </div>
      )}

      {/* Chart canvas */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 min-h-[300px] flex items-center justify-center">
        {!isReady ? (
          <p className="text-gray-500 text-sm">Configure axes above to render chart</p>
        ) : (
          <div className="w-full h-[400px]">{renderChart()}</div>
        )}
      </div>

      {/* Export */}
      <div className="flex gap-3">
        <button
          onClick={downloadPng}
          disabled={!isReady}
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg text-sm font-medium transition-colors"
        >
          Download PNG
        </button>
        <button
          onClick={downloadSvg}
          disabled={!isReady}
          className="px-4 py-2 bg-purple-700 hover:bg-purple-600 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg text-sm font-medium transition-colors"
        >
          Download SVG
        </button>
        <span className="text-xs text-gray-500 self-center">
          {isReady ? 'Chart ready' : 'Complete configuration to export'}
        </span>
      </div>
    </div>
  )
}
