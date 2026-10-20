import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import Loading from "@/components/Loading";

const pill = "rounded-full border px-3 py-1.5 text-sm transition-colors";

type Props = {
  label: string; // "places", "cities"... used in the loading / empty messages
  filters: string[];
  filter: string;
  onFilter: (f: string) => void;
  loading: boolean;
  isEmpty: boolean;
  page: number;
  maxPages: number;
  onPage: (p: number) => void;
  children: ReactNode; // the cards
};

export default function ResultsLayout(p: Props) {
  return (
    <>
      {/* Filter chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        {p.filters.map((f) => (
          <button
            key={f}
            onClick={() => p.onFilter(f)}
            className={cn(
              pill,
              p.filter === f
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-transparent text-muted-foreground hover:bg-muted/50",
            )}
          >
            {f}
          </button>
        ))}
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
            className={cn(pill, "text-muted-foreground")}
            onClick={() => p.onPage(p.page - 1)}
          >
            {"<"}
          </button>

          {Array.from({ length: p.maxPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => p.onPage(n)}
              className={cn(
                pill,
                n === p.page ? "bg-blue-400 text-white" : "bg-gray-200 text-muted-foreground",
              )}
            >
              {n}
            </button>
          ))}

          <button
            type="button"
            aria-label="Next page"
            disabled={p.page === p.maxPages}
            className={cn(pill, "text-muted-foreground")}
            onClick={() => p.onPage(p.page + 1)}
          >
            {">"}
          </button>
        </div>
      )}
    </>
  );
}