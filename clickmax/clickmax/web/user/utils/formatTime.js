export function formatMinutes (seconds) {
  const t = seconds && isFinite(seconds) ? seconds : 0

  const min = Math.floor(t / 60)
  const remSec = Math.floor(t % 60)

  return `${min}:${remSec.toString().padStart(2, '0')}`
}
