import { useState } from 'react'
import { useNavigate } from 'react-router'
import Modal from '@/components/common/Modal'
import Button from '@/components/common/Button'
import { Lock, Globe } from "lucide-react"

interface CreateTripFormProps {
  open: boolean
  onClose: () => void
}

interface Trip {
  id: string
}

function CreateTripForm({ open, onClose }: CreateTripFormProps) {
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [name, setName] = useState('')
  const [destinationPlaceId, setDestinationPlaceId] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [themeDescription, setThemeDescription] = useState('')
  const [is_public, setIspublic] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const totalSteps = 3
  const progress = ((step - 1) / totalSteps) * 100

  const resetForm = () => {
    setStep(1)
    setName('')
    setDestinationPlaceId('')
    setStartDate('')
    setEndDate('')
    setThemeDescription('')
    setError('')
    setIspublic(false)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const handleNext = () => {
    setError('')

    if (step === 1) {
      if (name.trim().length < 6) {
        setError('Trip name must be at least 6 characters.')
        return
      }

      if (!destinationPlaceId.trim()) {
        setError('Please enter a destination.')
        return
      }
    }

    if (step === 2) {
      if (!startDate || !endDate) {
        setError('Please select both dates.')
        return
      }

      if (endDate < startDate) {
        setError('End date cannot be before start date.')
        return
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
          destination_place_id: destinationPlaceId.trim(),
          start_date: startDate,
          end_date: endDate,
          theme_description: themeDescription.trim() || null,
          is_public: is_public,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Failed to create trip.')
      }

      const trip: Trip = result.data

      handleClose()
      navigate(`/trips/${trip.id}`)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while creating the trip.'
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
          <span>Step {step} of {totalSteps}</span>

          <span>
            {Math.round(progress)}%
          </span>
        </div>

        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold">
              Where are you going?
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Give your trip a name and choose the destination.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="trip-name"
              className="text-sm font-medium"
            >
              Trip name
            </label>

            <input
              id="trip-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Summer in Japan"
              className="
                h-11 w-full rounded-lg border
                bg-background px-3
                outline-none
                transition-colors
                focus:border-primary
              "
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="destination"
              className="text-sm font-medium"
            >
              Destination
            </label>

            <input
              id="destination"
              type="text"
              value={destinationPlaceId}
              onChange={(e) => setDestinationPlaceId(e.target.value)}
              placeholder="Japan"
              className="
                h-11 w-full rounded-lg border
                bg-background px-3
                outline-none
                transition-colors
                focus:border-primary
              "
            />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3">
            <div className="flex items-center gap-3">
                <p className="mt-1 text-sm text-muted-foreground flex items-center gap-1">
                  {is_public ? <Globe size={14} /> : <Lock size={14} />}
                  {is_public ? "Public trip" : "Private trip"}
                </p>

                <div>
                    <p className="font-medium text-gray-900">
                        {is_public ? "Public" : "Private"}
                    </p>

                    <p className="text-sm text-gray-500">
                        {is_public ? "Anyone can see this trip" : "Only you can see this trip"}
                    </p>
                </div>
            </div>

            <button
                type="button"
                role="switch"
                aria-checked={is_public}
                onClick={() => setIspublic(!is_public)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    is_public ? "bg-black" : "bg-gray-300"
                }`}
            >
                <span
                    className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                        is_public ? "translate-x-5" : "translate-x-0"
                    }`}
                />
            </button>
        </div>
        </div>
      )}

      {/* Step 2 */}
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
                onChange={(e) => setStartDate(e.target.value)}
                className="
                  h-11 w-full rounded-lg border
                  bg-background px-3
                  outline-none
                  focus:border-primary
                "
              />
            </div>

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
                onChange={(e) => setEndDate(e.target.value)}
                className="
                  h-11 w-full rounded-lg border
                  bg-background px-3
                  outline-none
                  focus:border-primary
                "
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 3 */}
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

          <div className="space-y-2">
            <label
              htmlFor="description"
              className="text-sm font-medium"
            >
              Description
            </label>

            <textarea
              id="description"
              value={themeDescription}
              onChange={(e) => setThemeDescription(e.target.value)}
              placeholder="A summer adventure with friends..."
              rows={5}
              className="
                w-full resize-none rounded-lg border
                bg-background p-3
                outline-none
                focus:border-primary
              "
            />
          </div>

          {/* Preview */}
          <div className="rounded-xl bg-muted/50 p-4">
            <p className="text-sm font-medium">
              {name}
            </p>

            <p className="mt-1 text-sm text-muted-foreground">
              {destinationPlaceId}
            </p>

            <p className="mt-1 text-sm text-muted-foreground">
              {startDate} → {endDate}
            </p>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {/* Buttons */}
      <div className="mt-8 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={step === 1 ? handleClose : handleBack}
        >
          {step === 1 ? 'Cancel' : 'Back'}
        </Button>

        {step < totalSteps ? (
          <Button onClick={handleNext}>
            Next
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create trip'}
          </Button>
        )}
      </div>
    </Modal>
  )
}

export default CreateTripForm