
import { Plus } from "lucide-react"

function Bucketlist () {
    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold">Bucket-list</h1>
            <p className="mt-1 text-sm text-muted-foreground">Here you may find all places and cities you saved for later</p>
            <button type="button" className="flex items-center mt-2 gap-2 rounded-md bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"><Plus />Add </button>
        </div>
    )
}


export default Bucketlist
