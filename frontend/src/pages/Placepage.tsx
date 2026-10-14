import { useEffect, useMemo, useState, useRef } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Camera, Compass, ExternalLink, MapPin, Tag } from "lucide-react";
import { customFetch } from "@/lib/utils";
import { useToast } from "@/providers/ToastProvider";
import Loading from "@/components/Loading";
import { getCover, type Place, type PlaceImage } from "@/components/places/PlaceCard";

// Matches PlacesRead on the backend (id, name, lat/lng + PlacesBase fields)
interface PlaceDetail extends Place {
  city?: string | null;
  tags?: string[];
  top_category?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

// Distance in km between two coordinates (haversine)
// function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
//   const toRad = (d: number) => (d * Math.PI) / 180;
//   const dLat = toRad(lat2 - lat1);
//   const dLon = toRad(lon2 - lon1);
//   const a =
//     Math.sin(dLat / 2) ** 2 +
//     Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
//   return 6371 * 2 * Math.asin(Math.sqrt(a));
// }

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

  // Load all places once, used for the "Nearby" list
  // useEffect(() => {
  //   let path = ""
  //   if (place.city)
  //       path = `/places/nearby/?lat=${place?.latitude}&?long=${place?.longitude}`
  //   else
  //     path = `/city/nearby/?lat=${place?.latitude}&?long=${place?.longitude}`

  //   customFetch(path).then((res) => {
  //     setNearby(res)
  //   })
  //   .catch(() => {
  //     setNearby([])
  //   })
  //   // let cancelled = false
  //   // customFetch(`/places/nearby/?lat=${place?.latitude}&long=${place?.longitude}`)
  //   // .then((res) => {
  //   //   customFetch(`/city/nearby/?lat=${place?.latitude}&long=${place?.longitude}`)
  //   //   .then((res2) => {
  //   //     if (!cancelled) {
  //   //       setNearby([...(res.data), ...(res2.data)] ?? [])
  //   //     }
  //   //     // res.data.pop()
  //   //     // res.data.pop()
  //   //     // res2.data.pop()
  //   //     // res2.data.pop()
  //   //     // console.log(`data in promise: ${res.data[res.data.length - 1]}`)
  //   //     // allPlaces.current = [...(res.data), ...(res2.data)]
  //   //     // const merged = [...(res.data), ...(res2.data)]
  //   //     // console.log(`places: ${allPlaces.current}`)
  //   //   })
  //   // })
  //   // .catch(() => {
  //   //   setNearby([])
  //   // })
  //   // return () => { cancelled = true }
  //     // .then((res) => setAllPlaces(res.data || []))
  //     // .catch(() => {}); // nearby is optional, ignore errors
  // }, [place]);

//   useEffect(() => {
//   if (!place || place.latitude == null || place.longitude == null) {
//     setNearby([]);
//     return;
//   }
//   let cancelled = false;
//   customFetch(`/places/nearby?lat=${place.latitude}&long=${place.longitude}`)
//     .then((res) => { if (!cancelled) setNearby(res.data ?? []); })
//     .catch(() => { if (!cancelled) setNearby([]); });
//   return () => { cancelled = true; };
// }, [place]);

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

// console.log(`nearby: ${nearby.data}`)

  // const nearby = () => {
  //   if (!place || place.latitude == null || place.longitude == null)
  //     return [];
  //   let places = customFetch(`/places/nearby/?lat=${place.latitude}&long=${place.longitude}`)
  //   return places
  // }

  // const nearby = useMemo(() => {
  //   if (!place || place.latitude == null || place.longitude == null)
  //     return [];
  //   // if (place.top_category)
  //   // {
  //     return allPlaces.current
  //       .filter((p) => p.id !== place.id && p.latitude != null && p.longitude != null && (place.city ? (p.city == place.city) : (!p.city)))
  //       .map((p) => ({
  //         place: p,
  //         km: distanceKm(place.latitude!, place.longitude!, p.latitude!, p.longitude!),
  //       }))
  //       .sort((a, b) => a.km - b.km)
  //       .slice(0, 4);
  //   // }
  //   // return allPlaces
  //   // .filter((p) => p.id !== place.id && p.latitude != null && p.longitude != null && p.city != null && p.city === place.name)
  //   // .map((p) => ({
  //   //   place: p,
  //   //   km: distanceKm(place.latitude!, place.longitude!, p.latitude!, p.longitude!),
  //   // }))
  //   // .sort((a, b) => a.km - b.km)
  //   // .slice(0, 4);
  // }, [place, allPlaces]);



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
          <Stat icon={<Compass size={18} />} label="Category" value={place.top_category ?? "—"} />
          <Stat icon={<Camera size={18} />} label="Photos" value={String(gallery.length)} />
          <Stat icon={<Tag size={18} />} label="Tags" value={String(place.tags?.length ?? 0)} />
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
              href={`https://www.openstreetmap.org/?mlat=${place.latitude}&mlon=${place.longitude}#map=12/${place.latitude}/${place.longitude}`}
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
                      <p className="text-xs text-muted-foreground">{Math.round(km)} km away</p>
                    </div>
                  </Link>
                );

              })}
            </div>
          </div>
        )}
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