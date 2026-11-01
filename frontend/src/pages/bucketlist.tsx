
import { Plus } from "lucide-react"
import { useState, useEffect } from "react"
import { useToast } from "@/providers/ToastProvider"
import { customFetch } from "@/lib/utils"


export interface bl_read {
    place_id: string | null
    city_read: string | null
    created_at: string
}

export interface paginated_bl {
    elements: bl_read[]
    total: number
}

function Bucketlist () {
    const [items, setItems] = useState<paginated_bl>({elements: [], total: 0})
    const showToast = useToast()
    const [loading, setLoading] = useState(false)
    const [notFound, setNotFound] = useState(false)
    const [page, setPage] = useState(1)


    useEffect(() => {
        // let cancelled = false
        // setLoading(true)
        // setNotFound(false)
        // customFetch(`/bucketlist/paginated/?index=${page}`)
        // .then((res) => {
        //     if (!cancelled) {
        //         setItems(res.data)
        //     }
        // })
        // .catch((error) => {
        //     if (!cancelled) {
        //         setItems({elements: [], total: 0})
        //         setNotFound(true)
        //         showToast(error instanceof Error ? error.message : "Could not load bucket-list places", "error")
        //     }
        // })
        // .finally(() => {
        //     if (!cancelled) {
        //         setLoading(false)
        //     }
        // })
        // if (items?.elements.length === 0) {
        //     setNotFound(true)
        // }
        // return () => (cancelled = true)
    }, [page])

    if (notFound) {
        return (
            <div className="p-6">
                <h1 classname="text-2xl, font-bold">Bucket-list</h1>
                <p className='mt-1 text-sm text-muted-foreground'>nothing can be found in your bucketlist</p>
            </div>
        )
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold">Bucket-list</h1>
            <p className="mt-1 text-sm text-muted-foreground">Here you may find all places and cities you saved for later</p>
            {/* <button type="button" className="flex items-center mt-2 gap-2 rounded-md bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"><Plus />Add </button> */}
        </div>
    )
}


export default Bucketlist
