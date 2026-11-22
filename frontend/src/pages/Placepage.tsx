  import { useEffect, useMemo, useState, type FormEvent, type MouseEvent } from "react";
  import { Link, useParams, useSearchParams } from "react-router";
  import { ArrowLeft, Users, Pin, MessageSquareOff, Trash, MapPinOff, Bookmark, Star, MessageCircle, CalendarDays, ExternalLink, MapPin, ChevronLeft, ChevronRight } from "lucide-react";
  import { customFetch } from "@/lib/utils";
  import { useToast } from "@/providers/ToastProvider";
  import Loading from "@/components/common/Loading";
  import PlaceCard from "@/components/places/PlaceCard";
  import { useBucketlist } from "@/providers/BucketlistContext";
  import Modal from "@/components/common/Modal";
  import { EmptyState } from "@/components/common/EmptyState";
  import { useAuth } from "@/providers/AuthProvider";
  import { type Kind } from "@/providers/BucketlistContext"
  
  interface PlaceImage {
    url?: string | null;
    small_url?: string | null;
  }

  interface Place {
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

  interface PlaceDetail {
    id: string;
    name: string;
    country: string;
    city_id: string
    images?: PlaceImage[];
    city?: string;
    tags?: string[];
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

  function getCover(place: Place, small = false): string | null {
    const img = place.images?.[0];
    return (small ? img?.small_url : null) ?? img?.url ?? null;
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
    const isplace = kind === "place"
    const { has, toggle } = useBucketlist()
    const [open, setOpen] = useState<boolean>(false)
    const [duplicate, setDuplicate] = useState<boolean>(false)
    const [revcommit, setRevCommit] = useState(0)
    const [openUsers, setOpenUsers] = useState<boolean>(false)
    const [pageRecom, setPageRecom] = useState(1)
    const [maxRecom, setMaxRecom] = useState(0)
  
    const auth = useAuth()

    const resetKey = `${id}|${kind}`

    const [prevKey, setPrevKey] = useState(resetKey)

    if (resetKey !== prevKey){
      setPrevKey(resetKey)
      setLoading(true)
      setNotFound(false)
      setSelected(0)
      setComment("")
      setTotal(0)
      setMaxRecom(0)
      setPage(1)
      setRecom([])
      setComments([])
    }
    
    const saved = place ? has(isplace ? "place" : "city", place.id) : false
    const nearbyShown = place?.latitude != null && place?.longitude != null ? nearby : []


    useEffect(() => {
      if (!place?.id || place.latitude == null || place.longitude == null)
        return
      let cancelled = false
      const endpoint = isplace ? "/places/nearby/" : "/city/nearby/"
      customFetch(`${endpoint}?lat=${place.latitude}&long=${place.longitude}&exclude=${place.id}`)
        .then((res) => {
          if (!cancelled)
            setNearby(res.data ?? [])
          })
        .catch(() => {
          if (!cancelled)
            setNearby([])
          })
      return () => { cancelled = true }
    }, [place?.id, isplace, place?.latitude, place?.longitude])


    useEffect(() => {
      if (!place?.id || !place.latitude || !place.longitude)
        return
      let cancelled = false
      const path = `/places/${filter2 === "All" ? (`page/?index=${pageRecom}&limit=4&exclude=${place.id}&${isplace ? ((place.tags ?? []).slice(0, 1).map((t) => `&tags=${encodeURIComponent(t)}`).join("")) : (`city=${place?.id}`)}`) : (filter2 === "A-Z" ? (`A-Z/?index=${pageRecom}&limit=4&exclude=${place.id}&${isplace ? ((place.tags ?? []).slice(0, 1).map((t) => `&tags=${encodeURIComponent(t)}`).join("")) : (`city=${place?.id}`)}`) : (`trending/?index=${pageRecom}&limit=4&exclude=${place.id}&${isplace ? ((place.tags ?? []).slice(0, 1).map((t) => `&tags=${encodeURIComponent(t)}`).join("")) : (`city=${place?.id}`)}`))}`
      customFetch(path)
        .then((res) => {
          if (!cancelled)
            setRecom(res.data?.places ?? [])
            setMaxRecom(res.data?.total ?? 0)
          })
        .catch(() => {
          if (!cancelled)
            setRecom([])
            setMaxRecom(0)
          })
      return () => { cancelled = true }
    }, [place?.id, isplace, place?.latitude, place?.longitude, filter2, pageRecom])

  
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

    const cityId = place ? (isplace ? place.city_id : place.id) : null
    const users_checked = cityId ? trips : []

    useEffect(() => {
      if (!cityId){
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

    const comments_checked = place?.id ? comments : []
    const total_checked = place?.id ? total : 0

    useEffect(() => {
      if (!place?.id){
        return ;
      }
      let cancelled = false
      const path = `/reviews/page/?index=${page}&` + (isplace ? `place_id=${place.id}` : `city_id=${place.id}`)
      customFetch(path)
      .then((res) => {
        if (!cancelled) {
          setComments((prev) => page === 1 ? res.data.reviews : [...prev, ...res.data.reviews])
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
    }, [place?.id, isplace, page, revcommit])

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
        if (String(err instanceof Error ? err.message : "Could not post review") === "duplicate detected") {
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

    const filters = []
    const titles = ["All", "A-Z", "Trending"]

    for (let index = 0; index < titles.length; index++) {
      filters.push(<button type="button" key={titles[index]} value={titles[index]} className={`px-3 py-1.5 text-sm rounded-full border ${filter2 === titles[index] ? "bg-accent text-white" : "bg-white text-gray-900 hover:bg-[var(--tint)]"}`} onClick={() => {
        setFilter(titles[index])
      }}>{titles[index]}</button>)    
    }

    if (loading)
      return <Loading className="h-full" message="Loading place" />;

    if (notFound || !place) {
      return (
        <div className="p-3 lg:p-6">
          <Link to="/search" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft size={16} /> Back to Discover
          </Link>
          <EmptyState title="404 not found" message="place doesnt exist" icon={MapPinOff}/>
        </div>
      );
    }

    const hero = gallery[selected]?.url ?? getCover(place);
    const hasCoords = place.latitude != null && place.longitude != null;

    return (
      <>
        <div className="flex flex-col lg:flex-row min-h-full">
          {/* ---------- Main column ---------- */}
          <div className="min-w-0 flex-1 space-y-6 border-r">
            {/* Hero */}
            <div className="relative h-72 w-full overflow-hidden  bg-muted md:h-96">
              {<img src={hero || "/placedefault.png"} alt={place.name} onError={(e) => { e.currentTarget.src = "/placedefault.png" }} className="h-full w-full object-cover" />}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                {gallery.length > 1 && (
                  <div>
                    <button
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70" 
                    onClick={() => {
                      if (selected > 0)
                        setSelected(selected - 1)
                      else
                        setSelected(gallery.length - 1)
                    }}><ChevronLeft size={18}/></button>
                    <button 
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                    onClick={() => {
                      if (selected < gallery.length - 1)
                        setSelected(selected + 1)
                      else
                        setSelected(0)
                    }}><ChevronRight size={18}/></button>
                  </div>
                )}
              <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                {(place?.city || place?.country) && (
                  <div className="flex items-center gap-1 text-xs text-white/80">
                    <MapPin size={12} />
                    {place?.city ? <><Link to={`/places/id/${place?.city_id}/?kind=city`}><p>{place?.city},</p></Link><p> {place?.country}</p></> : <p>{place?.country}</p>}
                    <Bookmark 
                    size={18}
                      onClick={async (e) => {
                        e.preventDefault()
                        try {
                          await toggle(kind as Kind ?? (place.city? "place" : "city") as Kind, place.id)
                          showToast(!saved ? "Review added" : "Review deleted", "success")
                          // setSaved(!saved)
                        }
                        catch {
                          showToast("Couldn't add to bucket list", "error");
                        }
                    }}
                    className={saved ? "text-[var(--accent-deep)] fill-[var(--accent-deep)]" : ""}
                    />
                  </div>
                )}
              <h1 className="mt-1 text-3xl font-black leading-tight">{place.name}</h1>
              {!!place.tags?.length && (
                <div>
                  <div className="flex flex-wrap gap-2">
                    {place.tags.map((t) => (
                        <Link key={t} to={`/search/?tab=${isplace ? "places" : "cities"}&tag=${[t]}`}>
                          <p className="text-[11px] font-medium hover:underline">#{t}</p>
                        </Link>
                    ))}
                  </div>
                </div>
              )}
              </div>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-3 pl-6 pr-6">
              <Stat icon={<Users size={19} className="text-blue-500 fill-blue-500"/>} label="visited" value={String(place.visited_count ?? 0)} classname="pr-2 pl-2 pt-1 pb-1 rounded-sm bg-blue-100"/>
              <Stat icon={<Star size={19} className="text-yellow-500 fill-yellow-500"/>} label="avg rating" value={String(place.avg_rating ?? 0)} classname="pr-2 pl-2 pt-1 pb-1 rounded-sm bg-yellow-100"/>
              <Stat icon={<MessageCircle size={19} className="text-[#ba1efe] fill-[#ba1efe]"/>} label="reviews" value={String(place.review_count ?? 0)} classname="pr-2 pl-2 pt-1 pb-1 rounded-sm bg-[#f3e6fe]"/>
              <Stat icon={<CalendarDays size={19} className="text-green-500"/>} label="best time" value={place.best_time ? String(place.best_time) : "—"} classname="pr-2 pl-2 pt-1 pb-1 rounded-sm bg-green-100"/>
            </div>
            {(!isplace) ? ((users_checked.length === 0) ? ("") : (
            <div className="pl-4">
              <div className="flex justify-between">
                <h2 className="mb-2 text-sm font-semibold text-muted-foreground">TRAVELERS HERE NOW</h2>
                <h2 className="pr-6 mb-2 text-sm font-semibold text-muted-foreground">{users_checked.length} Travelers active in this city</h2>
              </div>
              <div className="flex flex-wrap gap-4">
                {users_checked.length < 7 ? users_checked.map((t) => (
                  <div key={t.user_id}>
                    <div className="inline-flex rounded-full p-0.5 border-3 border-blue-300">
                      <Link to={`/profile/${t.user_id}`}>
                        <img src={t.image_url ?? "/default.png"} className="inline w-20 p-0.5 h-20 rounded-full object-cover"></img>
                      </Link>
                    </div>
                    <p className="flex justify-center text-sm font-light">{t.full_name.length > 10 ? t.full_name.substring(0, 7) + "..." : t.full_name}</p>
                  </div>
                )) : [...(users_checked.slice(0, 7).map((t) => (
                  <div key={t.user_id}>
                    <div className="inline-flex rounded-full p-0.5 border-3 border-blue-300">
                      <Link to={`/profile/${t.user_id}`}>
                        <img src={t.image_url ?? "/default.png"} className="inline w-20 p-0.5 h-20 rounded-full object-cover"></img>
                      </Link>
                    </div>
                    <p className="flex justify-center text-sm font-light">{t.full_name.length > 10 ? t.full_name.substring(0, 7) + "..." : t.full_name}</p>
                  </div>
                ))) , (
                  <div>
                    <div className="inline-flex rounded-full p-0.5 border">
                        <button onClick={() => setOpenUsers(true)} className="inline w-20 p-0.5 h-20 rounded-full object-cover text-3xl font-extralight">+{users_checked.length - 7}</button>
                    </div>
                    <p className="flex justify-center text-sm font-light">MORE</p>
                    <Modal open={openUsers} onClose={() => setOpenUsers(false)} className="w-150">
                      <div className="p-4">
                        <h3 className="flex justify-center text-base font-bold text-gray-900 mb-3">list of all users</h3>
                        <div className="flex flex-wrap justify-center gap-4">
                          {users_checked.map((t) => 
                            <div key={t.user_id}>
                              <div className="inline-flex rounded-full p-0.5 border-3 border-blue-300">
                                <Link to={`/profile/${t.user_id}`}>
                                  <img src={t.image_url ?? "/default.png"} className="inline w-20 p-0.5 h-20 rounded-full object-cover"></img>
                                </Link>
                              </div>
                              <p className="flex justify-center text-sm font-light">{t.full_name.length > 10 ? t.full_name.substring(0, 7) + "..." : t.full_name}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </Modal>

                  </div>
                )]}
              </div>
            </div>
            )) : ("")}
            <div className="flex flex-col gap-2">
              <p className="mb-2 text-sm font-semibold text-muted-foreground pl-4">{isplace? "SIMILAR PLACES" : "PLACES IN THIS CITY"}</p>
              <div className="flex flex-wrap gap-2 pl-6">
                {...(filters)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pl-6 pr-6 md:grid-cols-2">
              {recommended.map((i) => (
                <PlaceCard
                key={i.id}
                place={i}
                ></PlaceCard>
                ))}
            </div>
            <div className="flex gap-2 justify-center">
              <ChevronLeft className="border rounded-full bg-white hover:bg-[var(--tint)] " onClick={() => {
                if (pageRecom > 1)
                  setPageRecom(pageRecom - 1)
              }}/>
              <ChevronRight className="border rounded-full bg-white hover:bg-[var(--tint)] " onClick={() => {
                if (pageRecom < maxRecom)
                  setPageRecom(pageRecom + 1)
              }}/>
            </div>
            <div className="space-y-4">
              <h3 className="mb-2 pt-4 text-sm font-semibold text-muted-foreground pl-4">REVIEWS</h3>
              <div className="pl-6 pr-6 pb-6">
                {comments_checked.length > 0 ? comments_checked.map((c, i) => {
                const d = new Date(c.created_at).toLocaleDateString();
                return (
                  <div key={`${c.created_at}-${i}`} className="flex gap-3 rounded-3xl border bg-white p-5 mb-2">
                    <img
                      src={c.user_id.profile?.image_url ?? "/default.png"}
                      alt="profile"
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{c.user_id.profile?.full_name}</p>
                          <div className="flex gap-0.5 mt-1">{Array.from({ length: c.rating }, (_, k) => <Star key={k} size={12} className="fill-[var(--accent-deep)] text-[var(--accent-deep)]" />)}</div>
                        </div>
                        <p className="text-xs text-gray-500">{(d)}</p>
                      </div>
                      <p className="text-sm mt-2  break-words text-gray-900">{c.comment}</p>
                      {auth?.user?.user_id === c.user_id.id && <div className="flex justify-end mt-2">
                        <button className="rounded-full p-1.5 text-gray-400 hover:bg-[var(--tint)] hover:text-red-500" onClick={(e) => handlesubmit(e, "DELETE")}><Trash size={16}/></button>
                      </div>}
                    </div>
                  </div>
                )}) : <EmptyState title="No reviews yet" message="Be the first to share your experience!" icon={MessageSquareOff}/>}
                {total_checked > page && (<div className="flex justify-center"><button type="button" className="rounded-full border px-4 py-2 text-sm font-medium text-gray-900 hover:bg-[var(--tint)]" onClick={() => {
                  setPage(page + 1)
                }}>Show more</button></div>)}
              </div>
            </div>

          </div>
          {/* ---------- Side column ---------- */}
          <aside className="w-full shrink-0 space-y-4 p-3 lg:w-80 lg:p-6">
            {hasCoords && (
              <div className="rounded-3xl border bg-white p-5">
                <h3 className="mb-3 text-sm font-bold text-muted-foreground">Location</h3>
                <p className="text-sm text-gray-900">
                  {place.latitude!.toFixed(4)}, {place.longitude!.toFixed(4)}
                </p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-sm text-[var(--accent-deep)] hover:underline"
                >

                  <Pin size={18}/>Open in map <ExternalLink size={12} />
                </a>
              </div>
            )}
            {nearbyShown.length > 0 && (
              <div className="rounded-3xl border p-4">
                <h3 className="text-sm font-bold text-muted-foreground">Near this place</h3>

                <div className="mt-3 space-y-3">
                  {nearbyShown.map(({ target: p, distance }) => {
                    const cover = getCover(p, true)
                    return (
                      <Link key={p.id} to={`/places/id/${p.id}?kind=${isplace ? "place" : "city"}`} className="flex items-center gap-3 rounded-lg hover:bg-muted/50">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                          {<img src={cover || "/placedefault.png"} onError={(e) => { e.currentTarget.src = "/placedefault.png" }} loading="lazy" className="h-full w-full object-cover" />}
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
              <button className="rounded-full border min-w-full border-accent bg-transparent px-4 py-2 text-sm font-medium text-accent hover:bg-accent hover:text-white" onClick={() => {
                setOpen(true)
              }}>Write a Review</button>
            </div>
            <Modal open={open} onClose={() => {setOpen(false);setDuplicate(false)}} className="w-100">
              <div className="p-4">
                <h3 className="flex items-center justify-center text-base font-bold text-gray-900 mb-3">Write a review</h3>
                {duplicate && <p className="rounded-lg bg-red-100 text-red-700 px-3 py-2 text-xs flex justify-center font-medium mb-3">You already reviewed this</p>}
                <div className="flex justify-center items-center pt-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button
                    type="button"
                    onClick={() => {
                      setRating(i)
                    }}
                    className="p-2"
                    key={i}
                    >
                      <Star size={18} className={i <= rating ? "text-[var(--accent-deep)] fill-[var(--accent-deep)]" : "text-gray-400"}/>
                    </button>
                  ))}
                </div>
                <form onSubmit={(e) => handlesubmit(e, "POST")}>
                  {comment.length > 500 && (<p className="rounded-lg bg-red-100 text-red-700 px-3 py-2 text-xs flex justify-center font-medium mb-2">No more than 500 characters</p>)}
                  <h4 className="mb-2 text-xs text-gray-500">Comment</h4>
                  <textarea maxLength={500} className="rounded-2xl border p-3 mb-3 w-full text-sm text-gray-900 focus:outline-none" value={comment} onChange={(e) => {
                    setComment(e.target.value)
                  }}/>
                  <button type="submit" className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-95">Submit</button>
                </form>
              </div>
            </Modal>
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
