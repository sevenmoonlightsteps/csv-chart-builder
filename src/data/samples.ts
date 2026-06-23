export interface SampleDataset {
  id: string
  label: string
  csv: string
  defaultConfig: {
    chartType: 'bar' | 'line' | 'pie' | 'scatter'
    xColumn: string
    yColumn: string
  }
}

export const SAMPLE_DATASETS: SampleDataset[] = [
  {
    id: 'sales-by-month',
    label: 'Sales by Month',
    csv: `Month,Revenue,Units
Jan,42000,210
Feb,38500,193
Mar,51200,256
Apr,47800,239
May,63400,317
Jun,71200,356
Jul,68900,345
Aug,74300,372
Sep,59800,299
Oct,65200,326
Nov,82100,411
Dec,94500,473`,
    defaultConfig: { chartType: 'bar', xColumn: 'Month', yColumn: 'Revenue' },
  },
  {
    id: 'temperature-by-city',
    label: 'Temperature by City',
    csv: `City,Jan,Apr,Jul,Oct
Montreal,-10.4,7.1,21.2,9.3
Toronto,-4.5,9.8,22.3,11.1
Vancouver,3.3,9.5,18.0,10.1
Calgary,-10.0,6.0,17.7,7.1
Ottawa,-10.8,7.9,20.9,9.4`,
    defaultConfig: { chartType: 'bar', xColumn: 'City', yColumn: 'Jul' },
  },
  {
    id: 'market-share',
    label: 'Market Share',
    csv: `Company,Share
Alpha Corp,34.2
Beta Ltd,22.8
Gamma Inc,18.5
Delta Co,12.1
Others,12.4`,
    defaultConfig: { chartType: 'pie', xColumn: 'Company', yColumn: 'Share' },
  },
]
