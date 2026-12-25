"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { Lock } from "lucide-react";
import { Loading, Message } from "@/components/ui";
import { useAuth } from "@/lib/auth-context";
import { videoUrl } from "@/lib/data";
import { db } from "@/lib/firebase";
import type { Movie } from "@/lib/types";

function Player({ movie }: { movie: Movie }) {
  const [url, setUrl] = useState<string>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    videoUrl(movie).then(setUrl, (e) => {
      console.error(e);
      setFailed(true);
    });
  }, [movie]);
  if (failed) return <Message title="Видео ачаалж чадсангүй" text="Storage rules болон файлаа шалгана уу." />;
  if (!url) return <Loading />;
  return <video src={url} poster={movie.thumbnailUrl} controls controlsList="nodownload" className="aspect-video w-full bg-black" />;
}

function Gate({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="flex aspect-video flex-col items-center justify-center gap-4 bg-black/60 p-6 text-center">
      <Lock className="text-accent" size={40} />
      <p className="font-semibold">Энэ контентыг үзэхийн тулд гишүүн болох шаардлагатай.</p>
      <div className="flex gap-3">
        {!signedIn && <Link href="/login" className="btn-ghost">Нэвтрэх</Link>}
        <Link href="/membership" className="btn-primary">Гишүүн болох</Link>
      </div>
    </div>
  );
}

export default function MoviePage() {
  const { id } = useParams<{ id: string }>();
  const { user, profile, loading } = useAuth();
  const [movie, setMovie] = useState<Movie | null>();

  useEffect(() => {
    if (loading) return;
    let active = true;
    getDoc(doc(db, "movies", id)).then(
      (s) => active && setMovie(s.exists() ? ({ id: s.id, ...s.data() } as Movie) : null),
      () => active && setMovie(null), // нийтлэгдээгүй эсвэл байхгүй кино
    );
    return () => { active = false; };
  }, [id, loading, profile?.role]);

  if (loading || movie === undefined) return <Loading />;
  if (!movie) return <Message title="Кино олдсонгүй" />;
  const canWatch = profile?.role === "member" || profile?.role === "admin";

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div className="panel overflow-hidden">{canWatch ? <Player movie={movie} /> : <Gate signedIn={!!user} />}</div>
      <h1 className="text-3xl font-bold">{movie.title}</h1>
      <p className="text-sm text-muted">{movie.year} · {movie.duration} минут · {movie.genres.join(", ")}</p>
      <p className="max-w-3xl whitespace-pre-line">{movie.description}</p>
    </div>
  );
}
