import { useState, useEffect } from "react"
import { ChevronRight, ChevronLeft } from "lucide-react"

interface DayTabsProps {
    days: number[]
    activeDay: number
    onChange: (day: number) => void
}

const VISIBLE_COUNT = 3

function DayTabs({ days, activeDay, onChange }: DayTabsProps) {
    const [page, setPage] = useState(0)
    useEffect(() => {
        const index = days.indexOf(activeDay)
        if (index !== -1) {
            setPage(Math.floor(index / VISIBLE_COUNT))
        }
    }, [activeDay])

    if (days.length === 0) return null

    const start = page * VISIBLE_COUNT
    const visibleDays = days.slice(start, start + VISIBLE_COUNT)
    const canGoBack = page > 0
    const canGoForward = start + VISIBLE_COUNT < days.length

    return (
        <div className="flex items-center gap-1">
            {canGoBack && (
                <button
                    onClick={() => setPage(page - 1)}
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
                    onClick={() => setPage(page + 1)}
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