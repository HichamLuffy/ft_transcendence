import type { TripActivity } from "./types"

export const MIN_GAP_MINUTES = 60

export function timeToMinutes(time?: string | null): number | null {
    if (!time) return null
    const [h, m] = time.split(":").map(Number)
    if (Number.isNaN(h) || Number.isNaN(m)) return null
    return h * 60 + m
}

export function findTimeConflict(
    activities: TripActivity[],
    day: number,
    time: string,
    excludeId?: string
): TripActivity | null {
    const target = timeToMinutes(time)
    if (target === null) return null

    return (
        activities.find((a) => {
            if (a.id === excludeId || Number(a.day_number) !== day) return false
            const other = timeToMinutes(a.time)
            return other !== null && Math.abs(other - target) < MIN_GAP_MINUTES
        }) ?? null
    )
}