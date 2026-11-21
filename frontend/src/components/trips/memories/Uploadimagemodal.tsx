import { useEffect, useRef, useState } from "react"
import { ImagePlus } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import Button from "@/components/common/Button"
import Modal from "@/components/common/Modal"
import {
    ACCEPTED_IMAGE_TYPES,
    MAX_DESCRIPTION_LENGTH,
    MAX_IMAGE_BYTES,
    type TripImage,
} from "./types"

interface UploadImageModalProps {
    open: boolean
    onClose: () => void
    tripId: string
    onUploaded: (image: TripImage) => void
}

const inputClass =
    "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none transition-colors " +
    "focus:border-[var(--accent-deep)] focus:ring-[var(--accent-light)]/50"

function validateFile(file: File): string | null {
    if (file.size === 0) {
        return "This file is empty"
    }
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        return "Only JPEG, PNG or WebP images are allowed"
    }
    if (file.size > MAX_IMAGE_BYTES) {
        return `Image is too large (max ${MAX_IMAGE_BYTES / (1024 * 1024)} MB)`
    }
    return null
}

function UploadImageModal({ open, onClose, tripId, onUploaded }: UploadImageModalProps) {
    const { showToast } = useToast()
    const inputRef = useRef<HTMLInputElement>(null)

    const [file, setFile] = useState<File | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [fileError, setFileError] = useState<string | null>(null)
    const [description, setDescription] = useState("")
    const [dragging, setDragging] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    // Reset the form whenever the modal opens.
    useEffect(() => {
        if (!open) return
        setFile(null)
        setFileError(null)
        setDescription("")
        setDragging(false)
        setSubmitting(false)
    }, [open])

    // Build the preview URL and always release it.
    useEffect(() => {
        if (!file) {
            setPreview(null)
            return
        }
        const url = URL.createObjectURL(file)
        setPreview(url)
        return () => URL.revokeObjectURL(url)
    }, [file])

    if (!open) return null

    const pickFile = (candidate: File | undefined) => {
        if (!candidate) return
        const error = validateFile(candidate)
        setFileError(error)
        setFile(error ? null : candidate)
    }

    const handleSubmit = async () => {
        if (!file || submitting) return

        setSubmitting(true)

        try {
            const body = new FormData()
            body.append("file", file)
            if (description.trim()) body.append("description", description.trim())

            // no Content-Type header: the browser must add the multipart boundary
            const res = await customFetch(`/trips/${tripId}/images`, {
                method: "POST",
                body,
            })

            onUploaded(res.data)
            onClose()
        } catch (err) {
            showToast(
                err instanceof Error ? err.message : "Could not upload the image",
                "error"
            )
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <Modal open={open} onClose={onClose} title="Add a photo" className="max-w-md">
            <div className="space-y-5">
                <div className="space-y-1.5">
                    <input
                        ref={inputRef}
                        type="file"
                        accept={ACCEPTED_IMAGE_TYPES.join(",")}
                        className="sr-only"
                        onChange={(e) => {
                            pickFile(e.target.files?.[0])
                            e.target.value = ""
                        }}
                    />

                    {preview ? (
                        <div className="space-y-2">
                            <img
                                src={preview}
                                alt="Selected photo preview"
                                className="max-h-72 w-full rounded-xl border border-border bg-gray-50 object-contain"
                            />
                            <button
                                type="button"
                                onClick={() => inputRef.current?.click()}
                                className="text-sm font-medium text-[var(--accent-deep)] hover:underline"
                            >
                                Choose a different photo
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            onDragOver={(e) => {
                                e.preventDefault()
                                setDragging(true)
                            }}
                            onDragLeave={() => setDragging(false)}
                            onDrop={(e) => {
                                e.preventDefault()
                                setDragging(false)
                                pickFile(e.dataTransfer.files?.[0])
                            }}
                            className={`flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-10 text-center transition-colors ${
                                dragging
                                    ? "border-[var(--accent-deep)] bg-[var(--accent-light)]/20"
                                    : "border-border hover:border-[var(--accent-deep)] hover:bg-gray-50"
                            }`}
                        >
                            <ImagePlus size={24} className="text-muted-foreground" />
                            <span className="text-sm font-medium">
                                Choose a photo or drop it here
                            </span>
                            <span className="text-xs text-muted-foreground">
                                JPEG, PNG or WebP, up to {MAX_IMAGE_BYTES / (1024 * 1024)} MB
                            </span>
                        </button>
                    )}

                    {fileError && (
                        <p role="alert" className="text-xs text-red-600">
                            {fileError}
                        </p>
                    )}
                </div>

                <div className="space-y-1.5">
                    <label
                        htmlFor="trip-image-description"
                        className="flex items-baseline gap-1.5 text-sm font-medium"
                    >
                        Description
                        <span className="text-xs font-normal text-muted-foreground">
                            optional
                        </span>
                    </label>
                    <textarea
                        id="trip-image-description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        maxLength={MAX_DESCRIPTION_LENGTH}
                        rows={3}
                        placeholder="Where was this taken?"
                        className={`${inputClass} resize-none`}
                    />
                    <p className="text-right text-xs text-muted-foreground">
                        {description.length}/{MAX_DESCRIPTION_LENGTH}
                    </p>
                </div>

                <div className="flex justify-end gap-2 border-t border-border pt-3">
                    <Button variant="secondary" onClick={onClose} disabled={submitting}>
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        onClick={handleSubmit}
                        disabled={!file || submitting}
                    >
                        {submitting ? "Uploading..." : "Upload"}
                    </Button>
                </div>
            </div>
        </Modal>
    )
}

export default UploadImageModal