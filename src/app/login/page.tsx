"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { Clapperboard } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { auth } from "@/lib/firebase";

const errors: Record<string, string> = {
  "auth/invalid-credential": "И-мэйл эсвэл нууц үг буруу байна.",
  "auth/wrong-password": "И-мэйл эсвэл нууц үг буруу байна.",
  "auth/user-not-found": "И-мэйл эсвэл нууц үг буруу байна.",
  "auth/email-already-in-use": "Энэ и-мэйл бүртгэлтэй байна. Нэвтэрнэ үү.",
  "auth/invalid-email": "И-мэйл хаяг буруу байна.",
  "auth/weak-password": "Нууц үг хамгийн багадаа 6 тэмдэгт байна.",
  "auth/too-many-requests": "Хэт олон оролдлого хийлээ. Түр хүлээгээд дахин оролдоно уу.",
  "auth/network-request-failed": "Интернэт холболтоо шалгана уу.",
  "auth/operation-not-allowed": "Firebase Console дээр Email/Password нэвтрэлтийг идэвхжүүлнэ үү.",
  "auth/configuration-not-found": "Firebase Console дээр Authentication-ийг эхлүүлнэ үү.",
};

export default function LoginPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const action = isLogin ? signInWithEmailAndPassword : createUserWithEmailAndPassword;
    setBusy(true);
    setError("");
    try {
      await action(auth, String(form.get("email")), String(form.get("password")));
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      setError(errors[code] ?? `Алдаа гарлаа (${code || "тодорхойгүй"}).`);
    }
    setBusy(false);
  }

  const title = isLogin ? "Нэвтрэх" : "Бүртгүүлэх";
  return (
    <div className="flex justify-center px-4 py-20">
      <form onSubmit={submit} className="panel w-full max-w-sm space-y-4 p-8">
        <Clapperboard className="mx-auto text-accent" size={36} />
        <h1 className="text-center text-2xl font-bold">{title}</h1>
        <label className="block space-y-1 text-sm">
          <span>И-мэйл</span>
          <input className="input" name="email" type="email" required autoComplete="email" />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Нууц үг</span>
          <input className="input" name="password" type="password" required minLength={6} autoComplete={isLogin ? "current-password" : "new-password"} />
        </label>
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Түр хүлээнэ үү…" : title}</button>
        <button type="button" className="w-full cursor-pointer text-sm text-muted hover:text-white" onClick={() => { setIsLogin(!isLogin); setError(""); }}>
          {isLogin ? "Шинэ хэрэглэгч үү? Бүртгүүлэх" : "Бүртгэлтэй юу? Нэвтрэх"}
        </button>
      </form>
    </div>
  );
}
