import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react"
import { Link } from "react-router"
import Button from "@/components/common/Button"
import Modal from "@/components/common/Modal"
import type { TripImage } from "./types"

interface ImageViewerModalProps {
    image: TripImage | null
    onClose: () => void
    onPrev?: () => void
    onNext?: () => void
    canDelete: boolean
    deleting: boolean
    onDelete: (image: TripImage) => void
}

function ImageViewerModal({
    image,
    onClose,
    onPrev,
    onNext,
    canDelete,
    deleting,
    onDelete,
}: ImageViewerModalProps) {
    const [confirming, setConfirming] = useState(false)

    // Back to the normal button whenever another photo is shown.
    useEffect(() => {
        setConfirming(false)
    }, [image?.id])

    useEffect(() => {
        if (!image) return

        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "ArrowLeft") onPrev?.()
            if (e.key === "ArrowRight") onNext?.()
        }

        window.addEventListener("keydown", handleKey)
        return () => window.removeEventListener("keydown", handleKey)
    }, [image, onPrev, onNext])

    if (!image) return null

    const date = new Date(image.created_at).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
    })

    return (
        <Modal open onClose={onClose} title="Photo" className="max-w-3xl">
            <div className="space-y-4">
                <div className="relative flex items-center justify-center rounded-xl bg-gray-100">
                    <img
                        src={image.url}
                        alt={image.description ?? "Trip photo"}
                        className="max-h-[60vh] w-full rounded-xl object-contain"
                    />

                    {onPrev && (
                        <button
                            type="button"
                            onClick={onPrev}
                            aria-label="Previous photo"
                            className="absolute left-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow transition-colors hover:bg-white"
                        >
                            <ChevronLeft size={18} />
                        </button>
                    )}

                    {onNext && (
                        <button
                            type="button"
                            onClick={onNext}
                            aria-label="Next photo"
                            className="absolute right-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow transition-colors hover:bg-white"
                        >
                            <ChevronRight size={18} />
                        </button>
                    )}
                </div>

                {image.description && (
                    <p className="whitespace-pre-wrap text-sm [overflow-wrap:anywhere]">{image.description}</p>
                )}

                <div className="flex items-center justify-between gap-3">
                    <Link
                        to={`/profile/${image.uploaded_by}`}
                        className="flex min-w-0 items-center gap-2.5 rounded-lg hover:opacity-80"
                    >
                        <span className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-accent">
                            <img
                                src={image.uploader_image_url || "/default.png"}
                                alt=""
                                className="h-full w-full object-cover"
                            />
                        </span>
                        <span className="min-w-0">
                            <span className="block truncate text-sm font-medium">
                                {image.uploader_full_name}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                                {date}
                            </span>
                        </span>
                    </Link>

                    {canDelete &&
                        (confirming ? (
                            <div className="flex shrink-0 items-center gap-2">
                                <Button
                                    variant="secondary"
                                    onClick={() => setConfirming(false)}
                                    disabled={deleting}
                                >
                                    Keep
                                </Button>
                                <Button
                                    variant="primary"
                                    className="bg-red-600 hover:bg-red-700"
                                    onClick={() => onDelete(image)}
                                    disabled={deleting}
                                >
                                    {deleting ? "Deleting..." : "Delete photo"}
                                </Button>
                            </div>
                        ) : (
                            <Button
                                variant="ghost"
                                className="flex shrink-0 items-center gap-1.5 text-red-600"
                                onClick={() => setConfirming(true)}
                            >
                                <Trash2 size={16} />
                                Delete
                            </Button>
                        ))}
                </div>
            </div>
        </Modal>
    )
}

export default ImageViewerModal