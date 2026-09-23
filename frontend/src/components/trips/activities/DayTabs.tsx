import { useState, useEffect } from "react"
import { ChevronRight, ChevronLeft } from "lucide-react"

interface DayTabsProps {
    days: number[] // e.g. [1, 3, 5, 7] — only days that have activities
    activeDay: number
    onChange: (day: number) => void
}

const VISIBLE_COUNT = 3

function DayTabs({ days, activeDay, onChange }: DayTabsProps) {
    const [windowStart, setWindowStart] = useState(0)

    // keep the active day's page in view if it changes from outside (e.g. after creating an activity on a new day)
    useEffect(() => {
        const activeIndex = days.indexOf(activeDay)
        if (activeIndex === -1) return
        if (activeIndex < windowStart || activeIndex >= windowStart + VISIBLE_COUNT) {
            setWindowStart(Math.floor(activeIndex / VISIBLE_COUNT) * VISIBLE_COUNT)
        }
    }, [activeDay, days])

    if (days.length === 0) return null

    const visibleDays = days.slice(windowStart, windowStart + VISIBLE_COUNT)
    const canGoBack = windowStart > 0
    const canGoForward = windowStart + VISIBLE_COUNT < days.length

    return (
        <div className="flex items-center gap-1">
            {canGoBack && (
                <button
                    onClick={() => setWindowStart((s) => Math.max(0, s - VISIBLE_COUNT))}
                    className="shrink-0 p-1 rounded-full hover:bg-secondary/50"
                    aria-label="Previous days"
                >
                    <ChevronLeft size={18} />
                </button>
            )}

            <div className="flex gap-2">
                {visibleDays.map((day) => (
                    <button
                        key={day}
                        onClick={() => onChange(day)}
                        className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                            activeDay === day
                                ? "bg-primary text-primary-foreground"
                                : "border text-muted-foreground hover:bg-secondary/50"
                        }`}
                    >
                        Day {day}
                    </button>
                ))}
            </div>

            {canGoForward && (
                <button
                    onClick={() => setWindowStart((s) => s + VISIBLE_COUNT)}
                    className="shrink-0 p-1 rounded-full hover:bg-secondary/50"
                    aria-label="More days"
                >
                    <ChevronRight size={18} />
                </button>
            )}
        </div>
    )
}

export default DayTabs