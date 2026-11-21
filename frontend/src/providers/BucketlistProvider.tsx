import { useEffect, useState, type ReactNode } from "react";
import { customFetch } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { BucketlistContext, type Ids } from "./BucketlistContext";

export function BucketlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [ids, setIds] = useState<Ids>({ place: [], city: [] });

  useEffect(() => {
    let cancelled = false
    if (!user)
      return;
    customFetch("/bucketlist/ids").then((res) => {
      setIds({ place: res.data.place_ids, city: res.data.city_ids });
    })
    .catch(() => {
      if (!cancelled)
        setIds({ place: [], city: [] })
    });
    return () => {cancelled = true}
  }, [user]);

  const has = (kind: "place" | "city", id: string) => ids[kind].includes(id);

  const toggle = async (kind: "place" | "city", id: string) => {
    let cancelled = false
    await customFetch(`/bucketlist/${kind === "place" ? "places" : "cities"}/`, {
      method: !has(kind, id) ? "POST" : "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [`${kind}_id`]: id }),
    })
    .then(() => {
      if (!cancelled)
        setIds((prev) => ({
          ...prev,
          [kind]: !has(kind, id) ? [...prev[kind], id] : prev[kind].filter((x) => x !== id),
        }));
    })
    .catch(() => {
      if (!cancelled)
        setIds({ place: [], city: [] })
    });
  };
  return <BucketlistContext.Provider value={{ ids, has, toggle }}>{children}</BucketlistContext.Provider>;
}

