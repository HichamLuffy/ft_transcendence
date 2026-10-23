
import { Link } from "react-router";
import { MapPin } from "lucide-react";

export interface PlaceImage {
  url?: string | null;
  small_url?: string | null;
}

export interface Place {
  id: string;
  name: string;
  country: string | null;
  city_id: string | null
  // continent?: string | null;
  images?: PlaceImage[];
  city?: string | null;
  tags?: string[];
  top_category?: string | null;
  avg_rating?: float | null;
  review_count?: string | null;
  latitude?: number | null;
  longitude?: number | null;

}

// images[0] is always the cover (create_place prepends cover_photo_url).
// Pass small = true to prefer the 400px version (good for cards).
export function getCover(place: Place, small = false): string | null {
  const img = place.images?.[0];
  return (small ? img?.small_url : null) ?? img?.url ?? null;
}

function PlaceCard({ place }: { place: Place }) {
  const cover = getCover(place, true);

  return (
    <Link
      to={`/places/id/${place.id}/?${place?.city ? "kind=place" : "kind=city"}`} alt={`/city/id/${place.id}?${place?.city ? "kind=place" : "kind=city"}`}
      className="group relative block aspect-4/3 w-full overflow-hidden rounded-2xl bg-muted cursor-pointer"
    >
      {cover ? (
        <img
          src={cover}
          alt={place.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div className="h-full w-full bg-muted" />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

      <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
        <h3 className="text-lg font-semibold leading-tight">{place.name}</h3>
        {place.country && (
          <div className="mt-0.5 flex items-center gap-1 text-xs text-white/80">
            <MapPin size={12} />
            <span>{place.country}</span>
          </div>
        )}
      </div>
    </Link>
  );
}

export default PlaceCard;