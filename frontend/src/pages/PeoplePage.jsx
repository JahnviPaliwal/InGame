import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import PersonCard from "../components/people/PersonCard";
import { peopleApi } from "../api/people";

export default function PeoplePage() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    peopleApi
      .search({ q: query, page, pageSize: 12 })
      .then(setData)
      .finally(() => setLoading(false));
  }, [query, page]);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      <h1 className="text-2xl font-bold text-white">Squads <span className="text-sm font-normal normal-case tracking-normal text-ink/50">find players to team up with</span></h1>

      <Card className="card-rect p-4">
        <div className="flex items-center gap-2 clip-fold-sm border border-fold-line bg-fold-void px-4 py-2">
          <Search size={18} className="text-ink/40" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, headline, location, or skill"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      </Card>

      {loading && <p className="text-center text-sm text-ink/40">Searching...</p>}
      {!loading && data?.data.length === 0 && (
        <p className="text-center text-sm text-ink/40">No one matches your search.</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {data?.data.map((person) => (
          <PersonCard key={person._id} person={person} />
        ))}
      </div>

      {data && data.pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2 py-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="flex items-center px-2 text-sm text-ink/50">
            Page {data.pagination.page} of {data.pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= data.pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
