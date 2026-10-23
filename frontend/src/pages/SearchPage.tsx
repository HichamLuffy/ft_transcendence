import Button from "@/components/common/Button";
import SplittedPage from "@/components/SplittedPage";

import { Clock, Search } from "lucide-react";
import { useState } from "react";

function SearchSection() {
  const [query, setQuery] = useState<string>("");
  const [searchType, setSearchType] = useState<"users" | "trips" | "places">(
    "users",
  );
  const [submittedQuery, setSubmittedQuery] = useState<string>("")

  return (
    <div className="p-2">
      <h2 className="text-2xl font-bold">Discover Waypoint</h2>
      <p className="text-secondary-foreground">
        Advanced search functionality for users, places and trips.
      </p>

      <div className="flex items-center gap-4 mt-10 border-b pb-2">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            placeholder="Start Typing..."
            value={query}
            onChange={(e) => {
              const v = e.target.value;

              if (v.length > 25) return;
              setQuery(v);
            }}
            className="
                h-11 w-full
                rounded-full
                border
                bg-background
                pl-10 pr-4
                outline-none
                transition-colors
                focus:border-accent
                "
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            className="h-11 rounded-full border bg-background px-4 text-sm 
          outline-none transition-colors focus:border-accent"
            value={searchType}
            onChange={(e) => {
              setSearchType(e.target.value as "users" | "trips" | "places");
            }}
          >
            <option value="users">Users</option>
            <option value="places">Places</option>
            <option value="trips">Trips</option>
          </select>
          <Button className="h-11 rounded-full px-6" onClick={()=> setSubmittedQuery(query)}>Search</Button>
        </div>
      </div>

          {/* {searchType == "places" } */}
      
    </div>
  );
}

function SearchPage() {
  return <SplittedPage left={<SearchSection />} right={<Clock />} />;
}

export default SearchPage;
