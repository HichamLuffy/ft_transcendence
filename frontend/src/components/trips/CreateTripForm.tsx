import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Globe, Lock, MapPin, Check } from 'lucide-react'

import Modal from '@/components/common/Modal'
import Button from '@/components/common/Button'

interface CreateTripFormProps {
  open: boolean
  onClose: () => void
}

interface Trip {
  id: string
}

interface City {
  id: string
  name: string
  country: string
  category?: string
  latitude?: number
  longitude?: number
  tags?: string[]
  images?: {
    url?: string
    small_url?: string
  }[]
}

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1528360983277-13d401cdc186"

const MIN_NAME_LENGTH = 2
const MAX_NAME_LENGTH = 64
const MAX_DESCRIPTION_LENGTH = 500
const MAX_TRIP_DAYS = 60
const MAX_ADVANCE_DAYS = 730

// Local-time YYYY-MM-DD (toISOString would shift the day because it uses UTC)
const toISODate = (d: Date) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const addDays = (iso: string, days: number) => {
  const [y, m, d] = iso.split('-').map(Number)
  return toISODate(new Date(y, m - 1, d + days))
}

const tripLength = (start: string, end: string) => {
  const [sy, sm, sd] = start.split('-').map(Number)
  const [ey, em, ed] = end.split('-').map(Number)
  return Math.round((Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd)) / 86400000) + 1
}

function TripPreview({
  city,
  name,
  isPublic,
  startDate,
  endDate,
}: {
  city: City | null
  name: string
  isPublic: boolean
  startDate: string
  endDate: string
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-[var(--tint)] p-3">
      <img
        src={city?.images?.[0]?.small_url || city?.images?.[0]?.url || FALLBACK_IMAGE}
        alt={city?.name ?? 'Destination'}
        className="h-20 w-20 shrink-0 rounded-xl object-cover"
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold text-gray-900">
            {name || 'Untitled trip'}
          </p>
          <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-[var(--accent-deep)]">
            {isPublic ? 'Public' : 'Private'}
          </span>
        </div>

        {city && (
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-gray-500">
            <MapPin size={12} className="shrink-0" />
            <span className="truncate">
              {city.name}, {city.country}
            </span>
          </p>
        )}

        <p className="mt-1 truncate text-xs text-gray-500">
          {startDate} → {endDate}
        </p>
      </div>
    </div>
  )
}

