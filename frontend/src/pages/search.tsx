
// import { useCallback, useEffect, useMemo, useState, useRef, type ChangeEvent, type FormEvent } from "react";
// import { Search, MapPin } from "lucide-react";
// import { customFetch, cn } from "@/lib/utils";
// import { useToast } from "@/providers/ToastProvider";
// import Loading from "@/components/Loading";
// // import Button from "@/components/common/Button";
// import PlaceCard, { getCover, type Place } from "@/components/places/PlaceCard";
// // import Button from "@/components/common/Button";

// const PLACES_FIL = ["All", "Rating", "Trending"];

// const CITIES_FIL = ["All", "Rating", "Trending"];

// const USERS_FIL = ["All"]

// const TRIPS_FIL = ["All"]

// const CHOSEN_ONE = [PLACES_FIL, CITIES_FIL, USERS_FIL, TRIPS_FIL]

// const OPTIONS = ["places", "cities", "users", "trips"];
// // Suggestions only: the backend accepts any category string for places.
// // const PLACE_CATEGORIES = ["mountain", "museum", "mosque", "archaeological_site"];

// // const inputClass =
// //   "w-full rounded-lg border bg-muted/30 px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground";

// // const emptyCityForm = { name: "", country: "", latitude: "", longitude: "", cover: "" };
// // const emptyPlaceForm = {
// //   name: "",
// //   city: "",
// //   country: "",
// //   category: "",
// //   latitude: "",
// //   longitude: "",
// //   tags: "",
// //   cover: "",
// // };

// // // Returns [lat, lng] or null if either value is missing / out of range.
// // function parseCoords(lat: string, lng: string): [number, number] | null {
// //   if (lat.trim() === "" || lng.trim() === "") return null;
// //   const la = Number(lat);
// //   const lo = Number(lng);
// //   if (!Number.isFinite(la) || !Number.isFinite(lo)) return null;
// //   if (la < -90 || la > 90 || lo < -180 || lo > 180) return null;
// //   return [la, lo];
// // }

// // // The list endpoints answer 404 {"message": "database is empty"} when a table has
// // // no rows, and customFetch turns any non-OK response into a thrown Error. For this
// // // page an empty table is normal (e.g. no places yet), so treat it as an empty list.
// const EMPTY_LIST_MESSAGE = "database is empty";


// // const jsonPost = (body: unknown): RequestInit => ({
//   //   method: "POST",
//   //   headers: { "Content-Type": "application/json" },
//   //   body: JSON.stringify(body),
//   // });




//   async function fetchList(path: string): Promise<any[]> {
//     try {
//       const res = await customFetch(path);
//       return res?.data ?? [];
//     }
//     catch (err)
//     {
//       if (err instanceof Error && err.message === EMPTY_LIST_MESSAGE)
//         return [];
//       throw err;
//     }
//   }

  
// function SearchPage() {
//   const { showToast } = useToast();
//   const [places, setPlaces] = useState<Place[]>([]);
//   // const [cities, setCities] = useState<{ id: string; name: string }[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [search, setSearch] = useState("");
//   const [region, setRegion] = useState("All");
//   // const [category, setCategory] = useState("");
//   const [dropval, setDropval] = useState("places")
//   const [draft, setDraft] = useState("")
//   const [page, setPage] = useState(1)
//   const [filteredPlaces, setFilteredPlaces] = useState<Place[]>([]);
//   const [max_pages, setMpage] = useState(0)
//   // const [places_max, setMplaces] = useState(0)
//   // const [cities_max, setMcities] = useState(0)
//   // const [read_places, setRplaces] = useState(0)
//   // const [read_cities, setRcities] = useState(0)
//   // const [prev_pread, setPrevp] = useState<number[]>([])
//   // const [prev_cread, setPrevc] = useState<number[]>([])
//   // const pressed_b = useRef("")
//   // const prev_press = useRef("")

//   // const [cityForm, setCityForm] = useState(emptyCityForm);
//   // const [placeForm, setPlaceForm] = useState(emptyPlaceForm);
//   // const [addingCity, setAddingCity] = useState(false);
//   // const [addingPlace, setAddingPlace] = useState(false);

  
//   let index = OPTIONS.indexOf(dropval)

//   // let places_max_pages = 0

//   // let cities_max_pages = 0

//   let limit = 10

//   // let tmp = 0;
//   // let tmp2 = 0;
//   // let tmp3 = 0;
//   // let tmp4 = 0;
//   // let tmp5 = 0;
//   // let tmp6 = 0;

