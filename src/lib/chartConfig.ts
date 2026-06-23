import type { ChartData, ChartOptions } from 'chart.js'
import type { ChartConfig, ColorScheme, ParsedCSV } from '../types'

export const COLOR_SCHEMES: ColorScheme[] = [
  {
    id: 'default',
    label: 'Ocean',
    colors: ['#60a5fa', '#34d399', '#a78bfa', '#f472b6', '#fb923c', '#facc15'],
  },
  {
    id: 'sunset',
    label: 'Sunset',
    colors: ['#f87171', '#fb923c', '#fbbf24', '#a3e635', '#34d399', '#22d3ee'],
  },
  {
    id: 'mono',
    label: 'Mono',
    colors: ['#f8fafc', '#cbd5e1', '#94a3b8', '#64748b', '#475569', '#334155'],
  },
  {
    id: 'neon',
    label: 'Neon',
    colors: ['#00ff87', '#00e5ff', '#ff00e5', '#ffee00', '#ff5500', '#7c00ff'],
  },
  {
    id: 'pastel',
    label: 'Pastel',
    colors: ['#bfdbfe', '#bbf7d0', '#ddd6fe', '#fbcfe8', '#fed7aa', '#fef08a'],
  },
]

export function getScheme(id: string): ColorScheme {
  return COLOR_SCHEMES.find((s) => s.id === id) ?? COLOR_SCHEMES[0]!
}

/** Build Chart.js data + options from the parsed CSV and user config. */
export function buildChartConfig(
  csv: ParsedCSV,
  config: ChartConfig,
): { data: ChartData; options: ChartOptions } {
  const { chartType, xColumn, yColumn, colorSchemeId } = config
  const scheme = getScheme(colorSchemeId)

  if (chartType === 'scatter') {
    return buildScatter(csv, xColumn, yColumn, scheme)
  }
  if (chartType === 'pie') {
    return buildPie(csv, xColumn, yColumn, scheme)
  }
  return buildBarOrLine(csv, xColumn, yColumn, chartType, scheme)
}

function buildBarOrLine(
  csv: ParsedCSV,
  xCol: string,
  yCol: string,
  chartType: 'bar' | 'line',
  scheme: ColorScheme,
): { data: ChartData; options: ChartOptions } {
  const labels = csv.rows.map((r) => r[xCol] ?? '')
  const values = csv.rows.map((r) => {
    const v = parseFloat(r[yCol] ?? '')
    return isNaN(v) ? 0 : v
  })

  const color = scheme.colors[0] ?? '#60a5fa'

  const data: ChartData = {
    labels,
    datasets: [
      {
        label: yCol,
        data: values,
        backgroundColor:
          chartType === 'bar' ? scheme.colors.slice(0, labels.length) : color + '33',
        borderColor: color,
        borderWidth: 2,
        fill: chartType === 'line',
        tension: 0.3,
      },
    ],
  }

  const options: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#e2e8f0' } },
    },
    scales: {
      x: {
        ticks: { color: '#94a3b8' },
        grid: { color: '#1e293b' },
      },
      y: {
        ticks: { color: '#94a3b8' },
        grid: { color: '#1e293b' },
      },
    },
  }

  return { data, options }
}

function buildPie(
  csv: ParsedCSV,
  xCol: string,
  yCol: string,
  scheme: ColorScheme,
): { data: ChartData; options: ChartOptions } {
  const labels = csv.rows.map((r) => r[xCol] ?? '')
  const values = csv.rows.map((r) => {
    const v = parseFloat(r[yCol] ?? '')
    return isNaN(v) ? 0 : v
  })

  const data: ChartData = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: scheme.colors,
        borderColor: '#0f172a',
        borderWidth: 2,
      },
    ],
  }

  const options: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: { color: '#e2e8f0' },
      },
    },
  }

  return { data, options }
}

function buildScatter(
  csv: ParsedCSV,
  xCol: string,
  yCol: string,
  scheme: ColorScheme,
): { data: ChartData; options: ChartOptions } {
  const points = csv.rows
    .map((r) => ({
      x: parseFloat(r[xCol] ?? ''),
      y: parseFloat(r[yCol] ?? ''),
    }))
    .filter((p) => !isNaN(p.x) && !isNaN(p.y))

  const color = scheme.colors[0] ?? '#60a5fa'

  const data: ChartData = {
    datasets: [
      {
        label: `${xCol} vs ${yCol}`,
        data: points,
        backgroundColor: color + 'bb',
        borderColor: color,
        borderWidth: 1,
      },
    ],
  }

  const options: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#e2e8f0' } },
    },
    scales: {
      x: {
        type: 'linear',
        ticks: { color: '#94a3b8' },
        grid: { color: '#1e293b' },
        title: { display: true, text: xCol, color: '#94a3b8' },
      },
      y: {
        ticks: { color: '#94a3b8' },
        grid: { color: '#1e293b' },
        title: { display: true, text: yCol, color: '#94a3b8' },
      },
    },
  }

  return { data, options }
}
