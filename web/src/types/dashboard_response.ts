import type { IDailyUsage } from './daily_usage'

export interface IDailyUsageDto extends Omit<IDailyUsage, 'errorRatePercent'> {
  error_rate_percent: string | null
}

export interface IServiceUsageDto {
  service: string
  usage:   IDailyUsageDto
}

export interface IDashboardResponse {
  data: {
    reference_date:   string
    selected_service: string | null
    services:         string[]
    summary: {
      requests:                    number | null
      error_rate_percent:          string | null
      baseline_error_rate_percent: string | null
      error_rate_change_pp:        string | null
      baseline_observed:           number
      baseline_expected:           number
    }
    trend:             IDailyUsageDto[]
    latest_by_service: IServiceUsageDto[]
  }
}
