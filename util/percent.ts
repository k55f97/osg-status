// Cut off, never round up: any downtime above zero must stay visible as less than 100 %.
export function uptimePercentText(totalTime: number, downTime: number): string {
  if (!(totalTime > 0)) return 'NaN'
  if (downTime <= 0) return '100.0'
  const cut = Math.floor(((totalTime - downTime) / totalTime) * 10000) / 100
  return Math.min(99.99, Math.max(0, cut)).toFixed(2)
}
