"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { saveMovie } from "@/lib/data";
import type { Movie } from "@/lib/types";

export function MovieForm({ movie, onClose }: { movie: Movie | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [progress, setProgress] = useState<{ label: string; percent: number } | null>(null);
  const [error, setError] = useState("");
  const busy = progress !== null;

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    const file = (name: string) => {
      const f = form.get(name);
      return f instanceof File && f.size > 0 ? f : undefined;
    };
    const genres = text("genres").split(",").map((g) => g.trim()).filter(Boolean);
    if (!text("title") || !text("description") || !genres.length) return setError("Нэр, тайлбар, төрлөө бүрэн бөглөнө үү.");

    setError("");
    setProgress({ label: "Хадгалж байна", percent: 0 });
    try {
      await saveMovie(
        {
          title: text("title"),
          description: text("description"),
          year: Number(text("year")),
          duration: Number(text("duration")),
          genres,
          isPublished: form.get("isPublished") === "on",
        },
        { thumbnail: file("thumbnail"), video: file("video") },
        movie,
        (label, percent) => setProgress({ label, percent }),
      );
      onClose();
    } catch (err) {
      console.error(err);
      setError(`Хадгалж чадсангүй (${(err as { code?: string }).code ?? "алдаа"}).`);
      setProgress(null);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="movie-form-title" onClose={onClose} onCancel={(e) => busy && e.preventDefault()}
      className="panel m-auto w-full max-w-lg p-6 text-inherit backdrop:bg-black/70">
      <form onSubmit={submit} className="space-y-4 text-sm">
        <h2 id="movie-form-title" className="text-xl font-bold">{movie ? "Кино засах" : "Кино нэмэх"}</h2>
        <fieldset disabled={busy} className="space-y-4">
          <label className="block space-y-1"><span>Киноны нэр</span>
            <input className="input" name="title" required defaultValue={movie?.title} /></label>
          <label className="block space-y-1"><span>Тайлбар</span>
            <textarea className="input" name="description" rows={3} required defaultValue={movie?.description} /></label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block space-y-1"><span>Он</span>
              <input className="input" name="year" type="number" min={1900} max={2100} required defaultValue={movie?.year ?? new Date().getFullYear()} /></label>
            <label className="block space-y-1"><span>Хугацаа (минут)</span>
              <input className="input" name="duration" type="number" min={1} required defaultValue={movie?.duration} /></label>
          </div>
          <label className="block space-y-1"><span>Төрөл (таслалаар тусгаарлана)</span>
            <input className="input" name="genres" placeholder="Дайн, Түүх, Драм" required defaultValue={movie?.genres.join(", ")} /></label>
          <label className="block space-y-1"><span>Зураг{movie && " (солих бол сонгоно)"}</span>
            <input className="input" name="thumbnail" type="file" accept="image/*" required={!movie} /></label>
          <label className="block space-y-1"><span>Видео файл (MP4){movie && " (солих бол сонгоно)"}</span>
            <input className="input" name="video" type="file" accept="video/mp4" required={!movie} /></label>
          <label className="flex items-center gap-2">
            <input name="isPublished" type="checkbox" className="size-4 accent-accent" defaultChecked={movie?.isPublished} />
            Нийтлэх (хэрэглэгчдэд харагдана)
          </label>
        </fieldset>
        {progress && (
          <div><p className="mb-1 text-muted">{progress.label}… {progress.percent}%</p>
            <progress className="w-full accent-accent" max={100} value={progress.percent} /></div>
        )}
        {error && <p role="alert" className="text-red-400">{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-ghost" disabled={busy} onClick={onClose}>Цуцлах</button>
          <button className="btn-primary" disabled={busy}>Хадгалах</button>
        </div>
      </form>
    </dialog>
  );
}
