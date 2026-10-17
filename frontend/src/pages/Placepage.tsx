import { useEffect, useMemo, useState, useRef } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Users, Star, MessagesSquare, CalendarDays, ExternalLink, MapPin } from "lucide-react";
import { customFetch } from "@/lib/utils";
import { useToast } from "@/providers/ToastProvider";
import Loading from "@/components/Loading";
import { getCover, type Place, type PlaceImage } from "@/components/places/PlaceCard";
import type { TripMember } from "@/components/trips/Tripsettingsmodal";
// import Button from "@/components/common/Button";

// Matches PlacesRead on the backend (id, name, lat/lng + PlacesBase fields)
interface PlaceDetail extends Place {
  city?: string | null;
  tags?: string[];
  top_category?: string | null;
  avg_rating?: float | null;
  review_count?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

export interface TripCity {
  id: string
  name: string | null
  country: string | null
  category: string | null
  images: string[]
}

export interface TripDetail {
  id: string
  name: string
  start_date: string
  end_date: string
  theme_description: string | null
  is_public: boolean
  destination_city_id: string
  created_at: string
  city: TripCity
  created_by: string
  conversation_id: string | null
  members: TripMember[]
}


function PlacePage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();

  const [place, setPlace] = useState<PlaceDetail | null>(null);
  // const [allPlaces, setAllPlaces] = useState<PlaceDetail[]>([]);
  const allPlaces = useRef<PlaceDetail[]>([])
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selected, setSelected] = useState(0);
  const [nearby, setNearby] = useState<{ places: PlaceDetail[]; distances: number[] }>({places: [], distances: []})
  const [trips, setTrips] = useState<TripDetail[]>([])
  const [rating, setRating] = useState(0)

  // Load this place
  useEffect(() => {
    if (!id)
      return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setSelected(0);

    customFetch(`/places/id/${id}`)
      .then((res) => {
        if (!cancelled)
          setPlace(res.data);
      })
      .catch((err) => {
        if (cancelled)
          return;
        customFetch(`/city/id/${id}`).then((res2) => {
          if (!cancelled)
            setPlace(res2.data)
        })
        .catch((error) => {
          setPlace(null);
          setNotFound(true);
          showToast(error instanceof Error ? error.message : "Could not load place", "error");
        }).finally(() => {
          if (!cancelled)
            setLoading(false)
        })
      })
      .finally(() => {
        if (!cancelled)
          setLoading(false);
      });
    return () => { cancelled = true; };

  }, [id]);

  useEffect(() => {
    if (!place || !place.latitude ||!place.longitude){
      setNearby({ places: [], distances: [] })
      return;
    }
    let cancelled = false
    let end_point = place.city ? "/places/nearby/" : "/city/nearby/"
    let path = `${end_point}?lat=${place.latitude}&long=${place.longitude}&exclude=${place.id}`

    customFetch(path).then((res) => {
      if (!cancelled)
        setNearby(res.data)
    })
    .catch(() => {
      if (!cancelled)
        setNearby({ places: [], distances: [] })
    })
    return () => { cancelled = true; };
  }, [place])


  const cityId = place ? (place.city ? place.city_id : place.id) : null


  useEffect(() => {
    if (!cityId){
      setTrips([])
      return ;
    }
    let cancelled = false
    customFetch(`/trips/${place?.city_id}/travelers`)
    .then((res) => {
      if (!cancelled)
        setTrips(res.data)
      console.log(res.data)
    })
    .catch(() => {
      if (!cancelled)
        setTrips([])
    })
    return () => { cancelled = true }
  }, [cityId])

  // function handlesubmit() {
    // console.log("apah")
    // console.log(`apah: ${trips}` )
  // }


  // De-duplicate images (the cover is also stored as images[0])
  const gallery: PlaceImage[] = useMemo(() => {
    const seen = new Set<string>();
    return (place?.images ?? []).filter((img) => {
      if (!img.url || seen.has(img.url))
        return false;
      seen.add(img.url);
      return true;
    });
  }, [place]);



  if (loading)
    return <Loading className="h-full" message="Loading place" />;

  if (notFound || !place) {
    return (
      <div className="p-6">
        <Link to="/search" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={16} /> Back to Discover
        </Link>
        <p className="mt-6 text-muted-foreground">This place doesn't exist.</p>
      </div>
    );
  }

  const hero = gallery[selected]?.url ?? getCover(place);
  const subtitle = [place.city, place.country].filter(Boolean).join(", ");
  const hasCoords = place.latitude != null && place.longitude != null;

  return (
    <div className="flex flex-col gap-6 p-6 lg:flex-row">
      {/* ---------- Main column ---------- */}
      <div className="min-w-0 flex-1 space-y-6">
        {/* Hero */}
        <div className="relative h-72 w-full overflow-hidden rounded-2xl bg-muted md:h-96">
          {hero && <img src={hero} alt={place.name} className="h-full w-full object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

          <Link
            to="/search"
            className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-black/40 px-3 py-1.5 text-xs text-white backdrop-blur hover:bg-black/60"
          >
            <ArrowLeft size={14} /> Back
          </Link>

          <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
            {subtitle && (
              <div className="flex items-center gap-1 text-xs text-white/80">
                <MapPin size={12} />
                <span>{subtitle}</span>
              </div>
            )}
            <h1 className="mt-1 text-3xl font-bold leading-tight">{place.name}</h1>
          </div>
        </div>

        {/* Thumbnails */}
        {gallery.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {gallery.map((img, i) => (
              <button
                key={img.url}
                onClick={() => setSelected(i)}
                className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  i === selected ? "border-foreground" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img src={img.small_url ?? img.url ?? ""} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <Stat icon={<Users size={18} />} label="visited" value={"—"} />
          <Stat icon={<MessagesSquare size={18} />} label="avg rating" value={String(place.avg_rating ?? 0)} />
          <Stat icon={<CalendarDays size={18} />} label="reviews" value={String(place.review_count ?? 0)} />
          <Stat icon={<Star size={18} />} label="best time" value={"—"} />
        </div>

        {/* Tags */}
        {!!place.tags?.length && (
          <div>
            <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Good for</h2>
            <div className="flex flex-wrap gap-2">
              {place.tags.map((t) => (
                <span key={t} className="rounded-full border px-3 py-1 text-sm">
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}
        {(trips.length === 0) ? (
        <div>
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">available trips to {place.name}</h2>
          <p className="text-sm font-semibold text-muted-foreground">no available trips here for now</p>
        </div>
        ) : (
        <div>
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">available trips to {place.name}</h2>
          

        </div>
        )}
      </div>

      {/* ---------- Side column ---------- */}
      <aside className="w-full shrink-0 space-y-4 lg:w-80">
        {hasCoords && (
          <div className="rounded-2xl border p-4">
            <p className="text-sm font-semibold text-muted-foreground">Location</p>
            <p className="mt-2 text-sm">
              {place.latitude!.toFixed(4)}, {place.longitude!.toFixed(4)}
            </p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-sm text-blue-600 hover:underline"
            >
              Open in map <ExternalLink size={12} />
            </a>
          </div>
        )}

        {nearby.places.length > 0 && (
          <div className="rounded-2xl border p-4">
            <p className="text-sm font-semibold text-muted-foreground">Near this place</p>
            <div className="mt-3 space-y-3">
              {/* {nearby.map(({ place: p, km }) => {
                const cover = getCover(p, true);
                return (
                  <Link key={p.id} to={`/places/${p.id}`} */}
                  {/* {nearby.map((p) => {
                  const cover = getCover(p, true);
                  const km = distanceKm(place.latitude!, place.longitude!, p.latitude!, p.longitude!);
                  return (
                    <Link key={p.id} to={`/places/${p.id}`}
                   className="flex items-center gap-3 rounded-lg hover:bg-muted/50">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {cover && <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{Math.round(km)} km away</p>
                    </div>
                  </Link>
                );
              })} */}
              {nearby.places.map((p, i) => {
                const cover = getCover(p, true)
                const km = nearby.distances[i]
                  return (
                    <Link key={p.id} to={`/places/id/${p.id}`}
                   className="flex items-center gap-3 rounded-lg hover:bg-muted/50">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {cover && <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{km} km away</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
          <div className="flex flex-col justify-center items-center gap-6 p-3 border-2 rounded-2xl">
            <div className="inline">
              {[1, 2, 3, 4, 5].map((i) => (
                <button
                value={i + 1}
                onClick={() => {
                  setRating(i + 1)
                }}
                className="justify-center items-center gap-6 pl-3 pr-3 pt-3"
                key={i + 1}
                >
                  <Star className={i + 1 <= rating ? "text-blue-500 fill-blue-500" : "text-black"}/>
                </button>
              ))}
            </div>
              <form >
                <p className="text-sm font-semibold text-muted-foreground">comment</p>
                <textarea className="border-2 rounded-2xl p-2 mb-2" type="text" />
              </form>
          </div>
      </aside>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border p-3">
      <div className="text-muted-foreground">{icon}</div>
      <div className="min-w-0">
        <p className="truncate text-base font-semibold capitalize">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export default PlacePage;