import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import FullCalendar from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/daygrid"
import listPlugin from "@fullcalendar/list"
import interactionPlugin from "@fullcalendar/interaction"
import type { EventInput } from "@fullcalendar/core"
import { customFetch } from "@/lib/utils"

interface CalTrip {
  id: string
  name: string
  start_date: string
  end_date: string
}

interface CalActivity {
  id: string
  trip_id: string
  day_number: number
  time: string | null
  title: string
  place_name: string | null
  is_done: boolean
}

const COLORS = ["#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"]

// "2026-10-12" + n days -> "2026-10-13" (local time, no timezone shift)
function addDays(date: string, n: number) {
  const d = new Date(`${date.slice(0, 10)}T00:00:00`)
  d.setDate(d.getDate() + n)
  return d.toLocaleDateString("sv-SE")
}
 

export default function CalendarPage() {
  const navigate = useNavigate()
  const [trips, setTrips] = useState<CalTrip[]>([])
  const [activities, setActivities] = useState<CalActivity[]>([])


  useEffect(() => {
    customFetch("/trips/calendar")
      .then((res) => {
        setTrips(res.data?.trips ?? [])
        setActivities(res.data?.activities ?? [])
      })
      .catch((err) => console.error("Failed to load calendar:", err))
  }, [])

  const events = useMemo<EventInput[]>(() => {
    const colorOf = new Map(trips.map((t, i) => [t.id, COLORS[i % COLORS.length]]))
    const tripById = new Map(trips.map((t) => [t.id, t]))

    // trips: all-day bars across their dates
    const tripEvents: EventInput[] = trips.map((t) => ({
      id: `trip-${t.id}`,
      title: t.name,
      start: t.start_date.slice(0, 10),
      end: addDays(t.end_date, 1), // FullCalendar's end date is EXCLUSIVE
      allDay: true,
      color: colorOf.get(t.id),
      extendedProps: { tripId: t.id },
    }))

    // activities: small dots on trip.start_date + (day_number - 1)
    const activityEvents: EventInput[] = activities.flatMap((a) => {
      const trip = tripById.get(a.trip_id)
      if (!trip) return []
      const day = addDays(trip.start_date, a.day_number - 1)
      return [
        {
          id: `act-${a.id}`,
          title: a.title,
          start: a.time ? `${day}T${a.time}` : day,
          allDay: !a.time,
          display: "list-item",
          color: colorOf.get(a.trip_id),
          classNames: a.is_done ? ["opacity-50", "line-through"] : [],
          extendedProps: { tripId: a.trip_id },
        },
      ]
    })

    return [...tripEvents, ...activityEvents]
  }, [trips, activities])

  return (
    <div className="min-h-[calc(100vh-80px)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Travel <span className="bg-gradient-to-b from-primary via-primary to-[#064CAA] bg-clip-text text-transparent">Calendar</span>
          </h1>
          <p className="text-muted-foreground mt-2">
            Keep track of your trips and planned activities in one place.
          </p>
        </div>

        {/* Calendar */}
        <div className="
          rounded-2xl p-3 sm:p-5

          /* Theme: FullCalendar defines these on .fc itself, so target it */
          [&_.fc]:[--fc-border-color:var(--color-border)]
          [&_.fc]:[--fc-today-bg-color:transparent]
          [&_.fc]:[--fc-neutral-bg-color:var(--color-muted)]
          [&_.fc]:[--fc-button-bg-color:transparent]
          [&_.fc]:[--fc-button-border-color:var(--color-border)]
          [&_.fc]:[--fc-button-text-color:var(--color-foreground)]
          [&_.fc]:[--fc-button-hover-bg-color:var(--color-muted)]
          [&_.fc]:[--fc-button-hover-border-color:var(--color-border)]
          [&_.fc]:[--fc-button-active-bg-color:var(--color-muted)]
          [&_.fc]:[--fc-button-active-border-color:var(--color-border)]

          /* Toolbar */
          [&_.fc-toolbar]:!mb-4
          [&_.fc-toolbar-title]:!text-lg
          [&_.fc-toolbar-title]:!font-semibold

          [&_.fc-button]:!px-3
          [&_.fc-button]:!py-1.5
          [&_.fc-button]:!text-sm
          [&_.fc-button]:!capitalize
          [&_.fc-button]:!shadow-none
          [&_.fc-button-active]:!font-semibold

          /* Grid: lighter, no outer frame */
          [&_.fc-col-header-cell-cushion]:!py-2
          [&_.fc-col-header-cell-cushion]:!text-xs
          [&_.fc-col-header-cell-cushion]:!font-medium
          [&_.fc-col-header-cell-cushion]:!uppercase
          [&_.fc-col-header-cell-cushion]:text-muted-foreground

          /* Day numbers: today becomes a filled circle instead of a tinted cell */
          [&_.fc-daygrid-day-number]:m-1
          [&_.fc-daygrid-day-number]:grid
          [&_.fc-daygrid-day-number]:size-7
          [&_.fc-daygrid-day-number]:place-items-center
          [&_.fc-daygrid-day-number]:rounded-full
          [&_.fc-daygrid-day-number]:text-sm
          [&_.fc-day-today_.fc-daygrid-day-number]:bg-primary
          [&_.fc-day-today_.fc-daygrid-day-number]:font-semibold
          [&_.fc-day-today_.fc-daygrid-day-number]:text-white

          /* Events */
          [&_.fc-event]:cursor-pointer
          [&_.fc-event:hover]:brightness-110
          [&_.fc-daygrid-block-event]:!rounded-md
          [&_.fc-daygrid-block-event]:!border-0
          [&_.fc-daygrid-block-event]:!px-1.5
          [&_.fc-event-title]:!text-xs
          [&_.fc-event-title]:!font-medium
          [&_.fc-more-link]:text-xs
          [&_.fc-more-link]:font-medium
          [&_.fc-more-link]:text-primary

          /* List view */
          [&_.fc-list]:!border-0
          [&_.fc-list-day-cushion]:!bg-muted/50
          [&_.fc-list-event]:cursor-pointer
          [&_.fc-list-event:hover_td]:!bg-muted/50

          [&_.fc-day-today]:!bg-primary/10
        ">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">

            {/* Legend */}
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-5 rounded bg-primary" />
                Trips
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-sky-500" />
                Activities
              </div>
            </div>
          </div>
          
          <FullCalendar 
            plugins={[dayGridPlugin, listPlugin, interactionPlugin]}
            initialView={window.innerWidth < 640 ? "listMonth" : "dayGridMonth"}
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "dayGridMonth,listMonth",
            }}
            events={events}
            eventClick={(info) =>
              navigate(`/trips/${info.event.extendedProps.tripId}`)
            }
            dayMaxEvents={3}
            fixedWeekCount={false}
            height="auto"
            firstDay={1}
          />
        </div>

        {/* Footer hint */}
        <p className="text-xs text-muted-foreground text-center mt-6">
          Your calendar updates automatically with your trip schedules.
        </p>

      </div>
    </div>
  )
}