//   // console.log(`page: ${page}`)

//   // Fetches places + cities and merges them into one list of cards.
//   // async function loadAll(Coff = 0, Poff = 0) {
//     // const [citiesData] = await Promise.all([
//     //   fetchList(`/city/?name=${search}&offset=${read_cities}&limit=${limit}`),
//     // ]);
//     //  tmp = Number(citiesData[citiesData.length - 1])
//     // setMcities(tmp)
//     // citiesData.pop()
//     //  tmp2 = read_cities + Number(citiesData[citiesData.length - 1])
//     // if (!prev_cread.includes(read_cities))
//     //   setPrevc([...prev_cread, read_cities])
//     // if (prev_press.current != pressed_b.current)
//     //   setRcities(tmp2)
//     // citiesData.pop()
//     // if  (citiesData.length !== limit){
//     //   const [placesData] = await Promise.all([
//     //     fetchList(`/places/?name=${search}&offset=${read_places}&limit=${limit - citiesData.length}`)
//     //   ])
//     //    tmp3 = Number(placesData[placesData.length - 1])
//     //   setMplaces(tmp3)
//     //   placesData.pop()
//     //    tmp4 = read_places + Number(placesData[placesData.length - 1])
//     //   if (!prev_pread.includes(read_places))
//     //     setPrevp([...prev_pread, read_places])
//     //   if (prev_press.current != pressed_b.current)
//     //     setRplaces(tmp4)
//     //   placesData.pop()
//     //   setPlaces([...placesData, ...citiesData]);
//     //   setFilteredPlaces([...placesData, ...citiesData])
//     //   setMpage(tmp + tmp3)
//     //   if (prev_press != pressed_b)
//     //     prev_press.current = pressed_b.current
//     // }
//     // else {
//     //   setPlaces(citiesData)
//     //   setFilteredPlaces(citiesData)
//     // }
//     // console.log(`*******************************`)
//     // console.log(`read_cities: ${read_cities}`)
//     // console.log(`read_places: ${read_places}`)
//     // console.log(`prev_press: ${prev_press.current}`)
//     // console.log(`press_b: ${pressed_b.current}`)
//     // console.log(`*******************************`)
//   // };

//   // function offsetsFor(p: number) {
//   //   const start = p * limit
//   //   const cityOffset = Math.min(start, cities_max)
//   //   const placeOffset = Math.max(0, start - cities_max - cityOffset)
//   //   return { cityOffset, placeOffset }
//   // }

//     async function loadAll() {//cOff = 0, pOff = 0
//       let offset = (page - 1) * 10
//       let path = ""
//       switch (dropval){
//         case "places":
//           path = search ? `/places/search/?name=${search}&offset=${offset}&limit=${limit}` : `/places/page/?index=${page}`
//           break;
//         case "cities":
//           path =  search ? `/city/search/?name=${search}&offset=${offset}&limit=${limit}` : `/city/page/?index=${page}`
//           break;
//         case "trips":
//           path = `/trips/search/?index=${page}`
//           break;
//         case "users":
//           path = `/users/?page=${page}`
//           break;
//       }
//       // const Data: any = await fetchList(path)
//       // console.log(`total: ${Data.total}`)
//       // setMpage(Math.ceil(Data.total / limit))
//       // setPlaces(Data.places)
//       // setFilteredPlaces(Data.places)
//       const data: any = await fetchList(path)
//       let items: any[] = []
//       let total = 0

//       if (dropval === "users") {
//         items = data.users ?? []
//         total = data.total ?? 0
//       }
//       else if (dropval === "trips") {
//         items = Array.isArray(data) ? data : []
//         total = items.length
//       }
//       else {
//         items = data.places ?? []
//         total = data.total ?? 0
//       }

//       setMpage(Math.ceil(total / limit))
//       setPlaces(items)
//       setFilteredPlaces(items)



