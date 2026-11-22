import { useState } from "react"
import { Sparkles, Plus } from "lucide-react"
import { getTripStatus } from "@/lib/tripRules"
import { ChartNoAxesGantt } from "lucide-react"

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

    if (!theme && !canEdit) return null

    if (!theme) {
        return (
            <button
                type="button"
                onClick={onEdit}
                className="group w-full rounded-3xl border border-dashed border-[var(--accent)] bg-white p-5 text-left transition-colors hover:bg-[var(--tint)]"
            >
                <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--tint)] text-[var(--accent-deep)]">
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
        <section className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-[var(--tint)] via-white to-white p-5">
            <Sparkles
                aria-hidden="true"
                size={64}
                className="pointer-events-none absolute -right-3 -top-3 text-[var(--accent-deep)] opacity-10"
            />

            <div className="relative">
                <div className="mb-2 flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
                        <Sparkles size={13} />
                    </span>
                    <h2 className="text-base font-bold text-gray-900">
                        Trip vibe
                    </h2>
                </div>

                <p className="text-sm [overflow-wrap:anywhere] leading-relaxed text-gray-700">{text}</p>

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



export function PlanningProgress({ total, done, startDate, endDate }: {
    total: number
    done: number
    startDate: string
    endDate: string
}) {
    return (
        <section className="rounded-2xl border bg-gradient-to-br from-[var(--tint)] via-white to-white p-4">
            <div  className="flex items-center justify-between">
                <div className="mb-2 flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
                        <ChartNoAxesGantt size={13} />
                    </span>
                    <h2 className="text-base font-bold text-gray-900">
                        Progress
                    </h2>
                </div>
                <span className="text-xs text-muted-foreground">
                    {getTripStatus(startDate, endDate)}
                </span>
            </div>

            {total === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">No activities yet</p>
            ) : (
                <p className="mt-2 text-2xl font-bold">
                    {done}/{total} <span className="text-sm font-normal text-muted-foreground">done</span>
                </p>
            )}
        </section>
    )
}

type SummaryMember = { user_id: string; full_name: string; image_url: string | null }

export function MobileTripSummary({
    members,
    total,
    done,
}: {
    members: SummaryMember[]
    total: number
    done: number
}) {
    const shown = members.slice(0, 4)
    const extra = members.length - shown.length
    const barWidth = total === 0 ? 0 : (done / total) * 100

    return (
        <div className="mx-4 space-y-3 rounded-3xl border bg-gradient-to-br from-[var(--tint)] via-white to-white p-4 md:mx-12 lg:hidden">
            <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                    <div className="mb-2 flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
                            <ChartNoAxesGantt size={13} /> 
                        </span>
                        <span className="font-semibold text-gray-500">
                            Planning
                        </span>
                    </div>
                    <span className="font-semibold text-foreground">
                        {total === 0 ? "No activities yet" : `${done}/${total} done`}
                    </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--tint)]">
                    <div
                        className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                        style={{ width: `${barWidth}%` }}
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