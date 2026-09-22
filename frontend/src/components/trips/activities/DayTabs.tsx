import { useRef, useState, useEffect } from "react"
import { ChevronRight, ChevronLeft } from "lucide-react"
import { dayDateLabel } from "./types"
interface DayTabsProps {
    days: number[] // e.g. [1, 3] — only days that have activities
    activeDay: number
    onChange: (day: number) => void
    startDate: string
}

function DayTabs({ days, activeDay, onChange, startDate }: DayTabsProps) {
    const scrollRef = useRef<HTMLDivElement>(null)
    const [canScrollRight, setCanScrollRight] = useState(false)
    const [canScrollLeft, setCanScrollLeft] = useState(false)

    const updateScrollState = () => {
        const el = scrollRef.current
        if (!el) return
        setCanScrollLeft(el.scrollLeft > 0)
        setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
    }

    useEffect(() => {
        updateScrollState()
        window.addEventListener("resize", updateScrollState)
        return () => window.removeEventListener("resize", updateScrollState)
    }, [days])

    const scrollBy = (amount: number) => {
        scrollRef.current?.scrollBy({ left: amount, behavior: "smooth" })
    }

    if (days.length === 0) return null

    return (
        <div className="flex items-center gap-1">
            {canScrollLeft && (
                <button
                    onClick={() => scrollBy(-120)}
                    className="shrink-0 p-1 rounded-full hover:bg-secondary/50"
                    aria-label="Scroll days left"
                >
                    <ChevronLeft size={18} />
                </button>
            )}

            <div
                ref={scrollRef}
                onScroll={updateScrollState}
                className="flex gap-2 overflow-x-auto scrollbar-hide scroll-smooth"
            >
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

            {canScrollRight && (
                <button
                    onClick={() => scrollBy(120)}
                    className="shrink-0 p-1 rounded-full hover:bg-secondary/50"
                    aria-label="Scroll days right"
                >
                    <ChevronRight size={18} />
                </button>
            )}
        </div>
    )
}

export default DayTabs