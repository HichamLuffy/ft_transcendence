import { useEffect, useState } from "react"
import { useToast } from "@/providers/ToastProvider"
import { useBucketlist } from "@/providers/BucketlistContext"
import { customFetch } from "@/lib/utils"
import PlaceCard, { type Place } from "@/components/places/PlaceCard"
import { EmptyState } from "@/components/common/EmptyState"
import { PinIcon } from "lucide-react"
import { type Kind } from "@/providers/BucketlistContext"

function Section({ kind, title }: { kind: Kind; title: string }) {
    const { showToast } = useToast()
    const { has } = useBucketlist()
    const [items, setItems] = useState<Place[]>([])
    const [total, setTotal] = useState(0)
    const [page, setPage] = useState(1)
    const [loadedKey, setLoadedKey] = useState<string | null>(null)
    
    const key = `${kind}|${page}`

    const loading = key !== loadedKey

    useEffect(() => {
        let cancelled = false
        customFetch(`/bucketlist/${kind === "place" ? "places" : "cities"}?index=${page}`)
            .then((res) => {
                if (cancelled) {
                    return
                }
                setItems((prev) => (page === 1 ? res.data.places : [...prev, ...res.data.places]))
                setTotal(res.data.total)
            })
            .catch((err) => {
                if (cancelled) {
                    return
                }
                showToast(err instanceof Error ? err.message : "Could not load bucket list", "error")
            })
            .finally(() => {
                if (!cancelled) {
                    setLoadedKey(key)
                }
            })
        return () => { cancelled = true }
    }, [kind, page, key])

    const visible = items.filter((p) => has(kind, p.id))

    return (
        <section className="mt-6">
            <h2 className="text-lg font-semibold">{title}</h2>
            {!loading && total === 0 ? (
                <EmptyState title="nothing saved yet" message="Tap the bookmark on any place or city to save it here for later." icon={PinIcon} />
            ) : (
                visible.length > 0 ?
                (<div className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {visible.map((p) => (
                        <PlaceCard key={p.id} place={p} />
                    ))}
                </div>) :
                (<EmptyState title="nothing saved yet" message="Tap the bookmark on any place or city to save it here for later." icon={PinIcon} />)
            )}
            {loading && <p className="mt-2 text-sm text-muted-foreground">Loading...</p>}
            {items.length < total && !loading && (
                <div className="mt-4 flex justify-center">
                    <button
                        type="button"
                        className="rounded-2xl border-2 p-2 text-sm font-semibold hover:bg-gray-300"
                        onClick={() => setPage((p) => p + 1)}
                    >
                        show more
                    </button>
                </div>
            )}
        </section>
    )
}

function Bucketlist() {
    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold">Bucket-list</h1>
            <p className="mt-1 text-sm text-muted-foreground">
                Here you may find all places and cities you saved for later
            </p>
            <Section kind="city" title="Cities" />
            <Section kind="place" title="Places" />
        </div>
    )
}

export default Bucketlist