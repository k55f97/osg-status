import { Text, Tooltip } from '@mantine/core'
import { MonitorState, MonitorTarget } from '@/types/config'
import { IconAlertCircle, IconAlertTriangle, IconCircleCheck } from '@tabler/icons-react'
import DetailChart from './DetailChart'
import DetailBar from './DetailBar'
import { getColor } from '@/util/color'
import { codeToCountry } from '@/util/iata'
import { formatDate } from '@/util/datetime'
import { uptimePercentText } from '@/util/percent'
import { maintenances } from '@/uptime.config'
import { useTranslation } from 'react-i18next'

export default function MonitorDetail({
  monitor,
  state,
}: {
  monitor: MonitorTarget
  state: MonitorState
}) {
  const { t } = useTranslation('common')

  if (!state.latency[monitor.id])
    return (
      <>
        <Text mt="sm" fw={600}>
          {monitor.name}
        </Text>
        <Text mt="sm" fw={600}>
          {t('No data available')}
        </Text>
      </>
    )

  let statusIcon =
    state.incident[monitor.id].slice(-1)[0].end === null ? (
      <IconAlertCircle
        style={{ width: '1.25em', height: '1.25em', color: 'var(--osg-down)', marginRight: '3px' }}
      />
    ) : (
      <IconCircleCheck
        style={{ width: '1.25em', height: '1.25em', color: 'var(--osg-ok)', marginRight: '3px' }}
      />
    )

  // Hide real status icon if monitor is in maintenance
  const now = new Date()
  const hasMaintenance = maintenances
    .filter((m) => now >= new Date(m.start) && (!m.end || now <= new Date(m.end)))
    .find((maintenance) => maintenance.monitors?.includes(monitor.id))
  if (hasMaintenance)
    statusIcon = (
      <IconAlertTriangle
        style={{
          width: '1.25em',
          height: '1.25em',
          color: 'var(--osg-degraded)',
          marginRight: '3px',
        }}
      />
    )

  // Labelled with its own period: everything the store still holds (at most about 90 days,
  // worker/src/index.ts). The last 30 days stand in the legend under the bars.
  const since = state.incident[monitor.id][0].start[0]
  let totalTime = Date.now() / 1000 - since
  let downTime = 0
  for (let incident of state.incident[monitor.id]) {
    downTime += (incident.end ?? Date.now() / 1000) - incident.start[0]
  }

  const uptimePercent = uptimePercentText(totalTime, downTime)

  // Where the most recent check actually ran. Until now this was only in the
  // latency-chart hover tooltip, i.e. invisible on touch devices — and with
  // more than one check region the reader has to be able to tell the rows
  // apart without a mouse. Read from the measurement itself, never from the
  // configured region, so a fallback run (monitor.ts:395-396, local re-check
  // after a probe failure) is reported as the location it really came from.
  const lastLoc = state.latency[monitor.id].slice(-1)[0]?.loc

  // Conditionally render monitor name with or without hyperlink based on monitor.url presence
  const monitorNameElement = (
    <Text mt="sm" fw={600} style={{ display: 'inline-flex', alignItems: 'center' }}>
      {monitor.statusPageLink ? (
        <a href={monitor.statusPageLink} target="_blank" className="osg-tap">
          {statusIcon} {monitor.name}
        </a>
      ) : (
        <>
          {statusIcon} {monitor.name}
        </>
      )}
    </Text>
  )

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {monitor.tooltip ? (
          <Tooltip label={monitor.tooltip}>{monitorNameElement}</Tooltip>
        ) : (
          monitorNameElement
        )}

        <Text
          mt="sm"
          className="osg-uptime"
          style={{ display: 'inline', color: getColor(uptimePercent, true) }}
        >
          {t('Uptime since', {
            percent: uptimePercent,
            date: formatDate(new Date(since * 1000)),
          })}
        </Text>
      </div>

      {lastLoc && (
        <Text size="xs" c="dimmed" mt={2}>
          {t('Checked from', { location: codeToCountry(lastLoc) })}
        </Text>
      )}

      <DetailBar monitor={monitor} state={state} />
      {!monitor.hideLatencyChart && <DetailChart monitor={monitor} state={state} />}
    </>
  )
}
