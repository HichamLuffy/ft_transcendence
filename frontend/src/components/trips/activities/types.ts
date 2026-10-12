export interface TripActivity {
    id: string
    trip_id: string
    day_number: number
    time: string // "HH:MM:SS" from the backend
    title: string
    description: string | null
    category: string
    tags: string[]
    place_id: string | null
    place_name: string | null
    created_at: string
    suggested_by_id: string
    suggested_by_full_name: string
    suggested_by_image_url: string | null
    is_done: boolean
}

export const CATEGORY_LABEL: Record<string, string> = {
    food: "Food",
    sightseeing: "Sightseeing",
    transport: "Transport",
    lodging: "Lodging",
    entertainment: "Entertainment",
    outdoor: "Outdoor",
    shopping: "Shopping",
    nightlife: "Nightlife",
    other: "Other",
}

export function formatTime(time: string): string {
    // "09:00:00" -> "9:00 AM"
    const [hourStr, minuteStr] = time.split(":")
    const hour = parseInt(hourStr, 10)
    const minute = minuteStr
    const period = hour >= 12 ? "PM" : "AM"
    const displayHour = hour % 12 === 0 ? 12 : hour % 12
    return `${displayHour}:${minute} ${period}`
}

export function tripDayCount(startDate: string, endDate: string): number {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffMs = end.getTime() - start.getTime()
    return Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1
}

export function dayDateLabel(startDate: string, dayNumber: number): string {
    const start = new Date(startDate)
    const date = new Date(start)
    date.setDate(start.getDate() + (dayNumber - 1))
    return date.toLocaleDateString(undefined, { month: "long", day: "numeric" })
}