//     // const pg = Number(pressed_b.current || 0)
//     // const [citiesData] = await Promise.all([
//     //   fetchList(`/city/search/?name=${search}&offset=${cOff}&limit=${limit}`),
//     // ]);
//     // tmp = Number(citiesData[citiesData.length - 1])
//     // setMcities(tmp)
//     // citiesData.pop()
//     // tmp5 = Number(citiesData[citiesData.length - 1])
//     // tmp2 = cOff + Number(citiesData[citiesData.length - 1])
//     // // setMcities(tmp2)
//     // setRcities(tmp2)
//     // // setPrevc((prev) => { const n = [...prev]; n[pg] = cOff; n[pg + 1] = tmp2; return n })
//     // citiesData.pop()
//     // if  (citiesData.length !== limit){
//     //   const [placesData] = await Promise.all([
//     //     fetchList(`/places/search/?name=${search}&offset=${pOff}&limit=${limit - citiesData.length}`)
//     //   ])
//     //   tmp3 = Number(placesData[placesData.length - 1])
//     //   setMplaces(tmp3)
//     //   placesData.pop()
//     //   tmp6 = Number(placesData[placesData.length - 1])
//     //   tmp4 = pOff + Number(placesData[placesData.length - 1])
//     //   // setMplaces
//     //   setRplaces(tmp4)
//     //   // setPrevp((prev) => { const n = [...prev]; n[pg] = pOff; n[pg + 1] = tmp4; return n })
//     //   placesData.pop()
//     //   setPlaces([...placesData, ...citiesData]);
//     //   setFilteredPlaces([...placesData, ...citiesData])
//     //   setMpage(Math.ceil((tmp5 + tmp6) / limit))
//     // }
//     // else {
//     //   // setPrevp((prev) => { const n = [...prev]; n[pg] = pOff; n[pg + 1] = pOff; return n })
//     //   setPlaces(citiesData)
//     //   setFilteredPlaces(citiesData)
//     // }
//   };

//   useEffect(() => {
//     const init = async () => {
//       try {
//         setLoading(true);
//         await loadAll();
//       } catch (err) {
//         showToast(err instanceof Error ? err.message : "Could not fetch places", "error");
//       } finally {
//         setLoading(false);
//       }
//     };
//     init();
//   }, [search, dropval, page]);

//   // async function filterPlaces(term: string){
//   //   const local = places.filter((p) =>
//   //     p.name.toLowerCase().includes(term.toLowerCase()),
//   //   );
//   //   if (local.length > 0)
//   //     return local;

//   //   console.log(`term: ${term}`)

//   //   const q = `name=${term}`;
//   //   console.log(`q: ${q}`)
//   //   const cities = await fetchList(`/city/search/?${q}`);
//   //   console.log(`cities got: ${cities}`)
//   //   // cities.pop();
//   //   // cities.pop();
//   //   if (cities.length > 0)
//   //     return cities;

//   //   const found = await fetchList(`/places/search/?${q}`);
//   //   // found.pop();
//   //   // found.pop();
//   //   if (found.length > 0)
//   //     return found;

//   //   return null;
//   // }


//   // // Called after a successful POST: if only the reload fails, say so (the item IS saved).
//   // const refresh = async () => {
//   //   try {
//   //     await loadAll();
//   //   } catch {
//   //     showToast("Saved, but the list could not be refreshed. Reload the page.", "error");
//   //   }
//   // };

//   // const setCityField =
//   //   (key: keyof typeof emptyCityForm) => (e: ChangeEvent<HTMLInputElement>) =>
//   //     setCityForm((f) => ({ ...f, [key]: e.target.value }));

//   // const setPlaceField =
//   //   (key: keyof typeof emptyPlaceForm) =>
//   //   (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
//   //     setPlaceForm((f) => ({ ...f, [key]: e.target.value }));

//   // const submitCity = async (e: FormEvent) => {
//   //   e.preventDefault();
//   //   const coords = parseCoords(cityForm.latitude, cityForm.longitude);
//   //   if (!coords) {
//   //     showToast("Latitude must be -90 to 90 and longitude -180 to 180", "error");
//   //     return;
//   //   }
//   //   setAddingCity(true);
//   //   try {
//   //     await customFetch(
//   //       "/city/",
//   //       jsonPost({
//   //         name: cityForm.name.trim(),
//   //         category: "city",
//   //         country: cityForm.country.trim(),
//   //         latitude: coords[0],
//   //         longitude: coords[1],
//   //         tags: [],
//   //         images: [], // required: the backend iterates this list, null would 500
//   //         ...(cityForm.cover.trim() ? { cover_photo_url: cityForm.cover.trim() } : {}),
//   //       }),
//   //     );
//   //     showToast("City added", "success");
//   //     setCityForm(emptyCityForm);
//   //     await refresh();
//   //   } catch (err) {
//   //     showToast(err instanceof Error ? err.message : "Could not add city", "error");
//   //   } finally {
//   //     setAddingCity(false);
//   //   }
//   // };

