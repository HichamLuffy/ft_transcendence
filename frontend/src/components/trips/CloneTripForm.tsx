import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { MapPin, Globe, Lock } from 'lucide-react'

import Modal from '@/components/common/Modal'
import Button from '@/components/common/Button'
import { useToast } from '@/providers/ToastProvider'
import { customFetch } from '@/lib/utils'
import { LIMITS, todayISO, validateTripName, validateTripDates } from '@/lib/tripRules'

interface CloneSource {
  id: string
  name: string
  theme_description: string | null
  start_date: string
  end_date: string
  city: { id: string; name: string | null; country: string | null }
}

interface CloneTripFormProps {
  open: boolean
  onClose: () => void
  source: CloneSource
}

interface SourceActivity {
  day_number: number
}

const toISO = (d: Date) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')

const addDays = (iso: string, n: number) => {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + n)
  return toISO(d)
}

const tripLength = (start: string, end: string) =>
  Math.round(
    (new Date(end.slice(0, 10) + 'T00:00:00').getTime() -
      new Date(start.slice(0, 10) + 'T00:00:00').getTime()) /
      86400000,
  ) + 1

function CloneTripForm({ open, onClose, source }: CloneTripFormProps) {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [name, setName] = useState('')
  const [themeDescription, setThemeDescription] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [endTouched, setEndTouched] = useState(false)
  const [isPublic, setIsPublic] = useState(false)

  const [copyPlan, setCopyPlan] = useState(true)
  const [activities, setActivities] = useState<SourceActivity[]>([])
  const [activitiesLoading, setActivitiesLoading] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Prefill + load the source plan every time the modal opens
  useEffect(() => {
    if (!open) return

    setName(source.name)
    setThemeDescription(source.theme_description ?? '')
    setStartDate('')
    setEndDate('')
    setEndTouched(false)
    setIsPublic(false)
    setCopyPlan(true)
    setError('')

    let cancelled = false
    setActivitiesLoading(true)
    customFetch(`/trips/${source.id}/activities`)
      .then((res) => {
        if (!cancelled) setActivities(res.data ?? [])
      })
      .catch(() => {
        if (!cancelled) setActivities([])
      })
      .finally(() => {
        if (!cancelled) setActivitiesLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [open, source.id])

  const sourceLength = tripLength(source.start_date, source.end_date)
  const newLength =
    startDate && endDate && endDate >= startDate
      ? tripLength(startDate, endDate)
      : null
  const skipped = newLength
    ? activities.filter((a) => a.day_number > newLength).length
    : 0
  const willCopy = activities.length - skipped

  const nameError = validateTripName(name)
  const dateError = startDate && endDate ? validateTripDates(startDate, endDate) : null

  const formError = nameError ?? dateError
  const canSubmit = !!startDate && !!endDate && !formError && !loading

  const handleStartChange = (value: string) => {
    setStartDate(value)
    // auto-fill the end date with the same trip length until the user edits it
    if (value && !endTouched) {
      setEndDate(addDays(value, sourceLength - 1))
    }
  }

  const handleEndChange = (value: string) => {
    setEndTouched(true)
    setEndDate(value)
  }

    const handleSubmit = async () => {
      if (!canSubmit) return
      setError('')
      setLoading(true)
      try {
        const result = await customFetch('/trips/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            destination_city_id: source.city.id,
            start_date: startDate,
            end_date: endDate,
            theme_description: themeDescription.trim() || null,
            is_public: isPublic,
            ...(copyPlan && activities.length > 0
              ? { copy_from_trip_id: source.id }
              : {}),
          }),
        })

        onClose()
        showToast(
          copyPlan && willCopy > 0
            ? `Trip created with ${willCopy} activities`
            : 'Trip created!',
          'success',
        )
        navigate(`/trips/${result.data.id}`)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Something went wrong.',
        )
      } finally {
        setLoading(false)
      }
    }

  return (
    <Modal open={open} onClose={onClose} title="Plan a similar trip">
      <div className="space-y-6">
        {/* Destination (locked) */}
        <div className="flex items-center gap-2 rounded-2xl bg-[var(--tint)] p-3 text-sm">
          <MapPin size={16} className="text-primary" />
          <span className="font-medium">
            {source.city.name}, {source.city.country}
          </span>
          <span className="ml-auto text-xs text-muted-foreground">
            Same destination
          </span>
        </div>

        {/* Name */}
        <div className="space-y-2">
          <label htmlFor="clone-name" className="text-sm font-medium">
            Trip name
          </label>
          <input
            id="clone-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={LIMITS.TRIP_NAME_MAX}
            className="h-11 w-full rounded-lg border bg-background px-3 outline-none transition-colors focus:border-primary"
          />
        </div>

        {/* Dates */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="clone-start" className="text-sm font-medium">
              Start date
            </label>
            <input
              id="clone-start"
              type="date"
              min={todayISO()}
              value={startDate}
              onChange={(e) => handleStartChange(e.target.value)}
              className="h-11 w-full rounded-lg border bg-background px-3 outline-none focus:border-primary"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="clone-end" className="text-sm font-medium">
              End date
            </label>
            <input
              id="clone-end"
              type="date"
              value={endDate}
              min={todayISO()}
              onChange={(e) => handleEndChange(e.target.value)}
              className="h-11 w-full rounded-lg border bg-background px-3 outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Theme */}
        <div className="space-y-2">
          <label htmlFor="clone-theme" className="text-sm font-medium">
            Description
          </label>
          <textarea
            id="clone-theme"
            maxLength={LIMITS.THEME_MAX}
            value={themeDescription}
            onChange={(e) => setThemeDescription(e.target.value)}
            rows={3}
            className="w-full resize-none rounded-lg border bg-background p-3 outline-none focus:border-primary"
          />
        </div>

        {/* Visibility */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: false, label: 'Private', Icon: Lock },
            { value: true, label: 'Public', Icon: Globe },
          ].map(({ value, label, Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => setIsPublic(value)}
              className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm transition-colors ${
                isPublic === value
                  ? 'border-[var(--accent)] bg-[var(--tint)] font-medium text-[var(--accent-deep)]'
                  : 'hover:bg-[var(--tint)]'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        {/* Copy plan */}
        <div className="space-y-3 rounded-2xl border p-4">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={copyPlan}
              disabled={activitiesLoading || activities.length === 0}
              onChange={(e) => setCopyPlan(e.target.checked)}
              className="mt-1 accent-[var(--accent)]"
            />
            <span className="text-sm">
              <span className="font-medium">Copy the activity plan</span>
              <span className="block text-muted-foreground">
                {activitiesLoading
                  ? 'Loading activities...'
                  : activities.length === 0
                  ? 'This trip has no activities to copy.'
                  : `${activities.length} activities over ${sourceLength} days. They keep their day and time, and you can edit them later.`}
              </span>
            </span>
          </label>

          {copyPlan && skipped > 0 && (
            <p className="rounded-lg bg-amber-500/10 p-3 text-xs text-amber-700">
              Your trip is {newLength} days, so {skipped} activities planned
              after day {newLength} won't be copied.
            </p>
          )}
        </div>
      </div>

      {(formError ?? error) && (
        <p className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {formError ?? error}
        </p>
      )}

      <div className="mt-8 flex items-center justify-between">
        <Button variant="ghost" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={!canSubmit}>
          {loading ? 'Creating...' : 'Create trip'}
        </Button>
      </div>
    </Modal>
  )
}

export default CloneTripForm