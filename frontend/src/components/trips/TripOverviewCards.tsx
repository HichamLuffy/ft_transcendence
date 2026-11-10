import { useState } from "react"
import { Sparkles, CalendarClock, CheckCircle2, ListChecks, Plus } from "lucide-react"

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const DAY_MS = 24 * 60 * 60 * 1000

function startOfDay(value: string) {
    return new Date(`${value.slice(0, 10)}T00:00:00`).getTime()
}

function getTripTiming(startDate: string, endDate: string) {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const start = startOfDay(startDate)
    const end = startOfDay(endDate)

    if (today < start) {
        const days = Math.round((start - today) / DAY_MS)
        return { label: days === 1 ? "Starts tomorrow" : `Starts in ${days} days`, tone: "upcoming" as const }
    }
    if (today <= end) {
        const day = Math.round((today - start) / DAY_MS) + 1
        const total = Math.round((end - start) / DAY_MS) + 1
        return { label: `Day ${day} of ${total}`, tone: "live" as const }
    }
    return { label: "Trip completed", tone: "past" as const }
}

/* ------------------------------------------------------------------ */
/* Theme                                                               */
/* ------------------------------------------------------------------ */

const THEME_PREVIEW_LENGTH = 140

export function TripThemeCard({
    theme,
    canEdit,
    onEdit,
}: {
    theme: string | null
    canEdit: boolean
    onEdit?: () => void
}) {
    const [expanded, setExpanded] = useState(false)

    // Nothing to show for people who can't edit it
    if (!theme && !canEdit) return null

    if (!theme) {
        return (
            <button
                type="button"
                onClick={onEdit}
                className="group w-full rounded-2xl border border-dashed border-primary/30 bg-white p-4 text-left transition-colors hover:border-primary/60 hover:bg-primary/5"
            >
                <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Plus size={18} />
                    </span>
                    <div>
                        <p className="text-sm font-semibold text-primary">Set a trip vibe</p>
                        <p className="text-xs text-muted-foreground">
                            Foodie weekend? Hiking and chill? Give the crew a shared direction.
                        </p>
                    </div>
                </div>
            </button>
        )
    }

    const isLong = theme.length > THEME_PREVIEW_LENGTH
    const text = !isLong || expanded ? theme : `${theme.slice(0, THEME_PREVIEW_LENGTH).trimEnd()}…`

    return (
        <section className="relative overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/10 via-white to-white p-4">
            <Sparkles
                aria-hidden="true"
                size={64}
                className="pointer-events-none absolute -right-3 -top-3 text-primary/10"
            />

            <div className="relative">
                <div className="mb-2 flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Sparkles size={13} />
                    </span>
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-primary">
                        Trip vibe
                    </h2>
                </div>

                <p className="text-base font-medium leading-relaxed text-foreground">{text}</p>

                {isLong && (
                    <button
                        type="button"
                        onClick={() => setExpanded((v) => !v)}
                        className="mt-1.5 text-xs font-medium text-primary hover:underline"
                    >
                        {expanded ? "Show less" : "Read more"}
                    </button>
                )}
            </div>
        </section>
    )
}

/* ------------------------------------------------------------------ */
/* Planning progress                                                   */
/* ------------------------------------------------------------------ */

const RING_SIZE = 72
const RING_STROKE = 7
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

function progressStatus(percent: number, total: number) {
    if (total === 0) return { title: "Nothing planned yet", hint: "Add activities to start tracking." }
    if (percent === 100) return { title: "All done", hint: "Every activity is checked off." }
    if (percent >= 50) return { title: "Almost there", hint: "More than half is done." }
    if (percent > 0) return { title: "Getting started", hint: "Good momentum, keep going." }
    return { title: "Ready to plan", hint: "Nothing checked off yet." }
}

