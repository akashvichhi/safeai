import type { IDailyUsage } from './daily_usage'

export interface IUsageSummary {
  requests:                 number | null
  errorRatePercent:         string | null
  baselineErrorRatePercent: string | null
  errorRateChangePp:        string | null
  baselineObserved:         number
  baselineExpected:         number
}

export interface IServiceUsage {
  service: string
  usage:   IDailyUsage
}

export interface IDashboard {
  referenceDate:   string
  selectedService: string | null
  services:        string[]
  summary:         IUsageSummary
  trend:           IDailyUsage[]
  latestByService: IServiceUsage[]
}