//   // const submitPlace = async (e: FormEvent) => {
//   //   e.preventDefault();
//   //   const coords = parseCoords(placeForm.latitude, placeForm.longitude);
//   //   if (!coords) {
//   //     showToast("Latitude must be -90 to 90 and longitude -180 to 180", "error");
//   //     return;
//   //   }
//   //   setAddingPlace(true);
//   //   try {
//   //     await customFetch(
//   //       "/places/",
//   //       jsonPost({
//   //         name: placeForm.name.trim(),
//   //         city: placeForm.city, // must be the name of an existing city
//   //         country: placeForm.country.trim(),
//   //         category: placeForm.category.trim(),
//   //         latitude: coords[0],
//   //         longitude: coords[1],
//   //         tags: placeForm.tags
//   //           .split(",")
//   //           .map((t) => t.trim())
//   //           .filter(Boolean),
//   //         images: [],
//   //         ...(placeForm.cover.trim() ? { cover_photo_url: placeForm.cover.trim() } : {}),
//   //       }),
//   //     );
//   //     showToast("Place added", "success");
//   //     setPlaceForm(emptyPlaceForm);
//   //     await refresh();
//   //   } catch (err) {
//   //     showToast(err instanceof Error ? err.message : "Could not add place", "error");
//   //   } finally {
//   //     setAddingPlace(false);
//   //   }
//   // };

//   // max_pages = places_max_pages + cities_max_pages


//   // console.log(max_pages)

//   // }

//   // buttons.map((e) => {
//   //   <Button 
//   // })

//   let button_style = "rounded-full border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted/50"

//   let buttons = [""]

//   for (let index = 0; index < max_pages; index++) {
//     buttons.push(<button key={index} value={index} className={cn(button_style, (page == index + 1) ? ("bg-blue-400 text-white") : ("bg-gray-200"))} onClick={() => {
//       setPage(index + 1)
//       setRegion("All")
//       loadAll()
//     }}>{index + 1}</button>)
//   }

//   if (loading) {
//     return <Loading className="h-full" message="Loading places" />;
//   }

//   return (
//     <>
//       <div className="flex gap-6 p-6">
//         <div className="min-w-0 flex-1">
//           <h1 className="text-2xl font-bold">Search</h1>
//           <p className="mt-1 text-sm text-muted-foreground">
//             Find your next adventure from curated community destinations.
//           </p>

//           {/* <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
//             <form onSubmit={submitCity} className="space-y-2 rounded-2xl border p-4">
//               <h2 className="text-sm font-semibold">Add a city</h2>
//               <input
//                 required
//                 value={cityForm.name}
//                 onChange={setCityField("name")}
//                 placeholder="City name"
//                 className={inputClass}
//               />
//               <input
//                 required
//                 value={cityForm.country}
//                 onChange={setCityField("country")}
//                 placeholder="Country"
//                 className={inputClass}
//               />
//               <div className="grid grid-cols-2 gap-2">
//                 <input
//                   required
//                   type="number"
//                   step="any"
//                   value={cityForm.latitude}
//                   onChange={setCityField("latitude")}
//                   placeholder="Latitude"
//                   className={inputClass}
//                 />
//                 <input
//                   required
//                   type="number"
//                   step="any"
//                   value={cityForm.longitude}
//                   onChange={setCityField("longitude")}
//                   placeholder="Longitude"
//                   className={inputClass}
//                 />
//               </div>
//               <input
//                 type="url"
//                 value={cityForm.cover}
//                 onChange={setCityField("cover")}
//                 placeholder="Cover photo URL (optional)"
//                 className={inputClass}
//               />
//               <Button type="submit" size="sm" disabled={addingCity}>
//                 {addingCity ? "Adding..." : "Add city"}
//               </Button>
//             </form>

