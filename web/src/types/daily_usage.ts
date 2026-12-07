export interface IDailyUsage {
  date:             string
  requests:         number | null
  errorRatePercent: string | null
  observed:         number
  expected:         number
}
