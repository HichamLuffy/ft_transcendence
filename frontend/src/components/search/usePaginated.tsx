import { useEffect, useState } from "react";
import { customFetch } from "@/lib/utils";
import { useToast } from "@/providers/ToastProvider";

export const LIMIT = 10;
const EMPTY_LIST_MESSAGE = "database is empty";

async function fetchList(path: string): Promise<any> {
  try {
    const res = await customFetch(path);
    return res?.data ?? [];
  } catch (err) {
    if (err instanceof Error && err.message === EMPTY_LIST_MESSAGE) return [];
    throw err;
  }
}

type Options<T> = {
  buildPath: (page: number, search: string, filter: string, tags?: string[]) => string;
  parse: (data: any, page: number) => { items: T[]; total: number };
  search: string;
  filter: string;
  tags?: string[]
};

export function usePaginated<T>({ buildPath, parse, search, filter, tags }: Options<T>) {
  const { showToast } = useToast();
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<T[]>([]);
  const [maxPages, setMaxPages] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetchList(buildPath(page, search, filter, tags))
      .then((data) => {
        if (cancelled)
          return;
        const parsed = parse(data, page);
        setItems(parsed.items);
        setMaxPages(Math.ceil(parsed.total / LIMIT));
      })
      .catch((err) => {
        if (!cancelled)
          showToast(err instanceof Error ? err.message : "Could not load results", "error");
      })
      .finally(() => {
        if (!cancelled)
          setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, search, filter, buildPath, parse]);

  return { items, page, setPage, maxPages, loading };
}