export function PlanningProgressCard({
    total,
    done,
    percent,
    startDate,
    endDate,
}: {
    total: number
    done: number
    percent: number
    startDate: string
    endDate: string
}) {
    const timing = getTripTiming(startDate, endDate)
    const status = progressStatus(percent, total)
    const remaining = Math.max(total - done, 0)
    const complete = total > 0 && percent === 100
    const offset = RING_CIRCUMFERENCE * (1 - Math.min(Math.max(percent, 0), 100) / 100)

    const timingStyles = {
        upcoming: "bg-primary/10 text-primary",
        live: "bg-emerald-100 text-emerald-700",
        past: "bg-gray-100 text-gray-600",
    }[timing.tone]

    return (
        <section className="rounded-2xl border bg-white p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Planning progress
                </h2>
                <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${timingStyles}`}
                >
                    <CalendarClock size={12} />
                    {timing.label}
                </span>
            </div>

            <div className="flex items-center gap-4">
                {/* Ring */}
                <div
                    className="relative shrink-0"
                    style={{ width: RING_SIZE, height: RING_SIZE }}
                    role="progressbar"
                    aria-label="Planning progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                >
                    <svg width={RING_SIZE} height={RING_SIZE} className="-rotate-90">
                        <circle
                            cx={RING_SIZE / 2}
                            cy={RING_SIZE / 2}
                            r={RING_RADIUS}
                            fill="none"
                            strokeWidth={RING_STROKE}
                            className="stroke-primary/15"
                        />
                        <circle
                            cx={RING_SIZE / 2}
                            cy={RING_SIZE / 2}
                            r={RING_RADIUS}
                            fill="none"
                            strokeWidth={RING_STROKE}
                            strokeLinecap="round"
                            strokeDasharray={RING_CIRCUMFERENCE}
                            strokeDashoffset={offset}
                            className={`transition-all duration-500 ${complete ? "stroke-emerald-500" : "stroke-primary"}`}
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        {complete ? (
                            <CheckCircle2 size={26} className="text-emerald-500" />
                        ) : (
                            <span className="text-base font-bold text-foreground">{percent}%</span>
                        )}
                    </div>
                </div>

                {/* Text */}
                <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground">{status.title}</p>
                    <p className="text-xs text-muted-foreground">{status.hint}</p>

                    {total > 0 && (
                        <div className="mt-2 flex items-center gap-3 text-xs">
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                                <CheckCircle2 size={13} />
                                {done} done
                            </span>
                            <span className="inline-flex items-center gap-1 font-medium text-muted-foreground">
                                <ListChecks size={13} />
                                {remaining} left
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </section>
    )
}

type SummaryMember = { user_id: string; full_name: string; image_url: string | null }

export function MobileTripSummary({
    members,
    total,
    done,
    percent,
}: {
    members: SummaryMember[]
    total: number
    done: number
    percent: number
}) {
    const shown = members.slice(0, 4)
    const extra = members.length - shown.length

    return (
        <div className="mx-4 space-y-3 rounded-2xl border bg-white p-3 md:mx-12 lg:hidden">
            <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-wider text-muted-foreground">
                        Planning
                    </span>
                    <span className="font-semibold text-foreground">
                        {total === 0 ? "No activities yet" : `${done}/${total} done · ${percent}%`}
                    </span>
                </div>
                <div
                    className="h-2 w-full overflow-hidden rounded-full bg-primary/15"
                    role="progressbar"
                    aria-label="Planning progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                >
                    <div
                        className="h-full rounded-full bg-primary transition-all duration-300"
                        style={{ width: `${percent}%` }}
                    />
                </div>
            </div>

            <button
                type="button"
                onClick={() => document.getElementById("crew")?.scrollIntoView({ behavior: "smooth" })}
                className="flex w-full items-center justify-between"
            >
                <div className="flex items-center">
                    <div className="flex -space-x-2">
                        {shown.map((m) => (
                            <img
                                key={m.user_id}
                                src={m.image_url || "/default.png"}
                                alt={m.full_name}
                                className="h-8 w-8 rounded-full border-2 border-white object-cover"
                            />
                        ))}
                        {extra > 0 && (
                            <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-muted text-xs font-medium">
                                +{extra}
                            </span>
                        )}
                    </div>
                    <span className="ml-3 text-sm text-muted-foreground">
                        {members.length} {members.length === 1 ? "member" : "members"}
                    </span>
                </div>
                <span className="text-xs font-medium text-primary">View crew</span>
            </button>
        </div>
    )
}