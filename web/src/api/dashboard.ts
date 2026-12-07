import type { IDailyUsage } from '@src/types/daily_usage'
import type { IDashboard, IServiceUsage } from '@src/types/dashboard'
import type { IDailyUsageDto, IDashboardResponse, IServiceUsageDto } from '@src/types/dashboard_response'

const SERVICE_USAGE_PATH: string = '/api/v1/service-usage'

function dailyUsage(dto: IDailyUsageDto): IDailyUsage {
  const { error_rate_percent, ...usage } = dto
  return { ...usage, errorRatePercent: error_rate_percent }
}

export async function loadDashboard(service: string | null, signal: AbortSignal): Promise<IDashboard> {
  const query: string = service === null ? '' : '?' + new URLSearchParams({ service }).toString()
  const response: Response = await fetch(SERVICE_USAGE_PATH + query, { signal })
  if (!response.ok) {
    throw new Error('Usage data could not be loaded.')
  }
  const { data }: IDashboardResponse = await response.json()
  return {
    referenceDate:   data.reference_date,
    selectedService: data.selected_service,
    services:        data.services,
    summary:         {
      requests:                 data.summary.requests,
      errorRatePercent:         data.summary.error_rate_percent,
      baselineErrorRatePercent: data.summary.baseline_error_rate_percent,
      errorRateChangePp:        data.summary.error_rate_change_pp,
      baselineObserved:         data.summary.baseline_observed,
      baselineExpected:         data.summary.baseline_expected,
    },
    trend:           data.trend.map(dailyUsage),
    latestByService: data.latest_by_service.map(({ service, usage }: IServiceUsageDto): IServiceUsage => ({
      service,
      usage: dailyUsage(usage),
    })),
  }
}
