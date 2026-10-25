import { useEffect, useMemo, useState, useRef, type FormEvent } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { ArrowLeft, Users, Star, MessagesSquare, CalendarDays, ExternalLink, MapPin } from "lucide-react";
import { customFetch } from "@/lib/utils";
import { useToast } from "@/providers/ToastProvider";
import Loading from "@/components/Loading";
import PlaceCard, { getCover, type Place, type PlaceImage } from "@/components/places/PlaceCard";
import type { TripMember } from "@/components/trips/Tripsettingsmodal";
import type { User } from "@/providers/AuthProvider";
import Button from "@/components/common/Button";
// import Button from "@/components/common/Button";

// Matches PlacesRead on the backend (id, name, lat/lng + PlacesBase fields)
interface PlaceDetail {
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
  visited?: number | null;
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

export interface reviews {
  user_id: { id: string; profile: { full_name: string; image_url: string | null } | null }
  comment: str | null
  rating: int
  created_at: datetime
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
  const [nearby, setNearby] = useState<{ target: PlaceDetail; distance: number }[]>([])
  // const [nearby, setNearby] = useState<{ places: PlaceDetail[]; distances: number[] }>({places: [], distances: []})
  const [trips, setTrips] = useState<TripDetail[]>([])
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [page, setPage] = useState(1)
  const [comments, setComments] = useState<reviews[]>([])
  const [total, setTotal] = useState(0)
  const [filter2, setFilter] = useState("recommended")
  const [recommended, setRecom] = useState<{ distance: number; target: PlaceDetail }[]>([])

  // <User></User>

  const TABS = ["recommended", "nearest"]


  useEffect(() => {
    if (!place?.id || place.latitude == null || place.longitude == null) {
      setNearby([])
      return
    }
    let cancelled = false
    const endpoint = place.city ? "/places/nearby/" : "/city/nearby/"
    customFetch(`${endpoint}?lat=${place.latitude}&long=${place.longitude}&exclude=${place.id}&rating=False`)
      .then((res) => {
        if (!cancelled)
          setNearby(res.data ?? [])
        })
      .catch(() => {
        if (!cancelled)
          setNearby([])
        })
    return () => { cancelled = true }
  }, [place?.id])

  useEffect(() => {
    if (!place?.id || !place.latitude || !place.longitude) {
      setRecom([])
      return;
    }
    let cancelled = false
    const endpoint = place?.city ? "/places/nearby/" : "/city/nearby/"
    const endpoint2 = place?.city ? "/places/trending/" : "/city/trending/"
    let flag = false
    let path = ""
    if (filter2 === "recommended" || filter2 === "nearest")
      path = `${endpoint}?lat=${place.latitude}&long=${place.longitude}&exclude=${place.id}&rating=${filter2 === "recommended"}`
    else {
      path = `${endpoint2}?index=1&limit=4`
      flag = true
    }
    // else
    //   path = 
    console.log(path)
    customFetch(path)
    .then((res) => {
      if (!cancelled){
        setRecom(
              flag
      ? (res.data?.places ?? []).slice(0, 4).map((p: PlaceDetail) => ({ target: p, distance: null }))
      : (res.data ?? []).slice(0, 4)

        )
      }
    })
    .catch(() => {
      if (!cancelled) {
        setRecom([]);
      }
    })
    return () => { cancelled = true }
  }, [place?.id, filter2])
  
