"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Film, Users } from "lucide-react";
import { Loading } from "@/components/ui";
import { useAuth } from "@/lib/auth-context";

const tabs = [
  { href: "/admin/movies", label: "Кинонууд", Icon: Film },
  { href: "/admin/memberships", label: "Гишүүнчлэл", Icon: Users },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const isAdmin = profile?.role === "admin";

  // Энэ нь зөвхөн UI хамгаалалт. Жинхэнэ хамгаалалт нь firestore.rules, storage.rules дотор.
  useEffect(() => {
    if (!loading && !isAdmin) router.replace(user ? "/" : "/login");
  }, [loading, isAdmin, user, router]);

  if (!isAdmin) return <Loading />;
  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-[200px_1fr]">
      <nav className="flex gap-2 md:flex-col">
        {tabs.map(({ href, label, Icon }) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${path === href ? "bg-line font-semibold" : "text-muted hover:text-white"}`}>
            <Icon size={16} /> {label}
          </Link>
        ))}
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