//             <form onSubmit={submitPlace} className="space-y-2 rounded-2xl border p-4">
//               <h2 className="text-sm font-semibold">Add a place</h2>
//               <input
//                 required
//                 value={placeForm.name}
//                 onChange={setPlaceField("name")}
//                 placeholder="Place name"
//                 className={inputClass}
//               />
//               <select
//                 required
//                 value={placeForm.city}
//                 onChange={setPlaceField("city")}
//                 className={inputClass}
//               >
//                 <option value="" disabled>
//                   {cities.length === 0 ? "No cities yet, add one first" : "Select a city"}
//                 </option>
//                 {[...cities]
//                   .sort((a, b) => a.name.localeCompare(b.name))
//                   .map((c) => (
//                     <option key={c.id} value={c.name}>
//                       {c.name}
//                     </option>
//                   ))}
//               </select>
//               <div className="grid grid-cols-2 gap-2">
//                 <input
//                   required
//                   value={placeForm.country}
//                   onChange={setPlaceField("country")}
//                   placeholder="Country"
//                   className={inputClass}
//                 />
//                 <input
//                   required
//                   list="place-categories"
//                   value={placeForm.category}
//                   onChange={setPlaceField("category")}
//                   placeholder="Category"
//                   className={inputClass}
//                 />
//                 <datalist id="place-categories">
//                   {PLACE_CATEGORIES.map((c) => (
//                     <option key={c} value={c} />
//                   ))}
//                 </datalist>
//               </div>
//               <div className="grid grid-cols-2 gap-2">
//                 <input
//                   required
//                   type="number"
//                   step="any"
//                   value={placeForm.latitude}
//                   onChange={setPlaceField("latitude")}
//                   placeholder="Latitude"
//                   className={inputClass}
//                 />
//                 <input
//                   required
//                   type="number"
//                   step="any"
//                   value={placeForm.longitude}
//                   onChange={setPlaceField("longitude")}
//                   placeholder="Longitude"
//                   className={inputClass}
//                 />
//               </div>
//               <input
//                 value={placeForm.tags}
//                 onChange={setPlaceField("tags")}
//                 placeholder="Tags, comma separated (optional)"
//                 className={inputClass}
//               />
//               <input
//                 type="url"
//                 value={placeForm.cover}
//                 onChange={setPlaceField("cover")}
//                 placeholder="Cover photo URL (optional)"
//                 className={inputClass}
//               />
//               <Button type="submit" size="sm" disabled={addingPlace || cities.length === 0}>
//                 {addingPlace ? "Adding..." : "Add place"}
//               </Button>
//             </form>
//           </div> */}

//           <label className="mt-6 flex items-center gap-2 rounded-xl border bg-muted/30 px-3 py-2.5 text-muted-foreground">
//             <select className="border border-gray rounded-[5px] p-1 m-0" name="dropdown" id="dropdown"
//                 value={dropval}
//                 onChange={(r) => {
//                 setDropval(r.target.value);
//                 setPage(1)
//                 setRegion("All");
//             }}>
//             {OPTIONS.map((i) => (
//               <option value={i} key={i}>{i}</option>
//             ))}
//             </select>
//             <Search size={16} />
//             <input
//               value={draft}
//               onChange={(e) => setDraft(e.target.value)}
//               onKeyDown={async (e) => {
//                 if (e.key === "Enter") {
//                   setPage(1)
//                   setSearch(draft.trim())
//                     // setSearch(draft);
//                     // try {
//                     //   const result = await filterPlaces(draft);
//                     //   setFilteredPlaces(result ?? []);
//                     // } catch (err) {
//                     //   showToast(err instanceof Error ? err.message : "Search failed", "error");
//                     // }
//                   }
//                 }}
//               placeholder="Search cities, countries, regions..."
//               className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
//             />
//           </label>

//           <div className="mt-4 flex flex-wrap gap-2">
//             {CHOSEN_ONE[index].map((r) => (
//                 <button
//                   key={r}
//                   onClick={() => setRegion(r)}
//                   className={cn(
//                     "rounded-full border px-3 py-1.5 text-sm transition-colors",
//                     region === r
//                       ? "border-foreground bg-foreground text-background"
//                       : "border-border bg-transparent text-muted-foreground hover:bg-muted/50",
//                   )}
//                 >
//                   {r}
//                 </button>
//             ))}
//           </div>

//           {/* {dropval === "places" ? (filteredPlaces.length === 0 ? (
//             <p className="mt-8 text-sm text-muted-foreground">No places match your search.</p>
//           ) : (
//             <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
//               {filteredPlaces.map((place) => (
//                 <PlaceCard key={place.id} place={place} />
//               ))}
//             </div>
//           )): (null)}
//         </div> */}
//         <div>
//           {
//           (filteredPlaces.length === 0)?(<p className="mt-8 text-sm text-muted-foreground">No {dropval} match your search.</p>):
//           (<div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
//               {filteredPlaces.map((place) => (
//                 <PlaceCard key={place.id} place={place} />
//               ))}
//           </div>)
//           }
//         </div>
//         </div>
//           {/* <div>
//             {filteredPlaces.length === 0 ? (
//               <p className="mt-8 text-sm text-muted-foreground">No places match your search.</p>
//             ) : (
//               <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
//                 {filteredPlaces.map((place) => (
//                   <PlaceCard key={place.id} place={place} />
//                 ))}
//               </div>
//             )}
//           </div> */}