  async function loadPlace(id: string, kind: string | null) {
    let tmp = kind
    if (kind !== "place" && kind !== "city") {
      try {
        await customFetch(`/places/id/${id}`)
        tmp = "place"
      }
      catch {
        tmp = "city"
      }
    }

    const [info_p, visited_c] = await Promise.all([customFetch(tmp === "city" ? `/city/id/${id}` : `/places/id/${id}`), customFetch(tmp === "city" ? `/trips/${id}/visited_count` : `/trips/${id}/place_visited_count`).catch(() => ({data: null}))])
    return ({...info_p.data, visited_count: visited_c.data})

  //   if (kind === "city")
  //   return (await customFetch(`/city/id/${id}`)).data, (await customFetch(`/trips/${id}/visited_count`)).data
  // if (kind === "place")
  //   return (await customFetch(`/places/id/${id}`)).data, (await customFetch(`/trips/${id}/place_visited_count`)).data
  // try {
  //   return (await customFetch(`/places/id/${id}`)).data
  // } catch {
  //   return (await customFetch(`/city/id/${id}`)).data
  // }
}

// inside PlacePage:
const [searchParams] = useSearchParams()
const kind = searchParams.get("kind")

useEffect(() => {
  if (!id) return
  let cancelled = false
  setLoading(true)
  setNotFound(false)
  setSelected(0)
  setComment([])
  setTotal(0)
  setPage(1)
  setRecom([])

  loadPlace(id, kind)
    .then((data) => {
      if (!cancelled)
        setPlace(data)
      })
    .catch((error) => {
      if (cancelled)
        return
      setPlace(null)
      setNotFound(true)
      showToast(error instanceof Error ? error.message : "Could not load place", "error")
    })
    .finally(() => {
      if (!cancelled)
        setLoading(false)
    })

  return () => { cancelled = true }
}, [id, kind])
  
  // useEffect(() => {
  //   if (!id)
  //     return;
  //   let cancelled = false;
  //   setLoading(true);
  //   setNotFound(false);
  //   setSelected(0);

  //   customFetch(`/places/id/${id}`)
  //     .then((res) => {
  //       if (!cancelled)
  //         setPlace(res.data);
  //     })
  //     .catch((err) => {
  //       if (cancelled)
  //         return;
  //       customFetch(`/city/id/${id}`).then((res2) => {
  //         if (!cancelled)
  //           setPlace(res2.data)
  //       })
  //       .catch((error) => {
  //         setPlace(null);
  //         setNotFound(true);
  //         showToast(error instanceof Error ? error.message : "Could not load place", "error");
  //       }).finally(() => {
  //         if (!cancelled)
  //           setLoading(false)
  //       })
  //     })
  //     .finally(() => {
  //       if (!cancelled)
  //         setLoading(false);
  //     });
  //   return () => { cancelled = true; };

  // }, [id]);

  // useEffect(() => {
  //   if (!place || !place.latitude ||!place.longitude){
  //     setNearby({ places: [], distances: [] })
  //     return;
  //   }
  //   let cancelled = false
  //   let end_point = place.city ? "/places/nearby/" : "/city/nearby/"
  //   let path = `${end_point}?lat=${place.latitude}&long=${place.longitude}&exclude=${place.id}&rating=False`

  //   customFetch(path).then((res) => {
  //     if (!cancelled)
  //       setNearby({places: res.data?.places ?? [], distances: res.data?.distances ?? []})
  //   })
  //   .catch(() => {
  //     if (!cancelled)
  //       setNearby({ places: [], distances: [] })
  //   })
  //   return () => { cancelled = true; };
  // }, [place])


  const cityId = place ? (place.city ? place.city_id : place.id) : null


  useEffect(() => {
    if (!cityId){
      setTrips([])
      return ;
    }
    let cancelled = false
    customFetch(`/trips/${cityId}/travelers`)
    .then((res) => {
      if (!cancelled)
        setTrips(res.data)
    })
    .catch(() => {
      if (!cancelled)
        setTrips([])
    })
    return () => { cancelled = true }
  }, [cityId])

  useEffect(() => {
    if (!place?.id){
      setComments([])
      setTotal(0)
      return ;
    }
    let cancelled = false
    const path = `/reviews/page/?index=${page}&` + (place.city ? `place_id=${place.id}` : `city_id=${place.id}`)
    customFetch(path)
    .then((res) => {
      if (!cancelled) {
        setComments(page === 1 ? res.data.reviews : [...comments, ...res.data.reviews])
        setTotal(res.data.total)
      }
    })
    .catch(() => {
      if (!cancelled) {
        setComments([])
        setTotal(0)
      }
    })
    return () => { cancelled = true }
  }, [place?.id, page])

