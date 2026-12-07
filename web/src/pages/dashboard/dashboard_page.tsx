import { useCallback, type ReactElement } from 'react'
import { useSearchParams } from 'react-router'

import { Alert, Badge, Button, Container, Group, Select, Skeleton, Stack, Text, Title } from '@mantine/core'

import { useDashboard } from '@src/queries/dashboard'

import { DashboardData } from './dashboard_data'
import { formatDate } from './format'

const SERVICE_PARAM: string = 'service'
const ALL_SERVICES: string = ''
const ALL_SERVICES_LABEL: string = 'All services'
const LOADING_HEIGHT: number = 260

export default function DashboardPage(): ReactElement {
  const [params, setParams] = useSearchParams()
  const service: string | null = params.get(SERVICE_PARAM)?.trim() || null
  const { data, isError, isFetching, isPlaceholderData, refetch } = useDashboard(service)
  const selectService: (value: string | null) => void = useCallback((value: string | null): void => {
    setParams(value ? { [SERVICE_PARAM]: value } : {})
  }, [setParams])
  const retry: () => void = useCallback((): void => { void refetch() }, [refetch])

  return (
    <Container component="main" py="xl" size="lg">
      <Stack gap="xl">
        <Group align="end" justify="space-between">
          <Stack gap="xs">
            <Title order={1}>Service operations</Title>
            {data && <Text c="dimmed">Latest data · {formatDate(data.referenceDate, true)}</Text>}
          </Stack>
          <Select
            allowDeselect={false}
            data={[{ value: ALL_SERVICES, label: ALL_SERVICES_LABEL }, ...(data?.services ?? [])]}
            disabled={!data}
            label="Service"
            value={service ?? ALL_SERVICES}
            onChange={selectService}
          />
        </Group>
        {data && isFetching && (
          <Badge role="status" variant="light">
            {isPlaceholderData
              ? `Showing ${data.selectedService ?? ALL_SERVICES_LABEL} while ${service ?? ALL_SERVICES_LABEL} loads`
              : 'Updating'}
          </Badge>
        )}
        {isError && (
          <Alert color="red" title="Usage data could not be loaded">
            <Group>
              <Button onClick={retry}>Retry</Button>
              {service && <Button variant="default" onClick={(): void => selectService(ALL_SERVICES)}>Show all services</Button>}
            </Group>
          </Alert>
        )}
        {data && <DashboardData data={data} />}
        {!data && !isError && <Skeleton aria-label="Loading dashboard" height={LOADING_HEIGHT} />}
      </Stack>
    </Container>
  )
}
