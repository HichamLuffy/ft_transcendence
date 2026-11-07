// Keep your existing imports (cn, TRAVEL_STYLE_MAP).

import { TRAVEL_STYLE_MAP } from "@/lib/statics";
import { cn } from "@/lib/utils";

type TravelStyleBadgeProps = {
  style: string;
  className?: string;
};

function TravelStyleBadge({ style, className }: TravelStyleBadgeProps) {
  const color = TRAVEL_STYLE_MAP[style]?.color;

  return (
    <span
      style={color ? ({ "--badge": color } as React.CSSProperties) : undefined}
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium capitalize ring-1 ring-inset",
        color
          ? "bg-[color-mix(in_srgb,var(--badge)_15%,transparent)] text-[color-mix(in_srgb,var(--badge)_75%,currentColor)] ring-[color-mix(in_srgb,var(--badge)_30%,transparent)]"
          : 
            "bg-muted text-muted-foreground ring-border",
        className,
      )}
    >
      {style}
    </span>
  );
}

export default TravelStyleBadge;