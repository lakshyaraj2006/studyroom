import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import axiosInstance from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

import type { Room } from "@/interfaces/room";
import type { ServerResponse } from "@/interfaces/server-response";

import RoomCard from "@/components/rooms/room-card.component";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import SEO from "@/components/seo.component";
import { Compass, Hash, Plus, Search, Sparkles, X } from "lucide-react";

type RoomFilter = "all" | "created" | "joined";
type AccessFilter = "all" | "public" | "private";

const filters: {
  value: RoomFilter;
  label: string;
}[] = [
  { value: "all", label: "Public Rooms" },
  { value: "created", label: "Created by You" },
  { value: "joined", label: "Joined Rooms" },
];

const Rooms = () => {
  const { authToken } = useAuth();
  const [roomsCache, setRoomsCache] = useState<Record<RoomFilter, Room[] | null>>({
    all: null,
    created: null,
    joined: null,
  });
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<RoomFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [accessFilter, setAccessFilter] = useState<AccessFilter>("all");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

  const rooms = useMemo(
    () => roomsCache[activeFilter] || [],
    [roomsCache, activeFilter]
  );

  const fetchAllRooms = useCallback(async () => {
    setLoading(true);

    try {
      if (authToken) {
        const [allRes, createdRes, joinedRes] = await Promise.all([
          axiosInstance.get<ServerResponse<Room[]>>("/rooms", {
            headers: { Authorization: `Bearer ${authToken}` },
            params: { filter: "all" },
          }),
          axiosInstance.get<ServerResponse<Room[]>>("/rooms", {
            headers: { Authorization: `Bearer ${authToken}` },
            params: { filter: "created" },
          }),
          axiosInstance.get<ServerResponse<Room[]>>("/rooms", {
            headers: { Authorization: `Bearer ${authToken}` },
            params: { filter: "joined" },
          }),
        ]);

        setRoomsCache({
          all: allRes.data.data,
          created: createdRes.data.data,
          joined: joinedRes.data.data,
        });
      } else {
        const allRes = await axiosInstance.get<ServerResponse<Room[]>>("/rooms", {
          params: { filter: "all" },
        });

        setRoomsCache({
          all: allRes.data.data,
          created: [],
          joined: [],
        });
      }
    } catch (err) {
      console.error("Failed to fetch rooms", err);
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    fetchAllRooms();
  }, [fetchAllRooms]);

  useEffect(() => {
    if (!authToken && activeFilter !== "all") {
      setActiveFilter("all");
    }
  }, [activeFilter, authToken]);

  const changeFilter = (filter: RoomFilter) => {
    if (!authToken && filter !== "all") return;
    setActiveFilter(filter);
    setSelectedTopic(null);
  };

  const popularTopics = useMemo(() => {
    const counts = new Map<string, number>();
    rooms.forEach((room) => {
      room.room_topics?.forEach((topic) => {
        const norm = topic.trim().toLowerCase();
        if (norm) counts.set(norm, (counts.get(norm) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([topic]) => topic);
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rooms.filter((room) => {
      if (accessFilter !== "all" && room.access_type !== accessFilter) {
        return false;
      }
      if (
        selectedTopic &&
        !room.room_topics?.some((t) => t.toLowerCase() === selectedTopic)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        room.room_name.toLowerCase().includes(q) ||
        room.room_tagline?.toLowerCase().includes(q) ||
        room.room_topics?.some((t) => t.toLowerCase().includes(q)) ||
        room.room_creator?.name?.toLowerCase().includes(q)
      );
    });
  }, [rooms, searchQuery, accessFilter, selectedTopic]);

  const hasActiveSearchOrFilter =
    Boolean(searchQuery.trim()) || accessFilter !== "all" || Boolean(selectedTopic);

  return (
    <div className="min-h-screen bg-studio-mesh">
      <SEO
        title="Browse Study Rooms"
        description="Browse active public study rooms or join/create study groups to collaborate with your colleagues and friends."
        keywords="study rooms, study spaces, public study rooms, group learning, collaborative study"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Header Hero Banner */}
        <div className="glass-surface rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
          <div className="space-y-2 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
              <Sparkles size={13} />
              <span>Collaborative Discovery</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Explore <span className="text-gradient-studio">Study Rooms</span>
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-xl">
              Jump into live study halls, filter by subject tags, or launch your own focused workspace.
            </p>
          </div>

          <div className="flex items-center gap-3 relative z-10 shrink-0">
            {!loading && (
              <div className="hidden sm:flex flex-col items-end pr-3 border-r border-border/60">
                <span className="font-display text-2xl font-bold text-foreground leading-none">
                  {filteredRooms.length}
                </span>
                <span className="text-[11px] font-mono uppercase text-muted-foreground mt-1">
                  {filteredRooms.length === 1 ? "Room" : "Rooms"}
                </span>
              </div>
            )}

            {authToken && (
              <Link
                id="create-room-link"
                to="/rooms/add"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-full bg-gradient-to-r from-primary to-violet-600 text-white font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/35 cursor-pointer active:scale-95 transition-all"
                )}
              >
                <Plus size={17} className="mr-1.5" />
                Create Room
              </Link>
            )}
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Scope Filter Pills */}
            {authToken ? (
              <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-full bg-muted/70 border border-border/60 w-fit">
                {filters.map(({ value, label }) => {
                  const isSelected = activeFilter === value;
                  return (
                    <button
                      id={`filter-${value}-btn`}
                      key={value}
                      onClick={() => changeFilter(value)}
                      className={cn(
                        "px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer",
                        isSelected
                          ? "bg-background text-foreground shadow-xs border border-border/50"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                <Compass size={16} className="text-primary" />
                <span>Public Study Spaces</span>
              </div>
            )}

            {/* Search & Access Toggle */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 lg:max-w-lg">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search rooms, topics, or hosts..."
                  className="pl-10 pr-9 h-10 rounded-full bg-card/80 border-border/60 focus-visible:ring-primary"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {authToken && activeFilter !== "all" && (
                <div className="inline-flex rounded-full bg-muted/70 border border-border/60 p-1 shrink-0 self-start sm:self-auto">
                  {(["all", "public", "private"] as AccessFilter[]).map((acc) => (
                    <button
                      key={acc}
                      type="button"
                      onClick={() => setAccessFilter(acc)}
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-medium capitalize transition cursor-pointer",
                        accessFilter === acc
                          ? "bg-background text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {acc}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Dynamic Topic Chips */}
          {popularTopics.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mr-1">
                Topics:
              </span>
              {popularTopics.map((topic) => {
                const active = selectedTopic === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSelectedTopic(active ? null : topic)}
                    className={cn(
                      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-mono transition-all cursor-pointer border",
                      active
                        ? "bg-primary text-primary-foreground border-primary shadow-xs"
                        : "bg-card/70 text-muted-foreground border-border/60 hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    <Hash size={11} />
                    {topic}
                  </button>
                );
              })}
              {hasActiveSearchOrFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setAccessFilter("all");
                    setSelectedTopic(null);
                  }}
                  className="text-xs font-semibold text-primary hover:underline ml-1 cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Rooms Content */}
        {loading || roomsCache[activeFilter] === null ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-3xl border border-border/50 bg-card overflow-hidden p-0 space-y-4"
              >
                <Skeleton className="aspect-video w-full rounded-none" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                  <div className="flex gap-2 pt-2">
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="py-20 px-6 text-center glass-surface rounded-3xl space-y-4">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Compass size={26} />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="font-display text-xl font-bold text-foreground">
                {hasActiveSearchOrFilter
                  ? "No matching study rooms"
                  : "No study rooms here yet"}
              </h3>
              <p className="text-sm text-muted-foreground">
                {hasActiveSearchOrFilter
                  ? "Try clearing your search or selecting a different topic tag."
                  : "Be the first to launch a focused study space and invite peers."}
              </p>
            </div>
            <div className="pt-1 flex justify-center gap-3">
              {hasActiveSearchOrFilter ? (
                <Button
                  variant="outline"
                  className="rounded-full cursor-pointer"
                  onClick={() => {
                    setSearchQuery("");
                    setAccessFilter("all");
                    setSelectedTopic(null);
                  }}
                >
                  Clear Filters
                </Button>
              ) : (
                authToken && (
                  <Button asChild className="rounded-full bg-gradient-to-r from-primary to-violet-600">
                    <Link to="/rooms/add">
                      <Plus size={16} className="mr-1.5" />
                      Create First Room
                    </Link>
                  </Button>
                )
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room) => (
              <RoomCard key={room._id} {...room} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Rooms;
