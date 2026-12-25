"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { signOut } from "firebase/auth";
import { Clapperboard, LogIn, LogOut } from "lucide-react";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { auth, isConfigured } from "@/lib/firebase";

const roleLabel = { guest: "Зочин", member: "Гишүүн", admin: "Админ" };

function Header() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <Clapperboard className="text-accent" /> Монгол Кино
        </Link>
        <nav className="flex gap-4 text-sm text-muted">
          <Link className="hover:text-white" href="/browse">Бүх кино</Link>
          <Link className="hover:text-white" href="/membership">Гишүүнчлэл</Link>
          {profile?.role === "admin" && <Link className="hover:text-white" href="/admin/movies">Админ</Link>}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="hidden text-muted sm:inline">
                {user.email}
                {profile && ` · ${roleLabel[profile.role]}`}
              </span>
              <button className="btn-ghost" onClick={() => signOut(auth).then(() => router.push("/"))}>
                <LogOut size={16} /> Гарах
              </button>
            </>
          ) : (
            !loading && <Link href="/login" className="btn-primary"><LogIn size={16} /> Нэвтрэх</Link>
          )}
        </div>
      </div>
    </header>
  );
}

function SetupNotice() {
  return (
    <main className="mx-auto max-w-xl flex-1 px-4 py-20">
      <div className="panel space-y-4 p-8">
        <h1 className="text-2xl font-bold">Firebase холбогдоогүй байна</h1>
        <p className="text-muted">Апп бэлэн. Одоо өөрийн Firebase төслийн түлхүүрийг оруулна:</p>
        <ol className="list-decimal space-y-2 pl-5 text-sm">
          <li><code>.env.example</code> файлыг <code>.env.local</code> нэрээр хуулна.</li>
          <li>Firebase Console → Project settings → Your apps дээрх утгуудыг бөглөнө.</li>
          <li><code>npm run dev</code> командыг дахин ажиллуулна.</li>
        </ol>
        <p className="text-sm text-muted">Дэлгэрэнгүй алхмууд README.md дотор бий.</p>
      </div>
    </main>
  );
}

function ProfileError() {
  const { error } = useAuth();
  if (!error) return null;
  return (
    <p role="alert" className="bg-red-950 px-4 py-2 text-center text-sm text-red-200">
      Хэрэглэгчийн мэдээлэл уншиж чадсангүй. Firestore үүссэн, rules байршсан эсэхийг шалгана уу.
    </p>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  if (!isConfigured) return <SetupNotice />;
  return (
    <AuthProvider>
      <Header />
      <ProfileError />
      <main className="flex-1">{children}</main>
      <footer className="mt-16 border-t border-line py-6 text-center text-sm text-muted">
        © 2026 Монгол Кино
      </footer>
    </AuthProvider>
  );
}