  // useEffect(() => {
  //   if (!place || !place.latitude ||!place.longitude){
  //     setNearby({ places: [], distances: [] })
  //     return;
  //   }
  //   let cancelled = false
  //   let end_point = place.city ? "/places/nearby/" : "/city/nearby/"
  //   let path = `${end_point}?lat=${place.latitude}&long=${place.longitude}&exclude=${place.id}&rating=True`

  //   customFetch(path).then((res) => {
  //     if (!cancelled)
  //       setNearby({places: res.data?.places ?? [], distances: res.data?.distances ?? []})
  //   })
  //   .catch(() => {
  //     if (!cancelled)
  //       setNearby({ places: [], distances: [] })
  //   })
  //   return () => { cancelled = true; };
  // }, [place?.id, page])

  // async function patchloc(e: FormEvent<HTMLFormElement>) {
  //   e.preventDefault()
  //     let endpoint = place?.city ? "/places/update/" : "/city/update/"
  //     await customFetch(`${endpoint}${place?.id}`, {
  //       method: "PATCH",
  //       headers: {"Content-Type": "application/json"},
  //       body: JSON.stringify({review_count: 1, avg_rating: 1})
  //     })
  // }

  async function handlesubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!place)
      return
    if (rating < 1) {
      showToast("Pick a rating first", "error")
      return
    }
    setSubmitting(true)
    try {
      await customFetch("/reviews/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: rating, comment: (comment == "" ? " " : comment.trim()), ...(place?.city ? {place_id: place.id} : {city_id: place.id}) }),
      })
      // patchloc
      showToast("Review added", "success")
      setRating(0)
      setComment("")
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not post review", "error")
    } finally {
      setSubmitting(false)
    }
  }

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


  let comm = []

  for (let index = 0; index < comments.length; index++) {
    comm.push(<div className="border-2 rounded-2xl">
      <img src={comments[index].user_id.image_url} alt="profile image" />
    </div>)
    
  }

  let filters = []
  let titles = ["recommended", "nearest", "trending"]

  for (let index = 0; index < 3; index++) {
    filters.push(<button type="button" key={titles[index]} value={titles[index]} className="px-3 py-1 border-2 text-sm rounded-2xl hover:bg-gray-300" onClick={() => {
      setFilter(titles[index])
    }}>{titles[index]}</button>)    
  }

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
    <>
      <div className="flex flex-col gap-6 p-6 lg:flex-row">
        {/* ---------- Main column ---------- */}
        <div className="min-w-0 flex-1 space-y-6">
          {/* Hero */}
          <div className="relative h-72 w-full overflow-hidden rounded-2xl bg-muted md:h-96">
            {hero && <img src={hero} alt={place.name} className="h-full w-full object-cover" />}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
{/* 
            <Link
              to="/search"
              className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-black/40 px-3 py-1.5 text-xs text-white backdrop-blur hover:bg-black/60"
            >
              <ArrowLeft size={14} /> Back
            </Link> */}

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
          {(!place?.city) ? ((trips.length === 0) ? (
          <div>
            <h2 className="mb-2 text-sm font-semibold text-muted-foreground">available users in {place.name}</h2>
            <p className="text-sm font-semibold text-muted-foreground">no available users here for now</p>
          </div>
          ) : (
          <div>
            <h2 className="mb-2 text-sm font-semibold text-muted-foreground">available users to {place.name}</h2>
            {trips.map((t) => (
                <img src={t.image_url} alt="user image" className="inline w-20 h-20 rounded-full p-2 border-3 border-green-400"></img>
            ))}
          </div>
          )) : (null)}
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
          {nearby.length > 0 && (
            <div className="rounded-2xl border p-4">
              <p className="text-sm font-semibold text-muted-foreground">Near this place</p>

              <div className="mt-3 space-y-3">
                {nearby.map(({ target: p, distance }) => {
                  const cover = getCover(p, true)
                  return (
                    <Link key={p.id} to={`/places/id/${p.id}?kind=${place.city ? "place" : "city"}`} className="flex items-center gap-3 rounded-lg hover:bg-muted/50">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {cover && <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" />}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{distance.toFixed(1)} km away</p>
                      </div>
                    </Link>
                  )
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
                    setRating(i)
                  }}
                  className="justify-center items-center gap-6 pl-3 pr-3 pt-3"
                  key={i + 1}
                  >
                    <Star className={i <= rating ? "text-blue-500 fill-blue-500" : "text-black"}/>
                  </button>
                ))}
              </div>
                <form onSubmit={handlesubmit}>
                  <p className="text-sm font-semibold text-muted-foreground">comment</p>
                  <textarea className="border-2 rounded-2xl p-2 mb-2" type="text" value={comment} onChange={(e) => {
                    setComment(e.target.value)
                  }}/>
                  <button type="submit" className="block text-sm font-semibold text-muted-foreground border-2 rounded-2xl p-2">submit</button>
                </form>
            </div>
        </aside>
      </div>
      <div className="flex flex-wrap gap-2 px-6 pb-3">
        {...(filters)}
      </div>
      <div className="flex gap-3 overflow-x-auto px-6 pb-3">
        {/* {recommended.map(({target: p, distance}) => (
          // <PlaceCard key={i.target.id} place={i.target} />
          <Link key={p.id} to={`/places/id/${p.id}/?kind=${place?.city ? "place" : "city"}`} className="w-40 shrink-0">
            <div className="h-28 w-full overflow-hidden rounded-xl bg-muted">
              <img src={getCover(p, true) ?? ""} alt="" className="h-full w-full object-cover"/>
            </div>
            <p className="mt-1 truncate text-sm font-medium">{p.name}</p>
            <p className="text-xs text-muted-foreground">{distance.toFixed(1)} km away</p>
            <p className="text-xs text-muted-foreground">rating {p.avg_rating}⭐</p>
          </Link>
        ))} */}
      {recommended.map(({ target: p, distance }) => {
        const cover = getCover(p, true)
        return (
          <Link key={p.id} to={`/places/id/${p.id}?kind=${place?.city ? "place" : "city"}`} className="w-40 shrink-0">
            <div className="h-28 w-full overflow-hidden rounded-xl bg-muted">
              {cover && <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" />}
            </div>
            <p className="mt-1 truncate text-sm font-medium">{p.name}</p>
            {distance != null && (
              <p className="text-xs text-muted-foreground">{distance.toFixed(1)} km away</p>
            )}
            <p className="text-xs text-muted-foreground">rating {p.avg_rating}⭐</p>
          </Link>
        )
      })}
      </div>
      {/* <div className="flex gap-3 overflow-x-auto px-6 pb-3">
        {recommended.map(({ target: p, distance }) => (
          <Link
            key={p.id}
            to={`/places/id/${p.id}?kind=${place.city ? "place" : "city"}`}
            className="w-40 shrink-0"
          >
            <div className="h-28 w-full overflow-hidden rounded-xl bg-muted">
              <img src={getCover(p, true) ?? ""} alt="" loading="lazy" className="h-full w-full object-cover" />
            </div>
            <p className="mt-1 truncate text-sm font-medium">{p.name}</p>
            <p className="text-xs text-muted-foreground">{distance.toFixed(1)} km away</p>
          </Link>
        ))}
      </div> */}
      <div className="space-y-3 px-6 pb-6">
        {comments.map((c, i) => (
          <div key={`${c.created_at}-${i}`} className="flex gap-3 rounded-2xl border-2 p-3">
            <img
              src={c.user_id.profile?.image_url}
              alt="profile"
              className="h-10 w-10 rounded-full object-cover"
            />
            <div>
              <p className="text-sm font-semibold">{c.user_id.profile?.full_name}</p>
              <p className="text-sm">{"⭐".repeat(c.rating)}</p>
              <p className="text-sm">{c.comment}</p>
            </div>
          </div>
        ))}
        {total > page && (<div className="flex justify-center"><button type="button" className="flex justify-center text-sm font-semibold hover:bg-gray-500 border-2 rounded-2xl p-2" onClick={() => {
          setPage(page + 1)
        }}>show more</button></div>)}
      </div>
    </>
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