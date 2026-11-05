
import { Link } from "react-router";
import { MapPin, Bookmark } from "lucide-react";
import { useToast } from "@/providers/ToastProvider";
import { useBucketlist } from "@/providers/BucketlistProvider";

export interface PlaceImage {
  url?: string | null;
  small_url?: string | null;
}

export interface Place {
  id: string;
  name: string;
  country: string | null;
  city_id: string | null
  images?: PlaceImage[];
  city?: string | null;
  tags?: string[];
  top_category?: string | null;
  avg_rating?: number | null;
  review_count?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  visited_count?: number | null
}

export function getCover(place: Place, small = false): string | null {
  const img = place.images?.[0];
  return (small ? img?.small_url : null) ?? img?.url ?? null;
}

function PlaceCard({ place }: { place: Place }) {
  const { showToast } = useToast()
  const cover = getCover(place, true);
  const { has, toggle } = useBucketlist()
  const kind = place?.city ? "place" : "city"
  const saved = has(kind, place.id)

  return (
  <Link
    to={`/places/id/${place.id}/?${place?.city ? "kind=place" : "kind=city"}`}
    className="group block w-full cursor-pointer border-2 border-muted-foreground rounded-2xl"
  >
    {/* Image only */}
    <div className="relative aspect-4/3 w-full overflow-hidden rounded-t-2xl bg-muted">
      {cover ? (
        <img
          src={cover}
          alt={place.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:opacity-80"
        />
      ) : (
        <div className="h-full w-full bg-muted" />
      )}
    </div>

    {/* Text below the image */}
    <div className="mt-2 flex items-start justify-between gap-2">
      <div className="min-w-0 pl-3 pb-2">
        <h3 className="truncate text-base font-semibold leading-tight">{place.name}</h3>
        {place.city && (
          <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin size={12} />
            <span className="truncate">{place.city}</span>
          </div>
        )}
        {place.avg_rating != undefined && place.avg_rating >= 0 && (
            <p className="rounded-sm text-muted-foreground pb-2 text-sm">⭐{place.avg_rating.toFixed(1)}</p>
        )}
      </div>
      <div className="pr-3 pt-1">
          <Bookmark
            className={`xshrink-0 ${saved ? "fill-blue-500 text-blue-500" : "text-muted-foreground"}`}
            onClick={async (e) => {
              e.preventDefault()
              try {
                await toggle(kind, place.id)
                showToast(saved ? "Removed from bucket list" : "Added to bucket list", "success")
              }
              catch {
                showToast("Couldn't update bucket list", "error");
              }
            }}
          />

      </div>
    </div>
  </Link>
    );
}

export default PlaceCard;