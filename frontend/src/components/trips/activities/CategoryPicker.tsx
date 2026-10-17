import { CATEGORY_META } from "./categories"

interface Props {
    value: string
    onChange: (value: string) => void
}

export function CategoryPicker({ value, onChange }: Props) {
    return (
        <div role="radiogroup" aria-label="Activity type" className="grid grid-cols-3 gap-2">
            {Object.entries(CATEGORY_META).map(([key, meta]) => {
                const Icon = meta.icon
                const selected = value === key
                return (
                    <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => onChange(key)}
                        className={`flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-xl border-2 p-2 transition-all
                            ${selected
                                ? `${meta.selected}`
                                : "border-border bg-white text-muted-foreground hover:border-foreground/20 hover:bg-secondary/50"}`}
                    >
                        <span className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${meta.icon_bg}`}>
                            <Icon size={18} />
                        </span>
                        <span className="text-xs font-medium">{label(meta)}</span>
                    </button>
                )
            })}
        </div>
    )
}

const label = (m: { label: string }) => m.label