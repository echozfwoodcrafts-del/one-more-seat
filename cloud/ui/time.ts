// Use the same fixed-width clock as the stamps on the ticket.
export function formatTime(value: number): string {
  const t = Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0
  const mmss = new Date((t % 3600) * 1000).toISOString().slice(14,19)
  return t < 3600 ? mmss : [Math.trunc(t / 3600), mmss].join(':')
}
