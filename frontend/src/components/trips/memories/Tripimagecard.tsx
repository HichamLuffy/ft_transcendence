import { useState } from "react"
import { ImageOff } from "lucide-react"
import type { TripImage } from "./types"

interface TripImageCardProps {
    image: TripImage
    onOpen: (image: TripImage) => void
}

function TripImageCard({ image, onOpen }: TripImageCardProps) {
    const [failed, setFailed] = useState(false)

    return (
        <button
            type="button"
            onClick={() => onOpen(image)}
            aria-label={`Open photo by ${image.uploader_full_name}`}
            className="group relative aspect-square overflow-hidden rounded-xl bg-gray-100 outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-deep)]"
        >
            {failed ? (
                <span className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <ImageOff size={22} />
                </span>
            ) : (
                <img
                    src={image.url}
                    alt={image.description ?? "Trip photo"}
                    loading="lazy"
                    onError={() => setFailed(true)}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
            )}

            {/* Hover details. Touch screens have no hover, so they just tap to open. */}
            <span
                className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-1 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-3 pb-2.5 pt-12 text-left text-white opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 [@media(hover:none)]:hidden"
            >
                <span className="flex items-center gap-2">
                    <span className="h-6 w-6 shrink-0 overflow-hidden rounded-full bg-accent ring-1 ring-white/60">
                        <img
                            src={image.uploader_image_url || "/default.png"}
                            alt=""
                            className="h-full w-full object-cover"
                        />
                    </span>
                    <span className="truncate text-xs font-medium">
                        {image.uploader_full_name}
                    </span>
                </span>

                {image.description && (
                    <span className="mt-1.5 line-clamp-2 [overflow-wrap:anywhere] block text-xs leading-snug text-white/85">
                        {image.description}
                    </span>
                )}
            </span>
        </button>
    )
}

export default TripImageCard