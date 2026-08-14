import { Calendar, MapPin } from "lucide-react"

export interface Trip {
    id: string
    name: string
    start_date: string
    end_date: string
    theme_description: string | null
    destination_place_id: string
    created_by: string
    created_ad: string
}

interface TripCardProps {
    trip: Trip
}

function formatDateRange(start: string, end: string) {
    const opts: Intl.DateTimeFormatOptions = { month: "short", date: "numeric"}
    const startDate = new Date(start).toLocaleDateString(undefined, opts)
    const endDate = new Date(end).toLocaleDateString(undefined, opts)
    return `${startDate} - ${endDate}`
}

function TripCard({ trip }: TripCardProps){
    return (
        <div className="bg-card rounded-2xl shadow-xs border overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
        <div
            className="w-full h-32 bg-muted"
            style={{
            backgroundImage: "url('/blob-2.svg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            }}
        />
        <div className="p-4">
            <h3 className="font-semibold text-base truncate">{trip.name}</h3>
    
            <div className="flex items-center text-muted-foreground gap-1.5 mt-1 text-sm">
            <Calendar size={14} />
            <span>{formatDateRange(trip.start_date, trip.end_date)}</span>
            </div>
    
            {trip.theme_description && (
            <p className="text-muted-foreground text-sm mt-2 line-clamp-2">
                {trip.theme_description}
            </p>
            )}
        </div>
        </div>
    )
}

export default TripCard