function CreateTripForm({ open, onClose }: CreateTripFormProps) {
  const navigate = useNavigate()

  const [step, setStep] = useState(1)

  const [name, setName] = useState('')

  // Text currently inside the destination input
  const [destinationQuery, setDestinationQuery] = useState('')

  // The actual city selected by the user
  const [selectedCity, setSelectedCity] = useState<City | null>(null)

  // Cities returned by the city search endpoint
  const [citySuggestions, setCitySuggestions] = useState<City[]>([])
  const [searchLoading, setSearchLoading] = useState(false)

  const [showCitySuggestions, setShowCitySuggestions] = useState(false)

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [themeDescription, setThemeDescription] = useState('')
  const [is_public, setIsPublic] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const destinationRef = useRef<HTMLDivElement>(null)

  const totalSteps = 3
  const progress = ((step - 1) / (totalSteps - 1)) * 100

  const today = toISODate(new Date())

  useEffect(() => {
    if (!open) return

    const query = destinationQuery.trim()

    if (query.length < 1) {
      setCitySuggestions([])
      setSearchLoading(false)
      return
    }

    const controller = new AbortController()
    setSearchLoading(true)

    const timeout = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/city/search/?name=${encodeURIComponent(query)}&limit=8`,
          {
            method: 'GET',
            credentials: 'include',
            signal: controller.signal,
          },
        )

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.detail || 'Failed to search cities.')
        }

        setCitySuggestions(result.data?.places ?? [])
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return // superseded by a newer keystroke, ignore
        }
        setError(
          err instanceof Error ? err.message : 'Failed to search cities.',
        )
      } finally {
        setSearchLoading(false)
      }
    }, 300) // debounce delay

    return () => {
      clearTimeout(timeout)
      controller.abort()
    }
  }, [destinationQuery, open])

  /*
   * Close city suggestions when clicking outside.
   */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        destinationRef.current &&
        !destinationRef.current.contains(event.target as Node)
      ) {
        setShowCitySuggestions(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const resetForm = () => {
    setStep(1)
    setName('')
    setDestinationQuery('')
    setSelectedCity(null)
    setCitySuggestions([])
    setShowCitySuggestions(false)
    setStartDate('')
    setEndDate('')
    setThemeDescription('')
    setError('')
    setIsPublic(false)
    setLoading(false)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const handleCitySelect = (city: City) => {
    setSelectedCity(city)
    setDestinationQuery(city.name)
    setShowCitySuggestions(false)
    setError('')
  }

  const handleDestinationChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const value = event.target.value

    setDestinationQuery(value)
    setShowCitySuggestions(true)
    setError('')

    /*
     * Once the user changes the text manually,
     * the previous selection is no longer valid.
     */
    if (
      selectedCity &&
      value !== selectedCity.name
    ) {
      setSelectedCity(null)
    }
  }

  /*
   * Validation helpers: each returns an error message, or null if valid.
   */
  const validateStep1 = (): string | null => {
    const trimmed = name.trim()
    if (trimmed.length < MIN_NAME_LENGTH) {
      return `Trip name must be at least ${MIN_NAME_LENGTH} characters.`
    }
    if (trimmed.length > MAX_NAME_LENGTH) {
      return `Trip name must be at most ${MAX_NAME_LENGTH} characters.`
    }
    if (!selectedCity) {
      return 'Please select a destination city from the list.'
    }
    return null
  }

  const validateDates = (): string | null => {
    if (!startDate || !endDate) return 'Please select both dates.'
    if (startDate < today) return "Start date can't be in the past."
    if (startDate > addDays(today, MAX_ADVANCE_DAYS)) {
      return 'Start date is too far in the future (max 2 years ahead).'
    }
    if (endDate < startDate) return 'End date cannot be before start date.'
    if (tripLength(startDate, endDate) > MAX_TRIP_DAYS) {
      return `A trip can't be longer than ${MAX_TRIP_DAYS} days.`
    }
    return null
  }

  const handleNext = async () => {
    setError('')

    if (step === 1) {
      const step1Error = validateStep1()
      if (step1Error) {
        setError(step1Error)
        return
      }
    }

    if (step === 2) {
      const dateError = validateDates()
      if (dateError) {
        setError(dateError)
        return
      }

      setLoading(true)
      try {
        const response = await fetch(
          `/api/trips/check-overlap?start_date=${startDate}&end_date=${endDate}`,
          { credentials: 'include' },
        )
        const result = await response.json()
        if (!response.ok) throw new Error(result.detail || 'Could not check your dates.')

        if (result.data) {
          setError(
            `These dates overlap with your trip "${result.data.name}" ` +
            `(${result.data.start_date} to ${result.data.end_date}).`,
          )
          return
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not check your dates.')
        return
      } finally {
        setLoading(false)
      }
    }

    setStep((current) => current + 1)
  }

  const handleBack = () => {
    setError('')
    setStep((current) => current - 1)
  }

  const handleSubmit = async () => {
    setError('')

    const step1Error = validateStep1()
    if (step1Error) {
      setError(step1Error)
      setStep(1)
      return
    }

    const dateError = validateDates()
    if (dateError) {
      setError(dateError)
      setStep(2)
      return
    }

    if (!selectedCity) return // already covered by validateStep1, narrows the type

    setLoading(true)

    try {
      const response = await fetch('/api/trips/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',

        body: JSON.stringify({
          name: name.trim(),
          destination_city_id: selectedCity.id,

          start_date: startDate,
          end_date: endDate,
          theme_description:
            themeDescription.trim() || null,
          is_public,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.detail ||
            'Failed to create trip.',
        )
      }

      const trip: Trip = result.data

      handleClose()
      navigate(`/trips/${trip.id}`)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while creating the trip.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Create a new trip"
    >
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Step {step} of {totalSteps}
          </span>

          <span>
            {Math.round(progress)}%
          </span>
        </div>

        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--tint)]">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>
      </div>

      {/* STEP 1 */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold">
              Where are you going?
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Give your trip a name and choose your destination city.
            </p>
          </div>

          {/* Trip name */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="trip-name"
                className="text-sm font-medium"
              >
                Trip name
              </label>
              <span
                className={`text-xs tabular-nums transition-colors ${
                  name.length >= MAX_NAME_LENGTH - 4
                    ? 'text-red-600'
                    : 'text-muted-foreground'
                }`}
                aria-live="polite"
              >
                {name.length}/{MAX_NAME_LENGTH}
              </span>
            </div>

            <input
              id="trip-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError('')
              }}
              placeholder="Summer in Morocco"
              maxLength={MAX_NAME_LENGTH}
              className={`
                h-11 w-full rounded-lg border
                bg-background px-3
                outline-none
                transition-colors
                ${
                  name.length >= MAX_NAME_LENGTH
                    ? 'focus:border-red-600 border-red-500'
                    : 'focus:border-primary'
                }
              `}
            />
          </div>

          {/* Destination */}
          <div
            ref={destinationRef}
            className="relative space-y-2"
          >
            <label
              htmlFor="destination"
              className="text-sm font-medium"
            >
              Destination
            </label>

            <div className="relative">
              <MapPin
                size={18}
                className="
                  absolute left-3 top-1/2
                  -translate-y-1/2
                  text-muted-foreground
                "
              />

              <input
                id="destination"
                type="text"
                value={destinationQuery}
                onChange={handleDestinationChange}
                onFocus={() => {
                  if (
                    destinationQuery.trim().length > 0
                  ) {
                    setShowCitySuggestions(true)
                  }
                }}
                placeholder={
                  searchLoading ? 'Searching...' : 'Search for a city...'
                }
                autoComplete="off"
                className={`
                  h-11 w-full rounded-lg border
                  bg-background pl-10 pr-10
                  outline-none
                  transition-colors
                  focus:border-primary
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                  ${
                    selectedCity
                      ? 'border-green-500'
                      : ''
                  }
                `}
              />

              {selectedCity && (
                <Check
                  size={18}
                  className="
                    absolute right-3 top-1/2
                    -translate-y-1/2
                    text-green-600
                  "
                />
              )}
            </div>

            {/* Selected city confirmation */}
            {selectedCity && (
              <div className="flex items-center gap-2 text-sm text-green-600">
                <Check size={15} />

                <span>
                  {selectedCity.name},{' '}
                  {selectedCity.country}
                </span>
              </div>
            )}

            {/* City suggestions */}
            {showCitySuggestions &&
              !selectedCity &&
              destinationQuery.trim().length > 0 && (
                <div
                  className="
                    absolute left-0 right-0 top-full z-50 mt-2
                    overflow-hidden rounded-2xl border
                    bg-white shadow-xs
                  "
                >
                  {searchLoading ? (
                    <div className="px-4 py-4 text-sm text-muted-foreground">
                      Searching...
                    </div>
                  ) : citySuggestions.length > 0 ? (
                    <div className="max-h-64 overflow-y-auto py-1">
                      {citySuggestions.map((city) => (
                        <button
                          key={city.id}
                          type="button"
                          onClick={() => handleCitySelect(city)}
                          className="
                            flex w-full items-center gap-3
                            px-4 py-3 text-left
                            transition-colors
                            hover:bg-muted
                          "
                        >
                          <div
                            className="
                              flex h-9 w-9 shrink-0
                              items-center justify-center
                              rounded-full
                              bg-primary/10
                            "
                          >
                            <MapPin size={17} className="text-primary" />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {city.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {city.country}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="px-4 py-4">
                      <p className="text-sm font-medium">No cities found</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Try another city name.
                      </p>
                    </div>
                  )}
                </div>
              )}
          </div>

          {/* Visibility */}
          <div className="px-1 py-2">
            <h3 className="mb-3 text-base font-bold text-gray-900">
              Visibility
            </h3>

            <div className="space-y-2">
              {/* Public */}
              <button
                type="button"
                onClick={() => setIsPublic(true)}
                className="
                  flex w-full items-center gap-3
                  rounded-lg p-3 text-left
                  transition-colors
                  hover:bg-muted/50
                "
              >
                <div
                  className={`
                    flex h-5 w-5 shrink-0
                    items-center justify-center
                    rounded-full border-2
                    ${
                      is_public
                        ? 'border-[var(--accent)]'
                        : 'border-gray-300'
                    }
                  `}
                >
                  {is_public && (
                    <div className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
                  )}
                </div>

                <Globe
                  size={18}
                  className="text-muted-foreground"
                />

                <div>
                  <p className="font-medium text-gray-900">
                    Public
                  </p>

                  <p className="text-sm text-gray-500">
                    Anyone can see this trip
                  </p>
                </div>
              </button>

              {/* Private */}
              <button
                type="button"
                onClick={() => setIsPublic(false)}
                className="
                  flex w-full items-center gap-3
                  rounded-lg p-3 text-left
                  transition-colors
                  hover:bg-muted/50
                "
              >
                <div
                  className={`
                    flex h-5 w-5 shrink-0
                    items-center justify-center
                    rounded-full border-2
                    ${
                      !is_public
                        ? 'border-[var(--accent)]'
                        : 'border-gray-300'
                    }
                  `}
                >
                  {!is_public && (
                    <div className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
                  )}
                </div>

                <Lock
                  size={18}
                  className="text-muted-foreground"
                />

                <div>
                  <p className="font-medium text-gray-900">
                    Private
                  </p>

                  <p className="text-sm text-gray-500">
                    Only you and trip members can see this trip
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold">
              When are you going?
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Choose the start and end dates for your trip.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Start date */}
            <div className="space-y-2">
              <label
                htmlFor="start-date"
                className="text-sm font-medium"
              >
                Start date
              </label>

              <input
                id="start-date"
                type="date"
                value={startDate}
                min={today}
                max={addDays(today, MAX_ADVANCE_DAYS)}
                onChange={(e) => {
                  const value = e.target.value
                  setStartDate(value)
                  setError('')
                  // clear the end date if it is no longer valid
                  if (
                    endDate &&
                    value &&
                    (endDate < value || tripLength(value, endDate) > MAX_TRIP_DAYS)
                  ) {
                    setEndDate('')
                  }
                }}
                className="
                  h-11 w-full rounded-lg border
                  bg-background px-3
                  outline-none
                  focus:border-primary
                "
              />
            </div>

            {/* End date */}
            <div className="space-y-2">
              <label
                htmlFor="end-date"
                className="text-sm font-medium"
              >
                End date
              </label>

              <input
                id="end-date"
                type="date"
                value={endDate}
                min={startDate || today}
                max={startDate ? addDays(startDate, MAX_TRIP_DAYS - 1) : undefined}
                onChange={(e) => {
                  setEndDate(e.target.value)
                  setError('')
                }}
                className="
                  h-11 w-full rounded-lg border
                  bg-background px-3
                  outline-none
                  focus:border-primary
                "
              />
            </div>
          </div>

          {startDate && endDate && endDate >= startDate && (
            <p className="text-xs text-muted-foreground">
              {tripLength(startDate, endDate)} days (max {MAX_TRIP_DAYS})
            </p>
          )}

          {startDate &&
            endDate &&
            endDate >= startDate && (
              <TripPreview
                city={selectedCity}
                name={name}
                isPublic={is_public}
                startDate={startDate}
                endDate={endDate}
              />
            )}
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold">
              Tell us about the trip
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Add a short description. You can skip this.
            </p>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="description"
                className="text-sm font-medium"
              >
                Description
              </label>
              <span
                className={`text-xs tabular-nums transition-colors ${
                  themeDescription.length >= MAX_DESCRIPTION_LENGTH - 20
                    ? 'text-red-600'
                    : 'text-muted-foreground'
                }`}
                aria-live="polite"
              >
                {themeDescription.length}/{MAX_DESCRIPTION_LENGTH}
              </span>
            </div>

            <textarea
              id="description"
              value={themeDescription}
              onChange={(e) =>
                setThemeDescription(e.target.value)
              }
              placeholder="A summer adventure with friends..."
              rows={5}
              maxLength={MAX_DESCRIPTION_LENGTH}
              className="
                w-full resize-none rounded-lg border
                bg-background p-3
                outline-none
                focus:border-primary
              "
            />
          </div>

          {/* Preview */}
          <TripPreview
            city={selectedCity}
            name={name}
            isPublic={is_public}
            startDate={startDate}
            endDate={endDate}
          />
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="mt-4 rounded-xl bg-rose-500/10 p-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      {/* Buttons */}
      <div className="mt-8 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={
            step === 1
              ? handleClose
              : handleBack
          }
          disabled={loading}
        >
          {step === 1 ? 'Cancel' : 'Back'}
        </Button>

        {step < totalSteps ? (
          <Button onClick={handleNext} disabled={loading}>
            Next
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading
              ? 'Creating...'
              : 'Create trip'}
          </Button>
        )}
      </div>
    </Modal>
  )
}

export default CreateTripForm