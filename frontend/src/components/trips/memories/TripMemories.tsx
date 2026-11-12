import { useEffect, useState } from "react"
import { ImagePlus, Images } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import Button from "@/components/common/Button"
import UploadImageModal from "./Uploadimagemodal"
import ImageViewerModal from "./ImageViewerModal"
import type { TripImage, TripImageList } from "./types"
import TripImageCard from "./Tripimagecard"
import { EmptyState } from "@/components/common/EmptyState"

interface TripMemoriesProps {
    tripId: string
    isMember: boolean
    currentUserId?: string
    currentUserRole: "creator" | "organizer" | "member"
}

function TripMemories({
    tripId,
    isMember,
    currentUserId,
    currentUserRole,
}: TripMemoriesProps) {
    const { showToast } = useToast()

    const [images, setImages] = useState<TripImage[]>([])
    const [limit, setLimit] = useState(0)
    const [loading, setLoading] = useState(true)
    const [failed, setFailed] = useState(false)

    const [uploadOpen, setUploadOpen] = useState(false)
    const [viewedId, setViewedId] = useState<string | null>(null)
    const [deleting, setDeleting] = useState(false)

    useEffect(() => {
        let cancelled = false

        const fetchImages = async () => {
            setLoading(true)
            setFailed(false)

            try {
                const res = await customFetch(`/trips/${tripId}/images`)
                const data = res.data as TripImageList

                if (!cancelled) {
                    setImages(data.images)
                    setLimit(data.limit)
                }
            } catch {
                if (!cancelled) setFailed(true)
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        fetchImages()

        return () => {
            cancelled = true
        }
    }, [tripId])

    const viewedIndex = images.findIndex((image) => image.id === viewedId)
    const viewedImage = viewedIndex >= 0 ? images[viewedIndex] : null
    const isFull = limit > 0 && images.length >= limit

    const canDelete = (image: TripImage) =>
        isMember &&
        (image.uploaded_by === currentUserId ||
            currentUserRole === "creator" ||
            currentUserRole === "organizer")

    const handleUploaded = (image: TripImage) => {
        setImages((current) => [image, ...current])
    }

    const handleDelete = async (image: TripImage) => {
        if (deleting) return

        setDeleting(true)

        try {
            await customFetch(`/trips/${tripId}/images/${image.id}`, {
                method: "DELETE",
            })

            setImages((current) => current.filter((i) => i.id !== image.id))
            setViewedId(null)
        } catch (err) {
            showToast(
                err instanceof Error ? err.message : "Could not delete the image",
                "error"
            )
        } finally {
            setDeleting(false)
        }
    }

    return (
        <section className="space-y-3 pb-6">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-baseline gap-2">
                    <h2 className="text-lg font-semibold">Memories</h2>
                    {limit > 0 && (
                        <span className="text-xs text-muted-foreground">
                            {images.length}/{limit}
                        </span>
                    )}
                </div>

                {isMember && (
                    <Button
                        variant="secondary"
                        shape="pill"
                        className="flex items-center gap-2 border"
                        onClick={() => setUploadOpen(true)}
                        disabled={loading || isFull}
                        title={isFull ? "This trip reached its photo limit" : undefined}
                    >
                        <ImagePlus size={16} />
                        <span className="max-md:hidden">Add photo</span>
                    </Button>
                )}
            </div>

            {loading ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {Array.from({ length: 3 }, (_, i) => (
                        <div
                            key={i}
                            className="aspect-square animate-pulse rounded-lg bg-gray-100"
                        />
                    ))}
                </div>
            ) : failed ? (
                <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                    Photos aren&rsquo;t available for this trip.
                </p>
            ) : images.length === 0 ? (
                <EmptyState
                    title="No photos yet"
                    message={isMember
                        ? "Share the first photo from this trip!"
                        : "Photos from this trip will appear here."}
                    icon={Images}
                />
            ) : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {images.map((image) => (
                        <TripImageCard
                            key={image.id}
                            image={image}
                            onOpen={(img) => setViewedId(img.id)}
                        />
                    ))}
                </div>
            )}

            {isMember && (
                <UploadImageModal
                    open={uploadOpen}
                    onClose={() => setUploadOpen(false)}
                    tripId={tripId}
                    onUploaded={handleUploaded}
                />
            )}

            <ImageViewerModal
                image={viewedImage}
                onClose={() => setViewedId(null)}
                onPrev={
                    viewedIndex > 0
                        ? () => setViewedId(images[viewedIndex - 1].id)
                        : undefined
                }
                onNext={
                    viewedIndex >= 0 && viewedIndex < images.length - 1
                        ? () => setViewedId(images[viewedIndex + 1].id)
                        : undefined
                }
                canDelete={viewedImage ? canDelete(viewedImage) : false}
                deleting={deleting}
                onDelete={handleDelete}
            />
        </section>
    )
}

export default TripMemories