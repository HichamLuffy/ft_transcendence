import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { customFetch } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";

type Ids = { place: string[]; city: string[] };

type Kind = "place" | "city"

const BucketlistContext = createContext<{ ids: Ids; has: (kind: "place" | "city", id: string) => boolean; toggle: (kind: Kind, id: string) => Promise<void>; } | undefined>(undefined);

export function BucketlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [ids, setIds] = useState<Ids>({ place: [], city: [] });

  useEffect(() => {
    if (!user) return;
    customFetch("/bucketlist/ids").then((res) => {
      setIds({ place: res.data.place_ids, city: res.data.city_ids });
    });
  }, [user]);

  const has = (kind: "place" | "city", id: string) => ids[kind].includes(id);

  const toggle = async (kind: "place" | "city", id: string) => {
    const adding = !has(kind, id);
    await customFetch(`/bucketlist/${kind === "place" ? "places" : "cities"}/`, {
      method: adding ? "POST" : "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [`${kind}_id`]: id }),
    });
    setIds((prev) => ({
      ...prev,
      [kind]: adding ? [...prev[kind], id] : prev[kind].filter((x) => x !== id),
    }));
  };
  return <BucketlistContext.Provider value={{ ids, has, toggle }}>{children}</BucketlistContext.Provider>;
}

export function useBucketlist() {
  const ctx = useContext(BucketlistContext);
  if (!ctx)
    throw new Error("useBucketlist must be used inside BucketlistProvider");
  return ctx;
}