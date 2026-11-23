import { useState, useEffect } from "react"
import { ChevronRight, ChevronLeft } from "lucide-react"

interface DayTabsProps {
    days: number[]
    activeDay: number
    onChange: (day: number) => void
}

function DayTabs({ days, activeDay, onChange }: DayTabsProps) {
    if (days.length === 0) return null

    return (
        <div className="flex gap-2 overflow-x-auto">
            {days.map((day) => (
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
    )
}

export default DayTabs