//         {/* <aside className="hidden w-72 shrink-0 space-y-4 lg:block">
//           {places[0] && (
//             <div className="overflow-hidden rounded-2xl border">
//               <p className="px-4 pt-4 text-sm font-semibold text-muted-foreground">
//                 Trending cities
//               </p>
//               <div className="mt-3 aspect-4/3 w-full">
//                 <img
//                   src={getCover(places[0]) ?? "/default.png"}
//                   alt={places[0].name}
//                   className="h-full w-full object-cover"
//                 />
//               </div>
//               <div className="p-4">
//                 <h3 className="font-semibold">{places[0].name}</h3>
//                 {places[0].country && (
//                   <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
//                     <MapPin size={12} />
//                     <span>{places[0].country}</span>
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}
//         </aside> */}
//       </div>
//       <div className="text-center mb-5">
//         <button type="button"
//         aria-label="Previous page"
//         className={button_style}
//         onClick={() => {
//           if (page > 1) {
//             setPage(page - 1)
//             // const {cityOffset, placeOffset} = offsetsFor(page - 1)
//             loadAll() //cityOffset ?? 0, placeOffset ?? 0
//           }
//         }}
//         >{"<"}</button>
        
//         {...buttons}

//         <button type="button"
//         className={button_style}
//         aria-label="next page"
//         onClick={() => {
//           if (page < max_pages){
//             setPage(page + 1)
//             // const { cityOffset, placeOffset } = offsetsFor(page + 1)
//             loadAll() //cityOffset ?? 0, placeOffset ?? 0
//           }
//         }}
//         >{">"}</button>
//       </div>
//     </>
//   );
// }

// export default SearchPage;

import { useState } from "react";
import { useSearchParams } from "react-router";
import { Search } from "lucide-react";
import PlacesResults from "@/components/search/PlacesResults";
import CitiesResults from "@/components/search/CitiesResults";
import UsersResults from "@/components/search/UsersResults";
import TripsResults from "@/components/search/TripsResults";

const TABS = { places: PlacesResults, cities: CitiesResults, users: UsersResults, trips: TripsResults };
type Tab = keyof typeof TABS;
const TAB_NAMES = Object.keys(TABS) as Tab[];
const STATUSES = ["upcoming", "ongoing", "past"];

function SearchPage() {
  const [params, setParams] = useSearchParams();

  // ---- everything below comes from the URL ----
  const rawTab = params.get("tab");
  const tab: Tab = TAB_NAMES.includes(rawTab as Tab) ? (rawTab as Tab) : "places";

  const rawStatus = params.get("status") ?? "";
  const initialStatus = STATUSES.includes(rawStatus) ? rawStatus : "";
  const initialCityIds = params.getAll("city").slice(0, 10); // backend allows at most 10

  const initialQ = params.get("q") ?? "";
  const [draft, setDraft] = useState(initialQ);
  const [search, setSearch] = useState(initialQ);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Search</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Find your next adventure from curated community destinations.
      </p>

      <label className="mt-6 flex items-center gap-2 rounded-xl border bg-muted/30 px-3 py-2.5 text-muted-foreground">
        <select
          className="m-0 rounded-[5px] border border-gray p-1"
          value={tab}
          // switching tab drops the old filters from the URL
          onChange={(e) => setParams({ tab: e.target.value }, { replace: true })}
        >
          {TAB_NAMES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <Search size={16} />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") setSearch(draft.trim());
          }}
          placeholder="Search cities, places, trips..."
          className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </label>

      {tab === "trips" ? (
        <TripsResults
          // remounts only when the URL filters change, so filters survive a new search text
          key={`trips-${initialStatus}-${initialCityIds.join(",")}`}
          search={search}
          initialStatus={initialStatus}
          initialCityIds={initialCityIds}
        />
      ) : (
        (() => {
          const Results = TABS[tab];
          return <Results key={`${tab}-${search}`} search={search} />;
        })()
      )}
    </div>
  );
}

export default SearchPage;