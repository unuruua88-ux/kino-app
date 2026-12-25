"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { LoadError, Loading, Message } from "@/components/ui";
import { useAuth } from "@/lib/auth-context";
import { reviewRequest, useAllRequests } from "@/lib/data";
import type { MembershipRequest, RequestStatus } from "@/lib/types";

const tabs: { status: RequestStatus; label: string }[] = [
  { status: "pending", label: "Хүлээгдэж буй" },
  { status: "approved", label: "Зөвшөөрсөн" },
  { status: "rejected", label: "Татгалзсан" },
];

export default function AdminMembershipsPage() {
  const { user } = useAuth();
  const { items, loading, error } = useAllRequests();
  const [tab, setTab] = useState<RequestStatus>("pending");
  const [busyId, setBusyId] = useState("");
  const [failed, setFailed] = useState(false);
  const shown = items.filter((r) => r.status === tab);

  async function review(r: MembershipRequest, status: "approved" | "rejected") {
    if (!user) return;
    setBusyId(r.id);
    setFailed(false);
    await reviewRequest(r, status, user.uid).catch((e) => { console.error(e); setFailed(true); });
    setBusyId("");
  }

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Гишүүнчлэлийн хүсэлтүүд</h1>
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.status} aria-pressed={tab === t.status} className={tab === t.status ? "btn-primary" : "btn-ghost"} onClick={() => setTab(t.status)}>
            {t.label} ({items.filter((r) => r.status === t.status).length})
          </button>
        ))}
      </div>
      {failed && <p role="alert" className="mb-4 text-sm text-red-400">Үйлдэл амжилтгүй боллоо. Дахин оролдоно уу.</p>}
      {loading ? <Loading /> : error ? <LoadError /> : !shown.length ? <Message title="Хүсэлт алга" /> : (
        <ul className="panel divide-y divide-line">
          {shown.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 p-4 text-sm">
              <span className="font-medium">{r.email}</span>
              <span className="text-muted">{r.createdAt?.toDate().toLocaleString("mn-MN")}</span>
              {r.status === "pending" && (
                <span className="ml-auto flex gap-2">
                  <button className="btn-primary" disabled={busyId === r.id} onClick={() => review(r, "approved")}><Check size={16} /> Зөвшөөрөх</button>
                  <button className="btn-ghost" disabled={busyId === r.id} onClick={() => review(r, "rejected")}><X size={16} /> Татгалзах</button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
