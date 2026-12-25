"use client";

import { useState } from "react";
import { MovieGrid } from "@/components/movie-card";
import { LoadError, Loading, Message } from "@/components/ui";
import { usePublishedMovies } from "@/lib/data";

export default function BrowsePage() {
  const { items, loading, error } = usePublishedMovies();
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase();
  const shown = items.filter((m) => [m.title, ...m.genres].some((s) => s.toLowerCase().includes(term)));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Бүх кино</h1>
        <input
          className="input max-w-xs" type="search" aria-label="Кино хайх" placeholder="Нэр, төрлөөр хайх"
          value={search} onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {loading ? <Loading /> : error ? <LoadError /> : shown.length ? <MovieGrid movies={shown} /> : <Message title="Кино олдсонгүй" />}
    </div>
  );
}
