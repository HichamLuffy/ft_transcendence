import { type ReactNode } from "react";
import Loading from "@/components/Loading";
import { EmptyState } from "../common/EmptyState";
import {SearchX} from "lucide-react"

export const FILTERS = ["All", "A-Z", "Z-A", "Rating ↓", "Rating ↑", "Trending", "week", "month", "year"];

type Props = {
  label: string;
  filters: string[];
  filter: string;
  onFilter: (f: string) => void;
  loading: boolean;
  isEmpty: boolean;
  page: number;
  maxPages: number;
  onPage: (p: number) => void;
  children: ReactNode;
};


export default function ResultsLayout(p: Props) {
  return (
    <>
      <div className="mt-4 flex flex-wrap gap-2">
        {p.filters.map((f) => {
          if (f === "Z-A" || f === "week" || f === "month" || f === "year" || f === "Rating ↑")
            return null
          if (f === "A-Z") {
            return (
              <button
                key={f}
                type="button"
                className={`rounded-full border px-3 py-1.5 text-sm ${p.filter === "A-Z" || p.filter === "Z-A" ? "bg-accent text-white hover:bg-blue-300" : "bg-background hover:bg-gray-200"}`}
                onClick={() => p.onFilter(p.filter === "A-Z" ? "Z-A" : "A-Z")}
              >
                {p.filter === "Z-A" ? "Z-A" : "A-Z"}
              </button>
            )
          }
          if (f === "Trending") {
            return (
              <button
                key={f}
                type="button"
                className={`rounded-full border px-3 py-1.5 text-sm ${(p.filter === "Trending" || p.filter === "week" || p.filter === "month" || p.filter === "year") ? "bg-accent text-white hover:bg-blue-300" : "bg-background hover:bg-gray-200"}`}
                onClick={() => p.onFilter("Trending")}
              >
                Trending
              </button>
            )
          }
          if (f === "Rating ↓") {
            return (
              <button
              key={f}
              type="button"
              className={`rounded-full border px-3 py-1.5 text-sm ${(p.filter === "Rating ↑" || p.filter === "Rating ↓") ? "bg-accent text-white hover:bg-blue-300" : "bg-background hover:bg-gray-200"}`}
              onClick={() => p.onFilter(p.filter === "Rating ↓" ? "Rating ↑" : "Rating ↓")}
              >
              {p.filter === "Rating ↓" ? "Rating ↑" : "Rating ↓"}
              </button>
            )
          }
          return (
            <button key={f} type="button" className={`rounded-full border px-3 py-1.5 text-sm ${p.filter === f ? "bg-accent text-white hover:bg-blue-300" : "bg-background hover:bg-gray-200"}`} onClick={() => p.onFilter(f)}>
              {f}
            </button>
          )
        })}
      </div>
      {(p.filter === "Trending" || p.filter === "week" || p.filter === "month" || p.filter === "year") && (
        <div className="mt-2 flex flex-wrap gap-2">
          {[
            { value: "Trending", label: "all time" },
            { value: "week", label: "week" },
            { value: "month", label: "month" },
            { value: "year", label: "year" },
          ].map((o) => (
            <button
              key={o.value}
              type="button"
              className={`rounded-full border px-3 py-1.5 text-sm ${p.filter === o.value ? "bg-accent text-white hover:bg-blue-300" : "bg-background hover:bg-gray-200"}`}
              onClick={() => p.onFilter(o.value)}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}

      {/* Cards */}
      {p.loading ? (
        <Loading className="h-40" message={`Loading ${p.label}`} />
      ) : p.isEmpty ? (
        <EmptyState title={`No ${p.label} found`} message="Try adjusting your search terms or clearing your filters." icon={SearchX}/>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">{p.children}</div>
      )}

      {/* Page buttons */}
      {p.maxPages > 1 && (
        <div className="my-5 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            aria-label="Previous page"
            disabled={p.page === 1}
            className="rounded-full border px-3 py-1.5 text-sm bg-background hover:bg-gray-200"
            onClick={() => p.onPage(p.page - 1)}
          >
            {"<"}
          </button>

          {Array.from({ length: p.maxPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => p.onPage(n)}
              className={`rounded-full border px-3 py-1.5 text-sm ${n === p.page ? "bg-accent text-white hover:bg-blue-300" : "bg-background hover:bg-gray-200"}`}
            >
              {n}
            </button>
          ))}

          <button
            type="button"
            aria-label="Next page"
            disabled={p.page === p.maxPages}
            className="rounded-full border px-3 py-1.5 text-sm bg-background hover:bg-gray-200"
            onClick={() => p.onPage(p.page + 1)}
          >
            {">"}
          </button>
        </div>
      )}
    </>
  );
}