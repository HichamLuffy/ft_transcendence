import { createContext, useContext } from "react"
import { type Kind } from "@/pages/bucketlist"

export type Ids = { place: string[]; city: string[] };

export const BucketlistContext = createContext<{ ids: Ids; has: (kind: "place" | "city", id: string) => boolean; toggle: (kind: Kind, id: string) => Promise<void>; } | undefined>(undefined);

export function useBucketlist() {
  const ctx = useContext(BucketlistContext);
  if (!ctx)
    throw new Error("useBucketlist must be used inside BucketlistProvider");
  return ctx;
}