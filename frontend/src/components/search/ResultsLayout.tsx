import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import Loading from "@/components/Loading";

const pill = "rounded-full border px-3 py-1.5 text-sm transition-colors";

export const FILTERS = ["All", "A-Z", "Z-A", "Rating", "Trending"];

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
      {/* Filter chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        {p.filters.map((f) => {
          if (f === "Z-A")
            return ;
          if (f === "A-Z") {
            return (
            <select 
            className={`rounded-full border px-3 py-1.5 text-sm ${p.filter === f || p.filter == "Z-A"? "bg-accent text-white hover:bg-blue-400" : "bg-gray-100 hover:bg-gray-200"} `}
            key={f} value={p.filter === "A-Z" || p.filter === "Z-A" ? p.filter : ""} onChange={(e) => p.onFilter(e.target.value)}>
              <option value="A-Z">A to Z</option>
              <option value="Z-A">Z to A</option>
            </select>
            )
          }
          return (
            <button
              key={f}
              onClick={() => p.onFilter(f)}
              className={`rounded-full border px-3 py-1.5 text-sm ${p.filter === f ? "bg-accent text-white hover:bg-blue-300" : "bg-gray-100 hover:bg-gray-200"} `} 
            >
              {f}
            </button>
          )
        })}
      </div>
      {/* Cards */}
      {p.loading ? (
        <Loading className="h-40" message={`Loading ${p.label}`} />
      ) : p.isEmpty ? (
        <p className="mt-8 text-sm text-muted-foreground">No {p.label} match your search.</p>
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
            className="rounded-full border px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200"
            onClick={() => p.onPage(p.page - 1)}
          >
            {"<"}
          </button>

          {Array.from({ length: p.maxPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => p.onPage(n)}
              className={`rounded-full border px-3 py-1.5 text-sm ${n === p.page ? "bg-accent text-white hover:bg-blue-300" : "bg-gray-100 hover:bg-gray-200"}`}
            >
              {n}
            </button>
          ))}

          <button
            type="button"
            aria-label="Next page"
            disabled={p.page === p.maxPages}
            className="rounded-full border px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200"
            onClick={() => p.onPage(p.page + 1)}
          >
            {">"}
          </button>
        </div>
      )}
    </>
  );
}