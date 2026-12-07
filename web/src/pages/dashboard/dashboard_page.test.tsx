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
      reference_date:   today.date,
      selected_service: filtered ? 'search' : null,
      services:         ['auth-api', 'search'],
      summary:          {
        requests:                    today.requests,
        error_rate_percent:          today.error_rate_percent,
        baseline_error_rate_percent: '2.3146',
        error_rate_change_pp:        '1.2706',
        baseline_observed:           2,
        baseline_expected:           7,
      },
      trend:             [today],
      latest_by_service: [{ service: 'search', usage: today }],
    },
  }
}

function renderDashboard(path: string = '/'): void {
  const client: QueryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <MantineProvider env="test">
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[path]}><DashboardPage /></MemoryRouter>
      </QueryClientProvider>
    </MantineProvider>,
  )
}

test('loads all services and refreshes the metrics when the service changes', async (): Promise<void> => {
  let finishSearch: () => void = (): never => { throw new Error('Search request was not initialized') }
  const searchPending: Promise<void> = new Promise<void>((resolve: () => void): void => {
    finishSearch = resolve
  })
  const fetchDashboard: Mock<(input: string) => Promise<Response>> = vi.fn(async (input: string): Promise<Response> => {
    const filtered: boolean = input.endsWith('?service=search')
    if (filtered) await searchPending
    return Response.json(responseFor(filtered))
  })
  vi.stubGlobal('fetch', fetchDashboard)
  renderDashboard()

  expect(await screen.findByRole('heading', { name: '1,693,167' })).toBeVisible()
  expect(screen.getByText(/2 of 7 observations/)).toBeVisible()
  fireEvent.click(screen.getByRole('combobox', { name: 'Service' }))
  fireEvent.click(await screen.findByRole('option', { name: 'search' }))
  expect(screen.getByRole('status')).toHaveTextContent('Showing All services while search loads')
  finishSearch()
  expect(await screen.findByRole('heading', { name: '276,439' })).toBeVisible()
  expect(screen.getByRole('heading', { name: '3.59%' })).toBeVisible()
  expect(fetchDashboard).toHaveBeenLastCalledWith('/api/v1/service-usage?service=search', expect.anything())
  fireEvent.click(screen.getByRole('combobox', { name: 'Service' }))
  fireEvent.click(await screen.findByRole('option', { name: 'All services' }))
  expect(await screen.findByRole('heading', { name: '1,693,167' })).toBeVisible()
})

test('uses the same trimmed service for a shared link and the dropdown', async (): Promise<void> => {
  const fetchDashboard: Mock<() => Promise<Response>> = vi.fn(
    async (): Promise<Response> => Response.json(responseFor(true)),
  )
  vi.stubGlobal('fetch', fetchDashboard)
  renderDashboard('/?service=%20search%20')

  expect(await screen.findByRole('heading', { name: '276,439' })).toBeVisible()
  expect(screen.getByRole('combobox', { name: 'Service' })).toHaveValue('search')
  expect(fetchDashboard).toHaveBeenCalledWith('/api/v1/service-usage?service=search', expect.anything())
})
