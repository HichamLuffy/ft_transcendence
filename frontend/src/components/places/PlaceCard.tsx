
import { Link } from "react-router";
import { MapPin, Bookmark } from "lucide-react";
import { useState } from "react"
import { useToast } from "@/providers/ToastProvider";
// import { customFetch } from "@/lib/utils";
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
  // continent?: string | null;
  images?: PlaceImage[];
  city?: string | null;
  tags?: string[];
  top_category?: string | null;
  avg_rating?: number | null;
  review_count?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  visited_count?: number | null
  // bucket_list_existance?: boolean | null
}

// images[0] is always the cover (create_place prepends cover_photo_url).
// Pass small = true to prefer the 400px version (good for cards).
export function getCover(place: Place, small = false): string | null {
  const img = place.images?.[0];
  return (small ? img?.small_url : null) ?? img?.url ?? null;
}

// async function send_bucketlist_item(place: Place, showToast: any) {
//   await customFetch("/bucketlist/", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ ...(place?.city ? {place_id: place.id} : {city_id: place.id}) }),
//   })
//   showToast("Review added", "success")
  
// }

function PlaceCard({ place }: { place: Place }) {
  const showToast = useToast()
  const cover = getCover(place, true);
  const { has, toggle } = useBucketlist()
  const kind = place?.city ? "place" : "city"
  const saved = has(kind, place.id)
  // const [bg_bm, setBgBookMark] = useState(false)


  return (
    <Link
      to={`/places/id/${place.id}/?${place?.city ? "kind=place" : "kind=city"}`}
      className="group relative block aspect-4/3 w-full overflow-hidden rounded-2xl bg-muted cursor-pointer"
    >
      <div>
        {place.avg_rating >= 0 ? (
          <div className="absolute top-0 right-0 z-10 text-white mr-3 mt-3 p-2 border-2 rounded-sm border-black bg-blue-400">
            <p>{place.avg_rating?.toFixed(1)}⭐</p>
          </div>
          ) : (null)}
      </div>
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
        <button
        onClick={async (e) => {
          e.preventDefault()
          // setBgBookMark(true)
          // setBgBookMark(true)
          try {
            await toggle(kind, place.id)
            // await customFetch((place?.city ? "/bucketlist/places/": "/bucketlist/cities/"), {
            //   method: "POST",
            //   headers: { "Content-Type": "application/json" },
            //   body: JSON.stringify({ ...(place?.city ? {place_id: place.id} : {city_id: place.id}) }),
            // })
            showToast("Review added", "success")
          }
          catch {
            showToast("Couldn't add to bucket list", "error");
          }
          
        }}
        ><Bookmark className={saved ? "text-blue-500 fill-blue-500" : ""}/></button>
      </div>
    </Link>
  );
}

export default PlaceCard;