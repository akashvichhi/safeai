import { useCallback, useMemo, type ReactElement } from 'react'
import { useSearchParams } from 'react-router'

import { LineChart, type LineChartProps } from '@mantine/charts'
import {
  Alert, Badge, Button, Container, Group, Paper, Select, SimpleGrid, Skeleton,
  Stack, Table, Text, Title,
} from '@mantine/core'

import { useDashboard } from '@src/queries/dashboard'
import type { IDashboard, IServiceUsage } from '@src/types/dashboard'

import { formatChange, formatCount, formatDate, formatRate } from './format'
import { compareErrorRates, hasDataGaps, trendPoints } from './view_model'

const SERVICE_PARAM: string = 'service'
const ALL_SERVICES: string = ''
const CHART_HEIGHT: number = 260
const ERROR_SERIES: LineChartProps['series'] = [{ name: 'rate', label: 'Error rate', color: 'indigo.6' }]

interface IMetricProps {
  label:  string
  value:  string
  detail: string
}

function Metric({ label, value, detail }: IMetricProps): ReactElement {
  return (
    <Paper withBorder p="lg" radius="md">
      <Stack gap="xs">
        <Text c="dimmed" fw={600} size="sm">{label}</Text>
        <Title order={2}>{value}</Title>
        <Text c="dimmed" size="sm">{detail}</Text>
      </Stack>
    </Paper>
  )
}

function DashboardData({ data }: { data: IDashboard }): ReactElement {
  const { summary } = data
  const chart: ReturnType<typeof trendPoints> = useMemo((): ReturnType<typeof trendPoints> => trendPoints(data), [data])
  const ranked: IServiceUsage[] = useMemo(
    (): IServiceUsage[] => data.latestByService.toSorted(
      (a: IServiceUsage, b: IServiceUsage): number =>
        compareErrorRates(a.usage.errorRatePercent, b.usage.errorRatePercent),
    ),
    [data.latestByService],
  )

  return (
    <Stack gap="lg">
      <SimpleGrid cols={{ base: 1, sm: 3 }}>
        <Metric detail="On the latest date" label="Requests" value={formatCount(summary.requests)} />
        <Metric detail="Errors per 100 requests" label="Error rate" value={formatRate(summary.errorRatePercent)} />
        <Metric detail={`Prior 7 days: ${formatRate(summary.baselineErrorRatePercent)}`} label="Error rate change" value={formatChange(summary.errorRateChangePp)} />
      </SimpleGrid>
      {hasDataGaps(data) && (
        <Alert color="yellow" title="Some observations are missing">
          Daily totals use available observations. The chart leaves a gap when an error rate can’t be calculated.
        </Alert>
      )}
      <Paper withBorder p="lg" radius="md">
        <Stack gap="md">
          <Stack gap="xs">
            <Title order={2} size="h3">Daily error rate</Title>
            <Text c="dimmed" size="sm">Share of requests that returned an error</Text>
          </Stack>
          <LineChart
            aria-label="Daily error rate over the snapshot"
            connectNulls={false}
            data={chart}
            dataKey="day"
            h={CHART_HEIGHT}
            series={ERROR_SERIES}
            unit="%"
            withDots={false}
          />
        </Stack>
      </Paper>
      <Paper withBorder p="lg" radius="md">
        <Stack gap="md">
          <Title order={2} size="h3">Latest service breakdown</Title>
          <Table.ScrollContainer minWidth="32rem">
            <Table striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th scope="col">Service</Table.Th>
                  <Table.Th scope="col" ta="right">Requests</Table.Th>
                  <Table.Th scope="col" ta="right">Error rate</Table.Th>
                  <Table.Th scope="col" ta="right">Observations</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {ranked.map(({ service, usage }: IServiceUsage): ReactElement => (
                  <Table.Tr key={service}>
                    <Table.Th scope="row">{service}</Table.Th>
                    <Table.Td ta="right">{formatCount(usage.requests)}</Table.Td>
                    <Table.Td ta="right">{formatRate(usage.errorRatePercent)}</Table.Td>
                    <Table.Td ta="right">{usage.observed} / {usage.expected}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        </Stack>
      </Paper>
    </Stack>
  )
}

export default function DashboardPage(): ReactElement {
  const [params, setParams] = useSearchParams()
  const service: string | null = params.get(SERVICE_PARAM) || null
  const { data, isError, isFetching, refetch } = useDashboard(service)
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
            data={[{ value: ALL_SERVICES, label: 'All services' }, ...(data?.services ?? [])]}
            disabled={!data}
            label="Service"
            value={service ?? ALL_SERVICES}
            onChange={selectService}
          />
        </Group>
        {data && isFetching && <Badge role="status" variant="light">Updating</Badge>}
        {isError && (
          <Alert color="red" title="Usage data could not be loaded">
            <Group>
              <Button onClick={retry}>Retry</Button>
              {service && <Button variant="default" onClick={(): void => selectService(ALL_SERVICES)}>Show all services</Button>}
            </Group>
          </Alert>
        )}
        {data && <DashboardData data={data} />}
        {!data && !isError && <Skeleton aria-label="Loading dashboard" height={CHART_HEIGHT} />}
      </Stack>
    </Container>
  )
}
