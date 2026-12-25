"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink, Send } from "lucide-react";
import { LoadError, Loading, Message } from "@/components/ui";
import { useAuth } from "@/lib/auth-context";
import { createRequest, useMyRequests } from "@/lib/data";

const fbPage = process.env.NEXT_PUBLIC_FB_PAGE;

function RequestStep({ uid, email }: { uid: string; email: string }) {
  const { items, loading, error } = useMyRequests(uid);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const latest = items[0];

  if (loading) return <Loading />;
  if (error) return <LoadError />;
  if (latest?.status === "pending")
    return <p className="rounded-lg bg-line p-4 text-sm">Гишүүнчлэлийн хүсэлт илгээгдлээ. Админ баталгаажуулсны дараа үзэх боломжтой.</p>;

  async function send() {
    setBusy(true);
    setFailed(false);
    await createRequest(uid, email).catch((e) => { console.error(e); setFailed(true); });
    setBusy(false);
  }
  return (
    <div className="space-y-3">
      {latest?.status === "rejected" && <p className="text-sm text-red-400">Өмнөх хүсэлт татгалзагдсан. Дахин илгээж болно.</p>}
      <button className="btn-primary" onClick={send} disabled={busy}><Send size={16} /> Хүсэлт илгээх</button>
      {failed && <p role="alert" className="text-sm text-red-400">Хүсэлт илгээж чадсангүй. Дахин оролдоно уу.</p>}
    </div>
  );
}

export default function MembershipPage() {
  const { user, profile, loading } = useAuth();
  if (loading) return <Loading />;
  if (profile && profile.role !== "guest")
    return <Message title="Таны гишүүнчлэл идэвхтэй байна" text="Бүх киног хязгааргүй үзэх боломжтой." />;

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="panel space-y-6 p-8 text-center">
        <div>
          <h1 className="text-3xl font-bold">Гишүүн болох</h1>
          <p className="mt-2 text-muted">Гишүүн болж, бүх киног хязгааргүй үзээрэй.</p>
        </div>
        <section className="space-y-3 rounded-xl border border-line p-5">
          <h2 className="font-semibold">Алхам 1: Хүсэлт илгээх</h2>
          {user?.email
            ? <RequestStep uid={user.uid} email={user.email} />
            : <Link href="/login" className="btn-primary">Нэвтэрч хүсэлт илгээх</Link>}
        </section>
        <section className="space-y-3 rounded-xl border border-line p-5">
          <h2 className="font-semibold">Алхам 2: Төлбөр төлөх</h2>
          <p className="text-sm text-muted">Төлбөрийн мэдээллийг манай Facebook хуудсаар аваарай. Мессеждээ бүртгэлтэй и-мэйлээ бичнэ үү.</p>
          {fbPage
            ? <a className="btn-ghost" href={`https://m.me/${fbPage}`} target="_blank" rel="noreferrer"><ExternalLink size={16} /> Facebook-ээр мессеж бичих</a>
            : <p className="text-sm text-amber-400">Facebook хуудас тохируулаагүй байна (NEXT_PUBLIC_FB_PAGE).</p>}
        </section>
      </div>
    </div>
  );
}
