const wholeNumber: Intl.NumberFormat = new Intl.NumberFormat('en-US')
const decimal: Intl.NumberFormat = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const signedDecimal: Intl.NumberFormat = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay:           'exceptZero',
})
const shortDate: Intl.DateTimeFormat = new Intl.DateTimeFormat('en-US', {
  month:    'short',
  day:      'numeric',
  timeZone: 'UTC',
})
const fullDate: Intl.DateTimeFormat = new Intl.DateTimeFormat('en-US', {
  month:    'long',
  day:      'numeric',
  year:     'numeric',
  timeZone: 'UTC',
})

export function formatDate(value: string, long: boolean = false): string {
  return (long ? fullDate : shortDate).format(new Date(value))
}

export function formatCount(value: number | null): string {
  return value === null ? '—' : wholeNumber.format(value)
}

export function formatRate(value: string | null): string {
  return value === null ? '—' : decimal.format(Number(value)) + '%'
}

export function formatChange(value: string | null): string {
  return value === null ? '—' : signedDecimal.format(Number(value)) + ' pp'
}
