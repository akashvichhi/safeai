import type { IDailyUsage } from '@src/types/daily_usage'
import type { IDashboard } from '@src/types/dashboard'

import { formatDate } from './format'

export interface ITrendPoint {
  day:  string
  rate: number | null
}

export function trendPoints(data: IDashboard): ITrendPoint[] {
  return data.trend.map((day: IDailyUsage): ITrendPoint => ({
    day:  formatDate(day.date),
    rate: day.errorRatePercent === null ? null : Number(day.errorRatePercent),
  }))
}

export function hasDataGaps(data: IDashboard): boolean {
  return data.trend.some((day: IDailyUsage): boolean => day.observed < day.expected)
}

export function compareErrorRates(first: string | null, second: string | null): number {
  const firstRate: number = first === null ? -Infinity : Number(first)
  const secondRate: number = second === null ? -Infinity : Number(second)
  return firstRate === secondRate ? 0 : secondRate - firstRate
}
