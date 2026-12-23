const LOCALE = 'en-IN'
const DAY = 86_400_000

/** The local date as YYYY-MM-DD. */
export function isoDay(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, '0')}`
}

/** Midday, so a change of the clock cannot move the date. */
const fromDay = (day: string) => new Date(`${day}T12:00:00`)

export function addDays(day: string, count: number): string {
  const date = fromDay(day)
  date.setDate(date.getDate() + count)
  return isoDay(date)
}

export function daysBetween(from: string, to: string): number {
  return Math.round((fromDay(to).getTime() - fromDay(from).getTime()) / DAY)
}

export const weekday = (day: string) => fromDay(day).toLocaleDateString('en-US', { weekday: 'long' })
export const dayNumber = (day: string) => String(fromDay(day).getDate())
export const monthName = (day: string) => fromDay(day).toLocaleDateString(LOCALE, { month: 'short' })
export const shortDay = (day: string) => fromDay(day).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' })
export const longDay = (day: string) => fromDay(day).toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

/** "19:30" becomes "7:30 pm". */
export function clock(time: string): string {
  const [hour, minute] = time.split(':').map(Number)
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`
}

/** "Today, 9:42 am", "Yesterday" or "8 Dec". */
export function when(instant: string): string {
  const date = new Date(instant)
  const age = daysBetween(isoDay(date), isoDay())
  if (age <= 0) return `Today, ${clock(`${date.getHours()}:${date.getMinutes()}`)}`
  return age === 1 ? 'Yesterday' : shortDay(isoDay(date))
}

export function greeting(hour = new Date().getHours()): string {
  if (hour < 12) return 'Good morning'
  return hour < 17 ? 'Good afternoon' : 'Good evening'
}
