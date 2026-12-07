import { lazy, Suspense, type LazyExoticComponent, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'

import { Box, Button, Container, createTheme, MantineProvider, Skeleton, Stack, Title } from '@mantine/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ErrorBoundary } from 'react-error-boundary'

import { DASHBOARD_PATH, NOT_FOUND_PATH } from '@src/routes/route_paths'

import '@mantine/core/styles.css'
import '@mantine/charts/styles.css'

const STALE_TIME_MS: number = 60_000
const PAGE_BACKGROUND: string = 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-8))'
const DashboardPage: LazyExoticComponent<() => ReactElement> = lazy(() => import('@src/pages/dashboard/dashboard_page'))
const NotFoundPage: LazyExoticComponent<() => ReactElement> = lazy(() => import('@src/pages/not_found/not_found_page'))
const client: QueryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: STALE_TIME_MS, retry: false } },
})
const theme: ReturnType<typeof createTheme> = createTheme({
  primaryColor: 'indigo',
  fontFamily:   'Inter, system-ui, sans-serif',
  headings:     { fontFamily: 'Inter, system-ui, sans-serif' },
})

function DashboardFallback(): ReactElement {
  return (
    <MantineProvider theme={theme}>
      <Container component="main" py="xl" size="lg">
        <Stack align="start">
          <Title order={1}>Dashboard unavailable</Title>
          <Button component="a" href={DASHBOARD_PATH}>Reload dashboard</Button>
        </Stack>
      </Container>
    </MantineProvider>
  )
}

const root: HTMLElement | null = document.getElementById('root')
if (root !== null) {
  createRoot(root).render(
    <ErrorBoundary FallbackComponent={DashboardFallback}>
      <MantineProvider theme={theme}>
        <QueryClientProvider client={client}>
          <Box bg={PAGE_BACKGROUND} mih="100dvh">
            <BrowserRouter>
              <Suspense fallback={<Container component="main" py="xl" size="lg"><Skeleton aria-label="Loading dashboard" height="16rem" /></Container>}>
                <Routes>
                  <Route element={<DashboardPage />} path={DASHBOARD_PATH} />
                  <Route element={<NotFoundPage />} path={NOT_FOUND_PATH} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </Box>
        </QueryClientProvider>
      </MantineProvider>
    </ErrorBoundary>,
  )
}
