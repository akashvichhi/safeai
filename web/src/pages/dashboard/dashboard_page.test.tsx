import { MemoryRouter } from 'react-router'

import { MantineProvider } from '@mantine/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi, type Mock } from 'vitest'

import type { IDashboardResponse, IDailyUsageDto } from '@src/types/dashboard_response'

import DashboardPage from './dashboard_page'

vi.mock('@mantine/charts', (): { LineChart: () => null } => ({
  LineChart: (): null => null,
}))

afterEach((): void => {
  cleanup()
  vi.unstubAllGlobals()
})

function responseFor(filtered: boolean): IDashboardResponse {
  const today: IDailyUsageDto = {
    date:               '2026-10-30',
    requests:           filtered ? 276439 : 1693167,
    error_rate_percent: filtered ? '3.5852' : '0.7609',
    observed:           1,
    expected:           1,
  }
  return {
    data: {
      reference_date: today.date,
      services:       ['auth-api', 'search'],
      summary:        {
        requests:                    today.requests,
        error_rate_percent:          today.error_rate_percent,
        baseline_error_rate_percent: '2.3146',
        error_rate_change_pp:        '1.2706',
      },
      trend:             [today],
      latest_by_service: [{ service: 'search', usage: today }],
    },
  }
}

test('loads all services and refreshes the metrics when the service changes', async (): Promise<void> => {
  const fetchDashboard: Mock<(input: string) => Promise<Response>> = vi.fn(async (input: string): Promise<Response> =>
    Response.json(responseFor(input.endsWith('?service=search'))),
  )
  vi.stubGlobal('fetch', fetchDashboard)
  const client: QueryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

  render(
    <MantineProvider env="test">
      <QueryClientProvider client={client}>
        <MemoryRouter><DashboardPage /></MemoryRouter>
      </QueryClientProvider>
    </MantineProvider>,
  )

  expect(await screen.findByRole('heading', { name: '1,693,167' })).toBeVisible()
  fireEvent.click(screen.getByRole('combobox', { name: 'Service' }))
  fireEvent.click(await screen.findByRole('option', { name: 'search' }))
  expect(await screen.findByRole('heading', { name: '276,439' })).toBeVisible()
  expect(screen.getByRole('heading', { name: '3.59%' })).toBeVisible()
  expect(fetchDashboard).toHaveBeenLastCalledWith('/api/v1/service-usage?service=search', expect.anything())
  fireEvent.click(screen.getByRole('combobox', { name: 'Service' }))
  fireEvent.click(await screen.findByRole('option', { name: 'All services' }))
  expect(await screen.findByRole('heading', { name: '1,693,167' })).toBeVisible()
})
