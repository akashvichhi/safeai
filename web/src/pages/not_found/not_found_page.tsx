import type { ReactElement } from 'react'
import { Link } from 'react-router'

import { Button, Container, Stack, Title } from '@mantine/core'

import { DASHBOARD_PATH } from '@src/routes/route_paths'

export default function NotFoundPage(): ReactElement {
  return (
    <Container component="main" py="xl" size="lg">
      <Stack align="center">
        <Title order={1} ta="center">Page not found</Title>
        <Button component={Link} to={DASHBOARD_PATH}>Open dashboard</Button>
      </Stack>
    </Container>
  )
}
