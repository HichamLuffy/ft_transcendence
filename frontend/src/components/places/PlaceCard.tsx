import { Link } from "react-router";
import { MapPin, Bookmark } from "lucide-react";
import { useToast } from "@/providers/ToastProvider";
import { useBucketlist } from "@/providers/BucketlistContext";

interface PlaceImage {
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
  avg_rating?: number | null;
  review_count?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  visited_count?: number | null
}

function getCover(place: Place, small = false): string | null {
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
    className="group block w-full cursor-pointer shadow-2xs p-2 rounded-3xl"
  >
    {/* Image only */}
    <div className="relative aspect-9/5 w-full overflow-hidden rounded-2xl bg-muted">
      {cover ? (
        <img
          src={cover}
          alt={place.name}
          onError={(e) => {
            e.currentTarget.src = "/placedefault.png";
            e.currentTarget.onerror = null; 
          }}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:opacity-80"
        />
      ) : (
        <img
          src={"/placedefault.png"}
          alt={place.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:opacity-80"
        />
      )}
    </div>

    {/* Text below the image */}
    <div className="mt-2 flex items-start justify-between gap-2">
      <div className="min-w-0 pl-3 pb-2">
        <h3 className="text-base font-bold text-gray-900">{place.name}</h3>
        {place.city && (
          <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin size={12} />
            <span>{place.city}</span>
          </div>
        )}
        {place.avg_rating != undefined && place.avg_rating >= 0 && (
            <p className="rounded-sm text-muted-foreground text-sm">⭐{place.avg_rating.toFixed(1)}</p>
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