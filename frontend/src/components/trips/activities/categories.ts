import {
    Utensils, Landmark, Bus, BedDouble, Ticket,
    Mountain, ShoppingBag, Music, MoreHorizontal, type LucideIcon,
} from "lucide-react"

interface CategoryMeta {
    label: string
    icon: LucideIcon
    chip: string      // small badge (card)
    icon_bg: string   // tinted circle behind the icon (picker)
    selected: string  // selected state (picker)
    dot: string
    dot_done: string
}

export const CATEGORY_META: Record<string, CategoryMeta> = {
    food: {
        label: "Food", icon: Utensils,
        chip: "bg-orange-100 text-orange-700",
        icon_bg: "bg-orange-100 text-orange-600",
        selected: "border-orange-500 bg-orange-50 text-orange-700",
        dot: "border-orange-300 bg-orange-50 text-orange-600",
        dot_done: "border-orange-500 bg-orange-500 text-white"
    },
    sightseeing: {
        label: "Sights", icon: Landmark,
        chip: "bg-violet-100 text-violet-700",
        icon_bg: "bg-violet-100 text-violet-600",
        selected: "border-violet-500 bg-violet-50 text-violet-700",
        dot: "border-violet-300 bg-violet-50 text-violet-600",
        dot_done: "border-violet-500 bg-violet-500 text-white"

    },
    transport: {
        label: "Transport", icon: Bus,
        chip: "bg-sky-100 text-sky-700",
        icon_bg: "bg-sky-100 text-sky-600",
        selected: "border-sky-500 bg-sky-50 text-sky-700",
        dot: "border-sky-300 bg-sky-50 text-sky-600",
        dot_done: "border-sky-500 bg-sky-500 text-white"
    },
    lodging: {
        label: "Stay", icon: BedDouble,
        chip: "bg-indigo-100 text-indigo-700",
        icon_bg: "bg-indigo-100 text-indigo-600",
        selected: "border-indigo-500 bg-indigo-50 text-indigo-700",
        dot: "border-indigo-300 bg-indigo-50 text-indigo-600",
        dot_done: "border-indigo-500 bg-indigo-500 text-white"
    },
    entertainment: {
        label: "Fun", icon: Ticket,
        chip: "bg-rose-100 text-rose-700",
        icon_bg: "bg-rose-100 text-rose-600",
        selected: "border-rose-500 bg-rose-50 text-rose-700",
        dot: "border-rose-300 bg-rose-50 text-rose-600",
        dot_done: "border-rose-500 bg-rose-500 text-white"
    },
    outdoor: {
        label: "Outdoors", icon: Mountain,
        chip: "bg-emerald-100 text-emerald-700",
        icon_bg: "bg-emerald-100 text-emerald-600",
        selected: "border-emerald-500 bg-emerald-50 text-emerald-700",
        dot: "border-emerald-300 bg-emerald-50 text-emerald-600",
        dot_done: "border-emerald-500 bg-emerald-500 text-white"
    },
    shopping: {
        label: "Shopping", icon: ShoppingBag,
        chip: "bg-amber-100 text-amber-700",
        icon_bg: "bg-amber-100 text-amber-600",
        selected: "border-amber-500 bg-amber-50 text-amber-700",
        dot: "border-amber-300 bg-amber-50 text-amber-600",
        dot_done: "border-amber-500 bg-amber-500 text-white"
    },
    nightlife: {
        label: "Nightlife", icon: Music,
        chip: "bg-fuchsia-100 text-fuchsia-700",
        icon_bg: "bg-fuchsia-100 text-fuchsia-600",
        selected: "border-fuchsia-500 bg-fuchsia-50 text-fuchsia-700",
        dot: "border-fuchsia-300 bg-fuchsia-50 text-fuchsia-600",
        dot_done: "border-fuchsia-500 bg-fuchsia-500 text-white"
    },
    other: {
        label: "Other", icon: MoreHorizontal,
        chip: "bg-slate-100 text-slate-700",
        icon_bg: "bg-slate-100 text-slate-600",
        selected: "border-slate-500 bg-slate-50 text-slate-700",
        dot: "border-slate-300 bg-slate-50 text-slate-600",
        dot_done: "border-slate-500 bg-slate-500 text-white"
    },
}

export const getCategory = (key: string) => CATEGORY_META[key] ?? CATEGORY_META.other