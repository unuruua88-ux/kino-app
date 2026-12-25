"use client";

import Link from "next/link";
import { CirclePlay } from "lucide-react";
import { MovieGrid } from "@/components/movie-card";
import { LoadError, Loading, Message } from "@/components/ui";
import { usePublishedMovies } from "@/lib/data";

export default function Home() {
  const { items, loading, error } = usePublishedMovies();
  if (loading) return <Loading />;
  if (error) return <LoadError />;
  const [featured, ...others] = items;
  if (!featured) return <Message title="Кино олдсонгүй" text="Одоогоор нийтлэгдсэн кино байхгүй байна." />;

  return (
    <>
      <section className="relative flex min-h-[70vh] items-end overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={featured.thumbnailUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/60 to-transparent" />
        <div className="relative mx-auto w-full max-w-6xl space-y-4 px-4 pb-16">
          <h1 className="text-4xl font-bold sm:text-6xl">{featured.title}</h1>
          <p className="line-clamp-3 max-w-xl text-lg">{featured.description}</p>
          <Link href={`/movie/${featured.id}`} className="btn-primary"><CirclePlay size={18} /> Үзэх</Link>
        </div>
      </section>
      {others.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-10">
          <h2 className="mb-5 text-2xl font-bold">Шинэ кинонууд</h2>
          <MovieGrid movies={others.slice(0, 10)} />
        </section>
      )}
    </>
  );
}
