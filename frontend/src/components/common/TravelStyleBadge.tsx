import { TRAVEL_STYLE_MAP } from '@/lib/statics'
import { cn } from '@/lib/utils'
import React from 'react'

function TravelStyleBadge({style}: {style:string}) {
    return (
        <span
            key={style}
            className={cn(
                "text-xs py-1 px-4 rounded-full block font-medium",
            )}
            style={{
                backgroundColor: `color-mix(in srgb, ${TRAVEL_STYLE_MAP[style]?.color} 25%, transparent)`,
                color: TRAVEL_STYLE_MAP[style]?.color,
            }}
        >
            {style}
        </span>
    )
}

export default TravelStyleBadge