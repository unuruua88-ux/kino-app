import Link from "next/link";
import type { Movie } from "@/lib/types";

export function MovieCard({ movie }: { movie: Movie }) {
  return (
    <Link href={`/movie/${movie.id}`} className="panel group overflow-hidden transition hover:border-accent">
      <div className="aspect-[2/3] overflow-hidden bg-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={movie.thumbnailUrl} alt={movie.title} className="h-full w-full object-cover transition group-hover:scale-105" />
      </div>
      <div className="space-y-1 p-3">
        <h3 className="truncate font-semibold">{movie.title}</h3>
        <p className="text-xs text-muted">{movie.year} · {movie.duration} мин</p>
        <p className="truncate text-xs text-muted">{movie.genres.join(", ")}</p>
      </div>
    </Link>
  );
}

export const MovieGrid = ({ movies }: { movies: Movie[] }) => (
  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
    {movies.map((m) => <MovieCard key={m.id} movie={m} />)}
  </div>
);
