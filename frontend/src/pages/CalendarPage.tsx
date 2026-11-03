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
    <div className="mx-auto max-w-5xl p-4 sm:p-6">
      <FullCalendar
        plugins={[dayGridPlugin, listPlugin, interactionPlugin]}
        initialView={window.innerWidth < 640 ? "listMonth" : "dayGridMonth"}
        headerToolbar={{
        left: "prev,next today",
        center: "title",
        right: "dayGridMonth,listMonth",
        }}
        events={events}
        eventClick={(info) => navigate(`/trips/${info.event.extendedProps.tripId}`)}
        dayMaxEvents={3}
        fixedWeekCount={false}
        height="auto"
        firstDay={1}
      />
    </div>
  )
}