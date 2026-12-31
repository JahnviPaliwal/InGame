import InviteModal from "../components/events/InviteModal";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import clsx from "clsx";
import { CalendarPlus, Search, Zap } from "lucide-react";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Dropdown from "../components/common/Dropdown";
import CreateEventModal from "../components/events/CreateEventModal";
import EventCard from "../components/events/EventCard";
import JoinRequestModal from "../components/events/JoinRequestModal";
import { LANGUAGE_OPTIONS, LEVELS } from "../components/events/eventMeta";
import { eventsApi } from "../api/events";

const TABS = [
  { id: "live", label: "Live now" },
  { id: "upcoming", label: "Upcoming" },
  { id: "mine", label: "My events" },
];

const EMPTY_TEXT = {
  live: "No live games right now — start one!",
  upcoming: "No upcoming events match your filters.",
  hosted: "You haven't created any events yet.",
  joined: "You haven't asked to join any events yet.",
};

export default function EventsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState("live");
  const [mineScope, setMineScope] = useState("hosted"); // hosted | joined
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("");
  const [language, setLanguage] = useState("");
  const [page, setPage] = useState(1);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [creatingKind, setCreatingKind] = useState(null); // "live" | "scheduled" | null
  const [inviteFor, setInviteFor] = useState(null);
  const [applyEvent, setApplyEvent] = useState(null);

  // The top bar's "Create lobby" button links here with ?create=live.
  useEffect(() => {
    const wanted = searchParams.get("create");
    if (wanted === "live" || wanted === "scheduled") {
      setCreatingKind(wanted);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // Debounce the search box so typing doesn't fire a request per keystroke.
  useEffect(() => {
    const id = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(id);
  }, [search]);

  useEffect(() => {
    const params = { page, pageSize: 10, q: q || undefined, level: level || undefined, language: language || undefined };
    if (tab === "live") Object.assign(params, { kind: "live", scope: "all" });
    else if (tab === "upcoming") Object.assign(params, { kind: "scheduled", scope: "all" });
    else params.scope = mineScope;

    let cancelled = false;
    setLoading(true);
    setError("");
    eventsApi
      .list(params)
      .then((res) => !cancelled && setData(res))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [tab, mineScope, q, level, language, page]);

  function switchTab(next) {
    setTab(next);
    setPage(1);
  }

  function handleSent(event, request) {
    setData((prev) =>
      prev
        ? {
            ...prev,
            data: prev.data.map((e) =>
              e._id === event._id ? { ...e, myRequest: { _id: request._id, status: "pending", message: request.message }, canApply: false } : e
            ),
          }
        : prev
    );
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-white">Matchmaking</h1>
          <p className="text-xs uppercase tracking-widest text-ink/50">Calls for game · live lobbies & scheduled events</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => setCreatingKind("live")}>
            <Zap size={16} /> Go live
          </Button>
          <Button size="sm" variant="outline" onClick={() => setCreatingKind("scheduled")}>
            <CalendarPlus size={16} /> Schedule event
          </Button>
        </div>
      </div>

      <Card className="card-rect p-4">
        <div className="flex gap-1 border-b border-fold-line">
          {TABS.map((t) => (
            <button
              key={t.id}
              data-active={tab === t.id}
              onClick={() => switchTab(t.id)}
              className="fold-tab px-4 py-2.5 font-display text-sm font-bold uppercase tracking-widest"
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <div className="flex flex-1 items-center gap-2 clip-fold-sm border border-fold-line bg-fold-void px-4 py-2">
            <Search size={16} className="text-ink/40" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by game or title"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:w-80">
            <Dropdown
              value={level}
              onChange={(e) => {
                setLevel(e.target.value);
                setPage(1);
              }}
              placeholder="Any level"
              options={LEVELS.filter((l) => l !== "Any level").map((l) => ({ value: l, label: l }))}
            />
            <Dropdown
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value);
                setPage(1);
              }}
              placeholder="Any language"
              options={LANGUAGE_OPTIONS.map((l) => ({ value: l, label: l }))}
            />
          </div>
        </div>

        {tab === "mine" && (
          <div className="mt-3 flex gap-2">
            {[
              { id: "hosted", label: "Hosting" },
              { id: "joined", label: "Requested / joined" },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setMineScope(s.id);
                  setPage(1);
                }}
                className={clsx(
                  "pad-btn border px-3 py-1 text-xs font-medium",
                  mineScope === s.id ? "border-brand-500 bg-brand-50 text-brand-600" : "border-ink/15 text-ink/60 hover:bg-ink/5"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </Card>

      {error && <p className="text-center text-sm text-red-400">{error}</p>}
      {loading && !data && <p className="text-center text-sm text-ink/40">Loading events...</p>}
      {!loading && !error && data?.data.length === 0 && (
        <p className="text-center text-sm text-ink/40">{EMPTY_TEXT[tab === "mine" ? mineScope : tab]}</p>
      )}

      <div className={clsx("grid grid-cols-1 gap-4 lg:grid-cols-2", loading && data && "opacity-60")}>
        {data?.data.map((event) => (
          <EventCard key={event._id} event={event} onApply={setApplyEvent} />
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
          <Button variant="outline" size="sm" disabled={page >= data.pagination.totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}

      <CreateEventModal
        isOpen={creatingKind !== null}
        initialKind={creatingKind || "live"}
        onClose={() => setCreatingKind(null)}
        onCreated={(event) => {
          setCreatingKind(null);
          setInviteFor(event);
        }}
      />
      <InviteModal event={inviteFor} onClose={() => navigate(`/events/${inviteFor._id}`)} />
      <JoinRequestModal event={applyEvent} onClose={() => setApplyEvent(null)} onSent={handleSent} />
    </div>
  );
}
