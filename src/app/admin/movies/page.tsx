"use client";

import { useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { MovieForm } from "@/components/movie-form";
import { LoadError, Loading, Message } from "@/components/ui";
import { deleteMovie, setPublished, useAllMovies } from "@/lib/data";
import type { Movie } from "@/lib/types";

export default function AdminMoviesPage() {
  const { items, loading, error } = useAllMovies();
  const [form, setForm] = useState<{ movie: Movie | null } | null>(null);
  const [busyId, setBusyId] = useState("");
  const [failed, setFailed] = useState(false);

  async function run(movie: Movie, action: () => Promise<void>) {
    setBusyId(movie.id);
    setFailed(false);
    await action().catch((e) => { console.error(e); setFailed(true); });
    setBusyId("");
  }

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Кинонууд</h1>
        <button className="btn-primary" onClick={() => setForm({ movie: null })}><Plus size={16} /> Кино нэмэх</button>
      </div>
      {failed && <p role="alert" className="mb-4 text-sm text-red-400">Үйлдэл амжилтгүй боллоо. Дахин оролдоно уу.</p>}
      {loading ? <Loading /> : error ? <LoadError /> : !items.length ? <Message title="Кино алга" text="“Кино нэмэх” товчоор эхний киногоо оруулна уу." /> : (
        <div className="panel overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-muted"><tr><th className="p-3">Нэр</th><th className="p-3">Он</th><th className="p-3">Төлөв</th><th className="p-3 text-right">Үйлдэл</th></tr></thead>
            <tbody>
              {items.map((m) => {
                const label = m.isPublished ? "Нийтлэхээ болих" : "Нийтлэх";
                return (
                  <tr key={m.id} className="border-t border-line">
                    <td className="p-3 font-medium">{m.title}</td>
                    <td className="p-3">{m.year}</td>
                    <td className="p-3">{m.isPublished ? "Нийтэлсэн" : "Ноорог"}</td>
                    <td className="p-3">
                      <div className="flex justify-end gap-2">
                        <button className="btn-ghost" title={label} aria-label={`${label}: ${m.title}`} disabled={busyId === m.id} onClick={() => run(m, () => setPublished(m, !m.isPublished))}>
                          {m.isPublished ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                        <button className="btn-ghost" title="Засах" aria-label={`Засах: ${m.title}`} disabled={busyId === m.id} onClick={() => setForm({ movie: m })}><Pencil size={16} /></button>
                        <button className="btn-ghost text-red-400" title="Устгах" aria-label={`Устгах: ${m.title}`} disabled={busyId === m.id}
                          onClick={() => confirm(`“${m.title}” киног бүрмөсөн устгах уу?`) && run(m, () => deleteMovie(m))}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {form && <MovieForm movie={form.movie} onClose={() => setForm(null)} />}
    </>
  );
}
