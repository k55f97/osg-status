import { MaintenanceConfig, MonitorTarget } from '@/types/config'
import { Container, Title, Text, Collapse, Box } from '@mantine/core'
import { IconCircleCheck, IconAlertCircle, IconPlus, IconMinus } from '@tabler/icons-react'
import { useEffect, useState } from 'react'
import MaintenanceAlert from './MaintenanceAlert'
import { pageConfig } from '@/uptime.config'
import { formatDateTime } from '@/util/datetime'
import { useTranslation } from 'react-i18next'

function useWindowVisibility() {
  const [isVisible, setIsVisible] = useState(true)
  useEffect(() => {
    const handleVisibilityChange = () => setIsVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])
  return isVisible
}

export default function OverallStatus({
  state,
  maintenances,
  monitors,
}: {
  state: { overallUp: number; overallDown: number; lastUpdate: number }
  maintenances: MaintenanceConfig[]
  monitors: MonitorTarget[]
}) {
  const { t } = useTranslation('common')
  let group = pageConfig.group
  let groupedMonitor = (group && Object.keys(group).length > 0) || false

  let statusString = ''
  let icon = <IconAlertCircle style={{ width: 64, height: 64, color: 'var(--osg-down)' }} />
  if (state.overallUp === 0 && state.overallDown === 0) {
    statusString = t('No data yet')
  } else if (state.overallUp === 0) {
    statusString = t('All systems not operational')
  } else if (state.overallDown === 0) {
    statusString = t('All systems operational')
    icon = <IconCircleCheck style={{ width: 64, height: 64, color: 'var(--osg-ok)' }} />
  } else {
    statusString = t('Some systems not operational', {
      down: state.overallDown,
      total: state.overallUp + state.overallDown,
    })
  }

  // Banner styling (green when all-ok, red when down, amber when partial).
  let bannerBg = 'var(--osg-ok)'
  let bannerFg = 'var(--osg-on-state)'
  let bannerIcon = (
    <IconCircleCheck
      style={{ width: 28, height: 28, color: 'var(--osg-on-state)', flex: '0 0 auto' }}
    />
  )
  if (state.overallUp === 0 && state.overallDown === 0) {
    bannerBg = 'var(--m-rand-stark)'
  } else if (state.overallUp === 0) {
    bannerBg = 'var(--osg-down)'
    bannerIcon = (
      <IconAlertCircle
        style={{ width: 28, height: 28, color: 'var(--osg-on-state)', flex: '0 0 auto' }}
      />
    )
  } else if (state.overallDown > 0) {
    bannerBg = 'var(--osg-degraded)'
    bannerIcon = (
      <IconAlertCircle
        style={{ width: 28, height: 28, color: 'var(--osg-on-state)', flex: '0 0 auto' }}
      />
    )
  }

  const [openTime] = useState(Math.round(Date.now() / 1000))
  const [currentTime, setCurrentTime] = useState(Math.round(Date.now() / 1000))
  const isWindowVisible = useWindowVisibility()
  const [expandUpcoming, setExpandUpcoming] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isWindowVisible) return
      if (currentTime - state.lastUpdate > 300 && currentTime - openTime > 30) {
        window.location.reload()
      }
      setCurrentTime(Math.round(Date.now() / 1000))
    }, 1000)
    return () => clearInterval(interval)
  })

  const now = new Date()

  const activeMaintenances: (Omit<MaintenanceConfig, 'monitors'> & {
    monitors?: MonitorTarget[]
  })[] = maintenances
    .filter((m) => now >= new Date(m.start) && (!m.end || now <= new Date(m.end)))
    .map((maintenance) => ({
      ...maintenance,
      monitors: maintenance.monitors?.map((monitorId) =>
        monitors.find((mon) => monitorId === mon.id)!
      ),
    }))

  const upcomingMaintenances: (Omit<MaintenanceConfig, 'monitors'> & {
    monitors?: (MonitorTarget | undefined)[]
  })[] = maintenances
    .filter((m) => now < new Date(m.start))
    .map((maintenance) => ({
      ...maintenance,
      monitors: maintenance.monitors?.map((monitorId) =>
        monitors.find((mon) => monitorId === mon.id)!
      ),
    }))

  return (
    <Container size="md" mt="md">
      {/* claude.com-style prominent status banner (owner 2026-07-13: the
          small centred check-icon left too much empty space above and read
          weaker than status.claude.com's full-width banner). */}
      <Box
        style={{
          // Same width as the monitor card below (MonitorList.tsx), centred.
          maxWidth: groupedMonitor ? '897px' : '865px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '16px 24px',
          borderRadius: '12px',
          background: bannerBg,
          color: bannerFg,
        }}
      >
        {bannerIcon}
        <Title order={2} style={{ margin: 0, color: bannerFg, fontWeight: 600 }}>
          {statusString}
        </Title>
      </Box>
      <Text mt="xs" size="sm" c="dimmed" ta="center">
        {t('Last updated on', {
          date: formatDateTime(new Date(state.lastUpdate * 1000)),
          seconds: currentTime - state.lastUpdate,
        })}
      </Text>

      {/* Upcoming Maintenance */}
      {upcomingMaintenances.length > 0 && (
        <>
          <Text mt={4} size="sm" c="dimmed" ta="center">
            {t('upcoming maintenance', { count: upcomingMaintenances.length })}{' '}
            <button
              type="button"
              className="osg-tap"
              onClick={() => setExpandUpcoming(!expandUpcoming)}
            >
              {expandUpcoming ? t('Hide') : t('Show')}
            </button>
          </Text>

          <Collapse in={expandUpcoming}>
            {upcomingMaintenances.map((maintenance, idx) => (
              <MaintenanceAlert
                key={`upcoming-${idx}`}
                maintenance={maintenance}
                style={{ maxWidth: groupedMonitor ? '897px' : '865px' }}
                upcoming
              />
            ))}
          </Collapse>
        </>
      )}

      {/* Active Maintenance */}
      {activeMaintenances.map((maintenance, idx) => (
        <MaintenanceAlert
          key={`active-${idx}`}
          maintenance={maintenance}
          style={{ maxWidth: groupedMonitor ? '897px' : '865px' }}
        />
      ))}
    </Container>
  )
}
