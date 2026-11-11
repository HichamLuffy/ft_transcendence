  import { useEffect, useMemo, useState, type FormEvent, type MouseEvent } from "react";
  import { Link, useParams, useSearchParams } from "react-router";
  import { ArrowLeft, Users, X, Bookmark, Star, MessageCircle, CalendarDays, ExternalLink, MapPin } from "lucide-react";
  import { customFetch } from "@/lib/utils";
  import { useToast } from "@/providers/ToastProvider";
  import Loading from "@/components/Loading";
  import PlaceCard, { getCover, type PlaceImage } from "@/components/places/PlaceCard";
  import { useBucketlist } from "@/providers/BucketlistProvider";
  import Modal from "@/components/common/Modal";

  interface PlaceDetail {
    id: string;
    name: string;
    country: string;
    city_id: string
    images?: PlaceImage[];
    city?: string;
    tags?: string[];
    top_category?: string;
    avg_rating?: number;
    review_count?: string;
    latitude?: number;
    longitude?: number;
    visited_count?: number
    best_time: string
  }

  interface TripDetail {
      user_id: string
      full_name: string
      image_url: string | null
      trip_id: string
      trip_name: string
      trip_end_date: string
  }

  interface reviews {
    user_id: { id: string; profile: { full_name: string; image_url: string | null } | null }
    comment: string | null
    rating: number
    created_at: string
  }

  interface imageUrl {
    url: string | null
    small_url: string | null
  }


  function PlacePage() {
    const { id } = useParams<{ id: string }>();
    const { showToast } = useToast();

    const [place, setPlace] = useState<PlaceDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [selected, setSelected] = useState(0);
    const [nearby, setNearby] = useState<{ target: PlaceDetail; distance: number }[]>([])
    const [trips, setTrips] = useState<TripDetail[]>([])
    const [rating, setRating] = useState(1)
    const [comment, setComment] = useState("")
    const [page, setPage] = useState(1)
    const [comments, setComments] = useState<reviews[]>([])
    const [total, setTotal] = useState(0)
    const [filter2, setFilter] = useState("All")
    const [recommended, setRecom] = useState<PlaceDetail[]>([])
    const [searchParams] = useSearchParams()
    const kind = searchParams.get("kind")
    const { has, toggle } = useBucketlist()
    const [saved, setSaved] = useState<boolean>(false)
    const [open, setOpen] = useState<boolean>(false)
    const [duplicate, setDuplicate] = useState<boolean>(false)
    const [revcommit, setRevCommit] = useState(0)

    useEffect(() => {
      if (!place?.id || place.latitude == null || place.longitude == null) {
        setNearby([])
        return
      }
      setSaved(has(place.city ? "place" : "city", place.id))
      let cancelled = false
      const endpoint = place.city ? "/places/nearby/" : "/city/nearby/"
        customFetch(`${endpoint}?lat=${place.latitude}&long=${place.longitude}&exclude=${place.id}&rating=False`)
        .then((res) => {
          if (!cancelled) {
            setNearby(res.data ?? [])
          }
          })
        .catch(() => {
          if (!cancelled) {
            setNearby([])
          }
          })
      return () => { cancelled = true }
    }, [place?.id])

    useEffect(() => {
      if (!place?.id || !place.latitude || !place.longitude) {
        setRecom([])
        return;
      }
      let cancelled = false
      const endpoint = place?.city ? "/places/" : "/city/"
      let path = ""
      if (filter2 === "All")
        path = `${endpoint}page/?index=1&limit=4&exclude=${place.id}`
      else if (filter2 == "A-Z")
        path = `${endpoint}A-Z/?index=1&limit=4&exclude=${place.id}`
      else if (filter2 == "Trending")
        path = `${endpoint}trending/?index=1&limit=4&exclude=${place.id}`
      customFetch(path)
      .then((res) => {
        if (!cancelled){
          setRecom(res.data?.places)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRecom([]);
        }
      })
      return () => { cancelled = true }
    }, [place?.id, filter2, revcommit])
    
    async function loadPlace(id: string, kind: string | null) {
      if (kind !== "place" && kind !== "city") {
        throw new Error("error");
      }
      const isCity = kind === "city"

      const [info_p, visited_c] = await Promise.all([
        customFetch(isCity ? `/city/id/${id}` : `/places/id/${id}`),
        customFetch(isCity ? `/trips/${id}/visited_count` : `/trips/${id}/place_visited_count`)
          .catch(() => ({ data: null })),
      ])

      const bestCityId = isCity ? id : info_p.data.city_id
      const bst_tim = await customFetch(`/visits/cities/${bestCityId}/best-time`).catch(() => ({ data: null }))
      return ({...info_p.data, visited_count: visited_c.data, best_time: bst_tim.data?.best_months?.[0]?.month_name})
    }

    useEffect(() => {
      if (!id)
        return
      let cancelled = false
      setLoading(true)
      setNotFound(false)
      setSelected(0)
      setComment("")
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
    }, [id, kind, revcommit])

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
    }, [place?.id, page, revcommit])

    async function handlesubmit(e: FormEvent<HTMLFormElement> | MouseEvent<HTMLButtonElement>, method: string) {
      e.preventDefault()
      if (!place)
        return
      if (rating < 1 && method == "POST") {
        showToast("Pick a rating first", "error")
        return
      }
      try {
        await customFetch(`/reviews/${method.toLowerCase()}/`, {
          method: method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rating: rating, comment: (comment === "" ? null : comment.trim()), ...(place?.city ? {place_id: place.id} : {city_id: place.id}) }),
        })
        if (method === "POST")
          showToast("Review added", "success")
        if (method === "DELETE")
          showToast("Review deleted", "success")
        setRating(1)
        setComment("")
      } catch (err) {
        if (String(err.message) === "duplicate detected") {
          setDuplicate(true)
          return ;
        }
        showToast(err instanceof Error ? err.message : "Could not post review", "error")
      }
      setRevCommit(revcommit + 1)
      setOpen(false)
    }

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
        <img src={comments[index].user_id.profile?.image_url ?? undefined} alt="profile image" />
      </div>)
      
    }

    let filters = []
    let titles = ["All", "A-Z", "Trending"]

    for (let index = 0; index < titles.length; index++) {
      filters.push(<button type="button" key={titles[index]} value={titles[index]} className={`px-3 py-1 text-sm rounded-2xl ${filter2 === titles[index] ? "bg-accent text-white hover:bg-blue-300" : "bg-gray-100 hover:bg-gray-200"}`} onClick={() => {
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
        <div className="flex flex-col lg:flex-row min-h-full">
          {/* ---------- Main column ---------- */}
          <div className="min-w-0 flex-1 space-y-6 border-r">
            {/* Hero */}
            <div className="relative h-72 w-full overflow-hidden  bg-muted md:h-96">
              {hero && <img src={hero} alt={place.name} className="h-full w-full object-cover" />}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                {gallery.length > 1 && (
                  <div>
                      <button
                      className="absolute left-1 top-1/2 bg-black px-3 py-1.5 rounded-full text-white  hover:bg-black/50" 
                      onClick={() => {
                        if (selected > 0)
                          setSelected(selected - 1)
                      }}>{"<"}</button>
                      <button 
                      className="absolute right-1 top-1/2 bg-black px-3 py-1.5 rounded-full text-white  hover:bg-black/50"
                      onClick={() => {
                        if (selected < gallery.length - 1)
                          setSelected(selected + 1)
                      }}>{">"}</button>
                  </div>
                )}
              <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                {subtitle && (
                  <div className="flex items-center gap-1 text-xs text-white/80">
                    <MapPin size={12} />
                    <Link to={place.city ? `/places/id/${place?.city_id}/?kind=city` : `/places/id/${place?.id}/?kind=${place?.city ? "place" : "city"}`}>
                      <span>{subtitle}</span>
                    </Link>
                    <Bookmark 
                    onClick={async (e) => {
                        e.preventDefault()
                        try {
                          await toggle(kind ?? place.city? "place" : "city", place.id)
                          showToast(!saved ? "Review added" : "Review deleted", "success")
                          setSaved(!saved)
                        }
                        catch {
                          showToast("Couldn't add to bucket list", "error");
                        }
                    }}
                    className={saved ? "text-blue-500 fill-blue-500" : ""}
                    />
                  </div>
                )}
                <h1 className="mt-1 text-3xl font-bold leading-tight">{place.name}</h1>
              {!!place.tags?.length && (
                <div>
                  {/* <h2 className="mb-2 text-sm font-semibold text-muted-foreground">GOOD FOR</h2> */}
                  <div className="flex flex-wrap gap-2">
                    {place.tags.map((t) => (
                        <Link key={t} to={`/search/?tag=${[t]}`}>
                          <p className="text-sm hover:underline">#{t}</p>
                        </Link>
                    ))}
                  </div>
                </div>
              )}
              </div>
            </div>

            {/* Thumbnails */}
            {/* {gallery.length > 1 && (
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
            )} */}

            {/* Stats */}
            <div className="flex flex-wrap gap-3 pl-6 pr-6">
              <Stat icon={<Users className="text-blue-500 fill-blue-500" size={26} />} label="visited" value={String(place.visited_count ?? 0)} classname="pr-2 pl-2 pt-1 pb-1 rounded-sm bg-blue-100"/>
              <Stat icon={<Star className="text-yellow-500 fill-yellow-500" size={26} />} label="avg rating" value={String(place.avg_rating ?? 0)} classname="pr-2 pl-2 pt-1 pb-1 rounded-sm bg-yellow-100"/>
              <Stat icon={<MessageCircle className="text-violet-500 fill-violet-500" size={26} />} label="reviews" value={String(place.review_count ?? 0)} classname="pr-2 pl-2 pt-1 pb-1 rounded-sm bg-violet-100"/>
              <Stat icon={<CalendarDays className="text-green-500" size={26} />} label="best time" value={place.best_time ? String(place.best_time) : "—"} classname="pr-2 pl-2 pt-1 pb-1 rounded-sm bg-green-100"/>
            </div>
            {(!place?.city) ? ((trips.length === 0) ? ("") : (
            <div className="pl-4">
              <h2 className="mb-2 text-sm font-semibold text-muted-foreground">TRAVELERS HERE NOW</h2>
              {trips.map((t) => (
                  <img src={t.image_url ?? undefined} alt="user image" className="inline w-20 h-20 rounded-full p-2 border-3 border-green-400"></img>
              ))}
            </div>
            )) : ("")}
            <div className="flex flex-col gap-2">
              <p className="mb-2 text-sm font-semibold text-muted-foreground pl-4">SIMILAR PLACES</p>
              <div className="flex flex-wrap gap-2 pl-6">
                {...(filters)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pl-6 pr-6 md:grid-cols-0">
              {recommended.map((i) => (
                <PlaceCard
                key={i.id}
                place={i}
                ></PlaceCard>
                ))}
            </div>
          </div>
          {/* ---------- Side column ---------- */}
          <aside className="w-full shrink-0 space-y-4 lg:w-80 pl-3 pr-3 pt-3">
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
            <div >
              <button className="border-2 pt-2 pb-2 pl-4 pr-4 rounded-full text-white bg-blue-600 hover:bg-blue-700" onClick={() => {
                setOpen(true)
              }}>Write a Review</button>
            </div>
            <Modal open={open} onClose={() => {setOpen(false);setDuplicate(false)}} className="w-100">
              <div className="pl-4">
                <p className="flex justify-center items-center font-bold ">Write a review</p>
                {duplicate && <p className="bg-red-300 text-black border-red-400  flex justify-center font-semibold">you already reviewed this</p>}
                <div className="flex justify-center items-center pt-6">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button
                    value={i + 1}
                    onClick={() => {
                      setRating(i)
                    }}
                    className="justify-center items-center gap-6 pl-3 pr-3 pb-3"
                    key={i + 1}
                    >
                      <Star className={i <= rating ? "text-blue-500 fill-blue-500" : "text-black"}/>
                    </button>
                  ))}
                </div>
                <form onSubmit={(e) => handlesubmit(e, "POST")}>
                  {comment.length > 500 && (<p className="flex justify-center bg-red-300 text-black border-red-400 font-semibold">no more than 500 character</p>)}
                  <p className="text-sm font-semibold text-muted-foreground">COMMENT</p>
                  <textarea max-length={500} className="border-2 rounded-2xl p-2 mb-2 w-[calc(100%-14px)]" value={comment} onChange={(e) => {
                    setComment(e.target.value)
                  }}/>
                  <button type="submit" className="block text-sm font-semibold text-muted-foreground border-2 rounded-2xl p-2">submit</button>
                </form>
              </div>
            </Modal>

            <div>
              {comments.map((c, i) => {
                const d = new Date(c.created_at).toLocaleDateString();
                  return (
                    <div key={`${c.created_at}-${i}`} className="flex gap-3 rounded-2xl border-2 p-3">
                    <img
                      src={c.user_id.profile?.image_url ?? undefined}
                      alt="profile"
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-semibold">{c.user_id.profile?.full_name}</p>
                          <p className="text-sm">{"⭐".repeat(c.rating)}</p>
                        </div>
                        <p className="text-xs text-muted-foreground">{(d)}</p>
                      </div>
                      <p className="text-sm mt-2 max-w-md break-words">{c.comment}</p>
                      <div className="flex justify-end">
                        <button className="rounded-full p-1.5 bg-gray-100 hover:bg-gray-200" onClick={(e) => handlesubmit(e, "DELETE")}><X size={20}/></button>
                      </div>
                    </div>
                  </div>
                )})}
              {total > page && (<div className="flex justify-center"><button type="button" className="flex justify-center text-sm font-semibold hover:bg-gray-500 border-2 rounded-2xl p-2" onClick={() => {
                setPage(page + 1)
              }}>show more</button></div>)}
            </div>
          </aside>
        </div>
      </>
    );
  }

  function Stat({ icon, label, value, classname }: { icon: React.ReactNode; label: string; value: string; classname: string }) {
    return (
      <div className="flex flex-[1_1_150px] items-center gap-3 overflow-hidden rounded-xl border p-3">
        <div className={`${classname}`}>{icon}</div>
        <div className="min-w-0">
          <p className="font-semibold">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </div>
    );
  }

  export default PlacePage;